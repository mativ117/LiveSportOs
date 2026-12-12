import { createHash, randomUUID } from 'node:crypto';
import { open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { calendarSort, check, editorialGuides, leagues, normalizeLeague, validateCatalog } from './catalog.mjs';

const catalogPath = new URL('../public/data/catalog.json', import.meta.url);
const statePath = new URL('./calendar-refresh-state.json', import.meta.url);
const lockPath = new URL('./.calendar-refresh.lock', import.meta.url);
const provider = 'https://api.openligadb.de';
const userAgent = 'LiveSportOS/0.1 (+https://github.com/mativ117/LiveSportOs)';
const hour = 60 * 60 * 1000;
const providerPause = 60_000;
const maxBytes = 2_000_000;
const full = process.argv[2] === '--full';

function fingerprint(text) {
  return createHash('sha256').update(text).digest('hex');
}

async function readOptional(path) {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  }
}

async function replaceFile(path, text) {
  const temp = new URL(`${path.pathname}.${randomUUID()}.tmp`, path);
  try {
    await writeFile(temp, text, { flag: 'wx' });
    await rename(temp, path);
  } finally {
    await rm(temp, { force: true });
  }
}

function providerUrl(league, round) {
  check(leagues.includes(league), 'Compétition fournisseur non approuvée');
  if (round === undefined) return new URL(`/getmatchdata/${league.code}/${league.year}`, provider);
  check(Number.isInteger(round) && round > 0 && round <= league.rounds, 'Journée fournisseur hors liste');
  return new URL(`/getlastchangedate/${league.code}/${league.year}/${round}`, provider);
}

function retryDelay(value) {
  if (!value) return providerPause;
  const seconds = Number(value);
  const ms = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value) - Date.now();
  return Number.isFinite(ms) ? Math.max(ms, providerPause) : providerPause;
}

async function readJson(response) {
  check(/^(application\/json|text\/json)(?:;|$)/i.test(response.headers.get('content-type') ?? ''),
    'Le fournisseur n’a pas répondu en JSON');
  check(Number(response.headers.get('content-length')) <= maxBytes, 'Réponse fournisseur trop volumineuse');
  check(response.body, 'Réponse fournisseur vide');
  const chunks = [];
  let size = 0;
  const reader = response.body.getReader();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      check(size <= maxBytes, 'Réponse fournisseur trop volumineuse');
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function getProviderJson(league, round) {
  const url = providerUrl(league, round);
  for (let attempt = 0; attempt < 2; attempt++) {
    // All endpoints are already canonical. Redirects require a new explicit review.
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      headers: { accept: 'application/json', 'user-agent': userAgent },
      signal: AbortSignal.timeout(12_000),
    });
    if (response.ok && response.url === url.href) return readJson(response);
    const delay = retryDelay(response.headers.get('retry-after'));
    await response.body?.cancel().catch(() => undefined);
    const temporary = response.status === 429 || response.status >= 500;
    if (!temporary || attempt === 1 || delay > 90_000) {
      throw new Error(`OpenLigaDB ${league.code} · HTTP ${response.status}`);
    }
    await sleep(delay + Math.floor(Math.random() * 1_000));
  }
  throw new Error('Délai fournisseur épuisé');
}

function nextRound(previous, state, now) {
  const event = previous.find(({ startsAt }) => Date.parse(startsAt) > now - 4 * hour);
  return event && state.assignments[event.id];
}

async function refreshLeague(league, previous, state, now) {
  const round = state && nextRound(previous, state, now);
  const latestFullCheck = state && Date.parse(state.fullCheckAt);
  if (!full && round && now - latestFullCheck < 24 * hour && typeof state.rounds?.[round] === 'string') {
    const watermark = await getProviderJson(league, round);
    check(typeof watermark === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,7})?$/.test(watermark),
      'Dernière modification fournisseur non vérifiable');
    if (watermark === state.rounds[round]) return { events: previous, state };
    await sleep(providerPause + Math.floor(Math.random() * 1_000));
  }
  const raw = await getProviderJson(league);
  const { events, rounds, assignments } = normalizeLeague(raw, league, now);
  return { events, state: { rounds, assignments, fullCheckAt: new Date().toISOString() } };
}

async function refresh() {
  const lock = await open(lockPath, 'wx');
  try {
    const existingText = await readOptional(catalogPath);
    const existing = existingText && validateCatalog(JSON.parse(existingText));
    const now = Date.now();
    const guides = editorialGuides.filter(({ expiresAt, verifiedAt }) => Date.parse(expiresAt) > now && Date.parse(verifiedAt) <= now);
    if (!full && existing && Date.parse(existing.nextCheckAt) > now) {
      console.log(`Vérification planifiée après ${existing.nextCheckAt}. Catalogue local conservé.`);
      return;
    }

    const cachedText = await readOptional(statePath);
    const cached = cachedText && JSON.parse(cachedText);
    const state = existing && cached?.catalogDigest === fingerprint(existingText) ? cached.leagues : {};
    const results = await Promise.allSettled(leagues.map((league) => refreshLeague(league,
      existing?.events.filter((event) => event.competition === league.name) ?? [], state[league.code], now)));
    const failure = results.find((result) => result.status === 'rejected');
    if (failure) throw failure.reason;
    const refreshed = results.map(({ value }) => value);
    const supplemental = (existing?.events ?? []).filter(event => !event.id.startsWith('openligadb:'));
    const events = [...refreshed.flatMap(result => result.events), ...supplemental].sort(calendarSort);
    const verifiedNow = Date.now();
    const soon = events.some(({ startsAt }) => startsAt !== null && Math.abs(Date.parse(startsAt) - verifiedNow) <= 12 * hour);
    const interval = (soon ? 6 : 12) * hour + Math.floor(Math.random() * 5 * 60 * 1000);
    const catalog = validateCatalog({
      version: 1,
      publishedAt: new Date(verifiedNow).toISOString(),
      nextCheckAt: new Date(verifiedNow + interval).toISOString(),
      events,
      guides: guides.filter(({ expiresAt }) => Date.parse(expiresAt) > verifiedNow),
    });
    const text = `${JSON.stringify(catalog, null, 2)}\n`;
    const cache = {
      catalogDigest: fingerprint(text),
      leagues: Object.fromEntries(leagues.map(({ code }, i) => [code, refreshed[i].state])),
    };
    await replaceFile(statePath, `${JSON.stringify(cache, null, 2)}\n`);
    await replaceFile(catalogPath, text);
    console.log(`Catalogue renouvelé · ${events.length} rencontres · ${catalog.guides.length} guides`);
  } finally {
    await lock.close();
    await rm(lockPath, { force: true });
  }
}

try {
  await refresh();
} catch (error) {
  console.error(`Actualisation interrompue, dernier catalogue valide conservé · ${error.message}`);
  process.exitCode = 1;
}
