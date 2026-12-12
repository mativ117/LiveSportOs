import { createHash, randomUUID } from 'node:crypto'
import { open, readFile, rename, rm, writeFile } from 'node:fs/promises'
import references from '../config/calendar-references.json' with { type: 'json' }
import { calendarSort, validateCatalog } from './catalog.mjs'
import { footballRevision, footballSources, parseOpenFootball } from './football-open.mjs'

const catalogPath = new URL('../public/data/catalog.json', import.meta.url)
const lockPath = new URL('./.calendar-refresh.lock', import.meta.url)
const statePath = new URL('./calendar-refresh-state.json', import.meta.url)

async function getFootball(source) {
  const url = `https://raw.githubusercontent.com/openfootball/football.json/${footballRevision}/2026-27/${source.code}.json`
  const response = await fetch(url, { redirect:'error', signal: AbortSignal.timeout(12_000) })
  if (!response.ok || response.url !== url || !response.body ||
    !/^(application\/json|text\/plain)(?:;|$)/i.test(response.headers.get('content-type') ?? '')) {
    throw new Error(`OpenFootball ${source.code} · HTTP ${response.status}`)
  }
  const reader = response.body.getReader()
  const pieces = []
  let size = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 300_000) throw new Error('Données OpenFootball hors limites')
      pieces.push(value)
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined)
    throw error
  } finally {
    reader.releaseLock()
  }
  return parseOpenFootball(Buffer.concat(pieces), source)
}

async function replace(path, text) {
  const temp = new URL(path.pathname + '.' + randomUUID() + '.tmp', path)
  try {
    await writeFile(temp, text, { flag: 'wx' })
    await rename(temp, path)
  } finally {
    await rm(temp, { force: true })
  }
}

function digest(text) {
  return createHash('sha256').update(text).digest('hex')
}

const lock = await open(lockPath, 'wx')
try {
  const before = await readFile(catalogPath, 'utf8')
  const existing = validateCatalog(JSON.parse(before))
  const football = (await Promise.all(footballSources.map(getFootball))).flat()
  const events = [...existing.events.filter(event => event.id.startsWith('openligadb:')), ...football, ...references].sort(calendarSort)
  const now = Date.now()
  const catalog = validateCatalog({
    ...existing, publishedAt: new Date(now).toISOString(),
    nextCheckAt: new Date(Math.max(now + 600_000, Date.parse(existing.nextCheckAt))).toISOString(),
    events,
  })
  const text = JSON.stringify(catalog, null, 2) + '\n'
  const stateText = await readFile(statePath, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error
    return null
  })
  if (stateText) {
    const state = JSON.parse(stateText)
    if (state.catalogDigest === digest(before)) {
      state.catalogDigest = digest(text)
      await replace(statePath, JSON.stringify(state, null, 2) + '\n')
    }
  }
  await replace(catalogPath, text)
  console.log(`Catalogue étendu · ${events.length} rencontres et épreuves · ${football.length} OpenFootball · ${references.length} références`)
} finally {
  await lock.close()
  await rm(lockPath, { force: true })
}
