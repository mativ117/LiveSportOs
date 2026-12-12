import { footballSources } from './football-open.mjs';
import editorialGuides from '../config/editorial-guides.json' with { type: 'json' };

export const leagues = [
  { code: 'pl', name: 'Premier League', year: 2026, rounds: 38, zone: 'Europe/London' },
  { code: 'bl1', name: 'Bundesliga', year: 2026, rounds: 34, zone: 'Europe/Berlin' },
  { code: 'ucl', name: 'Champions League', year: 2026, rounds: 8 },
  { code: 'uel2026', name: 'Europa League', year: 2026, rounds: 8 },
];

export { editorialGuides };
const allowedLinks = new Map(editorialGuides.map(guide => [guide.url, guide]));
const statuses = new Set(['scheduled', 'finished', 'postponed', 'unknown']);
const accessLevels = new Set(['free-no-account', 'free-account', 'unknown']);
const sourceKinds = new Set(['live', 'replay', 'highlights']);
const guideKinds = new Set(['programme', 'replay', 'highlights']);

export function check(condition, message) {
  if (!condition) throw new Error(message);
}

export function asIso(value) {
  check(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value), 'Instant UTC invalide');
  const date = new Date(value);
  check(Number.isFinite(date.valueOf()), 'Instant UTC impossible');
  const canonical = date.toISOString();
  check(value === canonical || value === canonical.replace('.000Z', 'Z'), 'Instant UTC incohérent');
  return canonical;
}

function safeText(value, maxLength) {
  return typeof value === 'string' && value === value.trim() && value.length > 0 && value.length <= maxLength
    && !/[\p{Cc}\p{Cf}]/u.test(value);
}

function checkKeys(object, required, optional = []) {
  check(object && typeof object === 'object' && !Array.isArray(object), 'Objet attendu');
  const allowed = new Set([...required, ...optional]);
  check(required.every((key) => Object.hasOwn(object, key))
    && Object.keys(object).every((key) => allowed.has(key)), 'Champs du catalogue inattendus');
}

function validateLink(link) {
  check(safeText(link.id, 100) && safeText(link.provider, 100), 'Identité du lien invalide');
  const canonical = allowedLinks.get(link.url);
  check(canonical && canonical.id === link.id && canonical.provider === link.provider &&
    canonical.kind === link.kind && canonical.access === link.access &&
    asIso(canonical.verifiedAt) === asIso(link.verifiedAt) && asIso(canonical.expiresAt) === asIso(link.expiresAt),
  'Lien ou période de vérification non approuvés');
  check(Array.isArray(link.countries) && link.countries.length === 1 && link.countries[0] === 'BE', 'Territoire invalide');
  check(accessLevels.has(link.access), 'Accès invalide');
  const lifetime = Date.parse(asIso(link.expiresAt)) - Date.parse(asIso(link.verifiedAt));
  check(lifetime > 0 && lifetime <= 7 * 86_400_000, 'Expiration du lien invalide');
}

function validateSource(source) {
  checkKeys(source, ['id', 'provider', 'url', 'kind', 'countries', 'access', 'verifiedAt', 'expiresAt'], ['note']);
  validateLink(source);
  check(sourceKinds.has(source.kind), 'Type de source invalide');
  check(source.note === undefined || safeText(source.note, 360), 'Note de source invalide');
}

function validateGuide(guide) {
  checkKeys(guide, ['id', 'provider', 'title', 'competition', 'url', 'countries', 'access', 'verifiedAt', 'expiresAt'],
    ['description', 'kind', 'startAt']);
  validateLink(guide);
  check(safeText(guide.title, 220) && safeText(guide.competition, 60), 'Titre ou compétition du guide invalide');
  check(guide.kind === undefined || guideKinds.has(guide.kind), 'Type de guide invalide');
  if (guide.startAt !== undefined) asIso(`${guide.startAt}T00:00:00Z`);
  check(guide.description === undefined || safeText(guide.description, 360), 'Description du guide invalide');
}

const datesOnly = [
  { competition: 'F1', sport: 'motorsport' },
  { competition: 'WRC', sport: 'motorsport' },
  { competition: 'NASCAR', sport: 'motorsport' },
  { competition: 'EuroLeague', sport: 'basketball' },
];

export function calendarSort(a, b) {
  return (a.startsAt ?? a.date + 'T99').localeCompare(b.startsAt ?? b.date + 'T99') || a.id.localeCompare(b.id);
}

export function validateCatalog(catalog) {
  checkKeys(catalog, ['version', 'publishedAt', 'nextCheckAt', 'events', 'guides']);
  check(catalog.version === 1 && Date.parse(asIso(catalog.nextCheckAt)) > Date.parse(asIso(catalog.publishedAt)),
    'Version ou délai de réexamen du catalogue invalide');
  check(Array.isArray(catalog.events) && catalog.events.length > 0 && catalog.events.length <= 3_000, 'Calendrier incomplet ou hors limites');
  check(Array.isArray(catalog.guides) && catalog.guides.length <= 50, 'Liste de guides invalide');

  const ids = new Set();
  for (const event of catalog.events) {
    checkKeys(event, ['id', 'competition', 'sport', 'title', 'startsAt', 'status', 'sources'],
      ['venueZone', 'home', 'away', 'score', 'date', 'endDate', 'datePrecision', 'round', 'provenance']);
    check(!ids.has(event.id) && safeText(event.title, 252), 'Identité ou titre d’événement invalide');
    ids.add(event.id);
    if (event.provenance === 'openfootball') {
      const league = footballSources.find(({ name }) => name === event.competition);
      check(league && event.sport === 'football' && event.id.startsWith(`openfootball:${league.code}:2026-27:`) &&
        /^[0-9a-f]{20}$/.test(event.id.split(':').at(-1)) && Number.isInteger(event.round) &&
        event.round > 0 && event.round <= league.rounds &&
        ['day', 'round'].includes(event.datePrecision) && event.venueZone === undefined && event.endDate === undefined,
      'Rencontre OpenFootball invalide');
    } else if (event.provenance === 'f1db') {
      check(/^f1db:[1-9]\d{0,14}$/.test(event.id) && event.competition === 'F1' && event.sport === 'motorsport' &&
        Number.isSafeInteger(event.round) && event.round > 0 && event.round <= 24 &&
        safeText(event.venueZone, 60) && event.score === undefined && (event.startsAt === null
          ? event.datePrecision === 'day' : event.datePrecision === undefined && event.date === undefined),
      'Épreuve F1DB invalide');
    } else if (event.provenance === 'wikidata') {
      check(/^wikidata:Q[1-9]\d{0,14}$/.test(event.id) &&
        datesOnly.some(entry => entry.competition === event.competition && entry.sport === event.sport) &&
        event.datePrecision === 'day' && event.round === undefined && event.score === undefined && event.venueZone === undefined,
      'Événement Wikidata invalide');
    } else {
      const league = leagues.find(({ name }) => name === event.competition);
      check(/^[^:]+:[1-9]\d{0,14}$/.test(event.id) && event.id.startsWith('openligadb:') && league &&
        event.sport === 'football' && (event.venueZone === undefined || event.venueZone === league.zone) &&
        (event.provenance === undefined || event.provenance === 'openligadb'),
      'Rencontre OpenLigaDB invalide');
    }
    if (event.startsAt === null || event.provenance === 'openfootball' || event.provenance === 'wikidata') {
      check(event.startsAt === null && typeof event.date === 'string' &&
        ['openfootball', 'wikidata', 'f1db'].includes(event.provenance), 'Date sans horaire attendue');
      asIso(`${event.date}T00:00:00Z`);
      if (event.endDate !== undefined) {
        asIso(`${event.endDate}T00:00:00Z`);
        check(event.endDate >= event.date, 'Fin avant le début');
      }
    } else {
      asIso(event.startsAt);
    }
    check(event.home === undefined || safeText(event.home, 120), 'Nom de l’équipe à domicile invalide');
    check(event.away === undefined || safeText(event.away, 120), 'Nom de l’équipe à l’extérieur invalide');
    if (event.score !== undefined) {
      checkKeys(event.score, ['home', 'away']);
      check(event.status === 'finished' && [event.score.home, event.score.away].every(points =>
        Number.isSafeInteger(points) && points >= 0 && points <= 100), 'Score final invalide');
    }
    check(statuses.has(event.status) && Array.isArray(event.sources) && event.sources.length <= 12, 'Statut ou sources invalides');
    for (const source of event.sources) {
      validateSource(source);
      check(!ids.has(source.id), 'Identifiant de source dupliqué');
      ids.add(source.id);
    }
  }
  for (const guide of catalog.guides) {
    validateGuide(guide);
    check(!ids.has(guide.id), 'Identifiant documentaire dupliqué');
    ids.add(guide.id);
  }
  return catalog;
}

export function normalizeLeague(raw, league, now) {
  const fixturesPerRound = { pl: 10, bl1: 9, ucl: 18, uel2026: 18 };
  check(Array.isArray(raw) && raw.length === league.rounds * fixturesPerRound[league.code],
    `Nombre de rencontres inattendu pour ${league.name}`);
  const rounds = {};
  const assignments = {};
  const events = raw.map((fixture) => {
    check(fixture && String(fixture.leagueSeason) === String(league.year) && fixture.leagueShortcut === league.code,
      `Rencontre hors compétition ou saison pour ${league.name}`);
    const startsAt = asIso(fixture.matchDateTimeUTC);
    const round = fixture.group?.groupOrderID;
    check(startsAt >= `${league.year}-08-01` && startsAt < `${league.year + 1}-07-01`, 'Rencontre hors fenêtre saisonnière');
    check(Number.isInteger(round) && round > 0 && round <= league.rounds, 'Journée de compétition invalide');
    check(Number.isSafeInteger(fixture.matchID) && fixture.matchID > 0 && typeof fixture.matchIsFinished === 'boolean',
      'Identifiant ou état fournisseur invalide');
    const home = fixture.team1?.teamName?.trim();
    const away = fixture.team2?.teamName?.trim();
    check(safeText(home, 120) && safeText(away, 120) && home !== away, 'Participants invalides ou non annoncés');
    const watermark = fixture.lastUpdateDateTime;
    check(typeof watermark === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,7})?$/.test(watermark),
      'Dernière modification fournisseur invalide');
    if (!rounds[round] || watermark > rounds[round]) rounds[round] = watermark;
    const id = `openligadb:${fixture.matchID}`;
    assignments[id] = round;

    const finalScores = fixture.matchIsFinished && Array.isArray(fixture.matchResults)
      ? fixture.matchResults.filter(result => result?.resultTypeKind === 'After90Minutes')
      : [];
    const result = finalScores.length === 1 ? finalScores[0] : undefined;
    const score = result && [result.pointsTeam1, result.pointsTeam2].every(points =>
      Number.isSafeInteger(points) && points >= 0 && points <= 100)
      ? { home: result.pointsTeam1, away: result.pointsTeam2 }
      : undefined;

    return {
      id,
      competition: league.name,
      sport: 'football',
      title: `${home} – ${away}`,
      startsAt,
      ...(league.zone ? { venueZone: league.zone } : {}),
      home,
      away,
      ...(score ? { score } : {}),
      status: fixture.matchIsFinished ? 'finished' : (Date.parse(startsAt) > now ? 'scheduled' : 'unknown'),
      sources: [],
    };
  });
  return { events, rounds, assignments };
}
