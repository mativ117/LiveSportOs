import editorialGuides from '../config/editorial-guides.json' with { type: 'json' }

export type Access = 'free-no-account' | 'free-account' | 'unknown'
export type MediaKind = 'live' | 'replay' | 'highlights'
export type GuideKind = Exclude<MediaKind, 'live'> | 'programme'

export interface Broadcast {
  id: string
  provider: string
  url: string
  countries: string[]
  access: Access
  verifiedAt: string
  expiresAt: string
}

export interface Source extends Broadcast {
  kind: MediaKind
  note?: string
}

export interface Guide extends Broadcast {
  title: string
  competition: string
  kind?: GuideKind
  startAt?: string
  description?: string
}

export interface Event {
  id: string
  competition: string
  sport: string
  title: string
  startsAt: string | null
  date?: string
  endDate?: string
  datePrecision?: 'round' | 'day'
  round?: number
  provenance?: 'openligadb' | 'openfootball' | 'wikidata' | 'f1db'
  venueZone?: string
  home?: string
  away?: string
  score?: { home: number; away: number }
  status: 'scheduled' | 'finished' | 'postponed' | 'cancelled' | 'unknown'
  sources: Source[]
}

export interface Catalog {
  version: 1
  publishedAt: string
  nextCheckAt: string
  events: Event[]
  guides: Guide[]
}

export interface Revocations {
  version: 1
  revision: number
  generatedAt: string
  expiresAt: string
  revoked: string[]
}

const approvedLinks = new Map(editorialGuides.map(guide => [guide.url, guide]))

const isoTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/
const validId = /^[a-zA-Z0-9._:/-]{1,140}$/
const hour = 3_600_000
const validString = (value: unknown, limit = 260): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= limit

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function time(value: unknown): value is string {
  return typeof value === 'string' && isoTime.test(value) && Number.isFinite(Date.parse(value))
}

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value + 'T12:00:00Z')
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value
}

function ids(value: unknown, limit: number): value is string[] {
  return Array.isArray(value) && value.length <= limit && value.every(id => typeof id === 'string' && validId.test(id)) &&
    new Set(value).size === value.length
}

function unique<T extends { id: string }>(items: T[]) {
  return new Set(items.map(item => item.id)).size === items.length
}

function media(value: unknown): value is Broadcast & { kind?: GuideKind | MediaKind } {
  if (!isRecord(value) || typeof value.id !== 'string' || !validId.test(value.id) ||
    !validString(value.provider) || !validString(value.url, 700) || !time(value.verifiedAt) || !time(value.expiresAt) ||
    !Array.isArray(value.countries) || value.countries.length === 0 || value.countries.length > 40 ||
    !value.countries.every(country => typeof country === 'string' && /^[A-Z]{2}$/.test(country))) return false

  const link = approvedLinks.get(value.url)
  return Boolean(link && link.id === value.id && link.provider === value.provider &&
    link.access === value.access && link.kind === value.kind &&
    value.countries.length === link.countries.length && value.countries.every((country, index) => link.countries[index] === country) &&
    Date.parse(value.verifiedAt) === Date.parse(link.verifiedAt) && Date.parse(value.expiresAt) === Date.parse(link.expiresAt) &&
    Date.parse(value.expiresAt) > Date.parse(value.verifiedAt) &&
    Date.parse(value.expiresAt) - Date.parse(value.verifiedAt) <= 7 * 24 * hour)
}

function source(value: unknown): value is Source {
  return media(value) && (value.kind === 'live' || value.kind === 'replay' || value.kind === 'highlights')
}

function guide(value: unknown): value is Guide {
  return isRecord(value) && media(value) && validString(value.title) && validString(value.competition) &&
    (value.startAt === undefined || (typeof value.startAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.startAt))) &&
    (value.description === undefined || validString(value.description, 1000))
}

export function validZone(value: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return value.length <= 60
  } catch {
    return false
  }
}

function event(value: unknown): value is Event {
  if (!isRecord(value)) return false
  return typeof value.id === 'string' && validId.test(value.id) && validString(value.title) &&
    validString(value.sport) && validString(value.competition) &&
    (value.startsAt === null ? validDate(value.date) : time(value.startsAt)) &&
    (value.date === undefined || validDate(value.date)) &&
    (value.endDate === undefined || (validDate(value.endDate) && validDate(value.date) && value.endDate >= value.date)) &&
    (value.datePrecision === undefined || value.datePrecision === 'day' || value.datePrecision === 'round') &&
    (value.round === undefined || (typeof value.round === 'number' && Number.isSafeInteger(value.round) && value.round >= 1 && value.round <= 60)) &&
    (value.provenance === undefined || value.provenance === 'openligadb' || value.provenance === 'openfootball' || value.provenance === 'wikidata' || value.provenance === 'f1db') &&
    (value.venueZone === undefined || (typeof value.venueZone === 'string' && validZone(value.venueZone))) &&
    (value.home === undefined || validString(value.home)) && (value.away === undefined || validString(value.away)) &&
    (value.score === undefined || (value.status === 'finished' && isRecord(value.score) && [value.score.home, value.score.away].every(x =>
      typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 100))) &&
    typeof value.status === 'string' && ['scheduled', 'finished', 'postponed', 'cancelled', 'unknown'].includes(value.status) &&
    Array.isArray(value.sources) && value.sources.length <= 20 && value.sources.every(source) && unique(value.sources)
}

export function parseCatalog(value: unknown): Catalog {
  if (!isRecord(value) || value.version !== 1 || !time(value.publishedAt) || !time(value.nextCheckAt) ||
    Date.parse(value.publishedAt) > Date.now() + 5 * 60_000 || Date.parse(value.nextCheckAt) < Date.parse(value.publishedAt) ||
    !Array.isArray(value.events) || value.events.length > 10_000 || !value.events.every(event) || !unique(value.events) ||
    !Array.isArray(value.guides) || value.guides.length > 100 || !value.guides.every(guide) || !unique(value.guides)) {
    throw new Error('Invalid catalog')
  }
  if (!unique([...value.events, ...value.guides, ...value.events.flatMap(item => item.sources)])) {
    throw new Error('Duplicate catalog identifier')
  }
  return {
    version: 1, publishedAt: value.publishedAt, nextCheckAt: value.nextCheckAt,
    events: [...value.events].sort((a, b) => (
      (a.startsAt ?? a.date + 'T99').localeCompare(b.startsAt ?? b.date + 'T99') || a.id.localeCompare(b.id)
    )),
    guides: value.guides,
  }
}

export function parseRevocations(value: unknown, now = Date.now()): Revocations {
  if (!isRecord(value) || value.version !== 1 || typeof value.revision !== 'number' ||
    !Number.isSafeInteger(value.revision) || value.revision < 1 || !time(value.generatedAt) || !time(value.expiresAt) ||
    Date.parse(value.generatedAt) > now || Date.parse(value.expiresAt) <= now ||
    Date.parse(value.expiresAt) - Date.parse(value.generatedAt) > 8 * 24 * hour || !ids(value.revoked, 10_000)) {
    throw new Error('Invalid revocations')
  }
  return { version: 1, revision: value.revision, generatedAt: value.generatedAt, expiresAt: value.expiresAt, revoked: value.revoked }
}

export function available(item: Source | Guide, country: string, registry: Revocations | null, now: number) {
  return media(item) && item.countries.includes(country) && item.access !== 'unknown' &&
    Date.parse(item.verifiedAt) <= now && now < Date.parse(item.expiresAt) &&
    registry !== null && now < Date.parse(registry.expiresAt) && !registry.revoked.includes(item.id)
}

export function rank<S extends Source>(items: S[]): S[] {
  return [...items].sort((a, b) => Number(a.access === 'free-account') - Number(b.access === 'free-account') ||
    Date.parse(b.verifiedAt) - Date.parse(a.verifiedAt) || a.id.localeCompare(b.id))
}

export async function localJson(path: string, maxBytes: number): Promise<{ data: unknown; cached: boolean }> {
  const response = await fetch(new URL(path, document.baseURI), {
    cache: 'no-store', credentials: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(8000),
  })
  if (!response.ok || !response.body || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Invalid response')
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let bytes = 0
  let text = ''
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    bytes += value.byteLength
    if (bytes > maxBytes) {
      await reader.cancel()
      throw new Error('Response too large')
    }
    text += decoder.decode(value, { stream: true })
  }
  return {
    data: JSON.parse(text + decoder.decode()),
    cached: response.headers.get('x-livesportos-cache') === 'catalog',
  }
}
