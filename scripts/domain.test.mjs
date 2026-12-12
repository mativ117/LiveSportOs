import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { available, parseCatalog, parseRevocations } from '../src/catalog.ts'
import { dateKey, eventDay, formatDifference, normalize, offsetAt, periodContains, scheduledDay, shiftPeriod } from '../src/calendar.ts'
import { officialLinks } from '../src/official-links.ts'
import { validateCatalog } from '../tools/catalog.mjs'

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
const catalog = await readJson('../public/data/catalog.json')
const editorial = await readJson('../config/editorial-guides.json')
const auvio = editorial.find(guide => guide.id === 'auvio-formule-1')
const checked = Date.parse(auvio.verifiedAt)
const registry = {
  version: 1, revision: 1,
  generatedAt: new Date(checked - 1000).toISOString(),
  expiresAt: new Date(checked + 3600000).toISOString(),
  revoked: [],
}

test('the published data is accepted by the collector and the browser', () => {
  assert.equal(validateCatalog(catalog).events.length, parseCatalog(catalog).events.length)
  assert.equal(new Set(catalog.events.map(event => event.competition)).size, 11)
  assert.equal(catalog.events.filter(event => event.provenance === 'openfootball').length, 1066)
  assert.equal(catalog.events.filter(event => event.provenance === 'f1db').length, 47)
  assert.equal(catalog.events.filter(event => event.provenance === 'wikidata').length, 52)
})

test('Auvio programmes require a current verification, the Belgian country and a usable registry', () => {
  assert.equal(available(auvio, 'BE', parseRevocations(registry, checked), checked), true)
  assert.equal(available(auvio, 'FR', registry, checked), false)
  assert.equal(available(auvio, 'BE', null, checked), false)
  assert.equal(available(auvio, 'BE', registry, checked - 1), false)
  assert.equal(available(auvio, 'BE', registry, Date.parse(auvio.expiresAt)), false)
  assert.equal(available(auvio, 'BE', { ...registry, revoked: [auvio.id] }, checked), false)
})

test('changing the identity, access or destination of an approved link fails validation', () => {
  for (const amended of [
    { ...auvio, id: 'alternate' },
    { ...auvio, countries: ['BE', 'FR'] },
    { ...auvio, access: 'free-no-account' },
    { ...auvio, expiresAt: new Date(checked + 3600000).toISOString() },
    { ...auvio, url: 'https://example.com' },
  ]) {
    const modified = { ...catalog, guides: [amended] }
    assert.throws(() => parseCatalog(modified))
    assert.throws(() => validateCatalog(modified))
  }
})

test('an expired or structurally invalid registry is rejected', () => {
  assert.throws(() => parseRevocations(registry, Date.parse(registry.expiresAt)))
  assert.throws(() => parseRevocations({ ...registry, revision: 0 }, checked))
  assert.throws(() => parseRevocations({ ...registry, revoked: [auvio.id, auvio.id] }, checked))
})

test('calendar periods use the spectator time zone and account for DST', () => {
  assert.equal(dateKey(new Date('2026-03-29T22:30:00Z'), 'Europe/Brussels'), '2026-03-30')
  assert.equal(dateKey(new Date('2026-03-29T22:30:00Z'), 'America/New_York'), '2026-03-29')
  assert.equal(eventDay(new Date('2026-03-29T22:30:00Z'), 'Europe/Brussels', true), '2026-03-29')
  assert.equal(eventDay(new Date('2026-03-30T06:30:00Z'), 'Europe/Brussels', true), '2026-03-30')
  assert.equal(offsetAt(new Date('2026-03-29T00:30:00Z'), 'Europe/Brussels'), 60)
  assert.equal(offsetAt(new Date('2026-03-29T01:30:00Z'), 'Europe/Brussels'), 120)
  assert.equal(shiftPeriod('2028-01-31', 'month', 1), '2028-02-29')
  assert.equal(periodContains('2026-12-13', '2026-12-08', 'week'), true)
  assert.equal(periodContains('2026-12-14', '2026-12-08', 'week'), false)
  assert.equal(formatDifference(-330), '−5 h 30')
  assert.equal(normalize('  Côte D’Azur  '), 'cote d’azur')
})

test('a provisional sports date stays on its published day without inventing UTC midnight', () => {
  const match = catalog.events.find(event => event.provenance === 'openfootball' && event.datePrecision === 'round')
  assert.ok(match)
  assert.equal(match.startsAt, null)
  assert.equal(scheduledDay(match, 'America/Los_Angeles', true), match.date)
  assert.throws(() => parseCatalog({ ...catalog, events: [{ ...match, date: '2026-02-31' }] }))
  assert.throws(() => validateCatalog({ ...catalog, events: [{ ...match, startsAt: match.date + 'T00:00:00Z' }] }))
})

test('basketball references and Auvio travel information respect the selected country', () => {
  const be = officialLinks('BE', { sport: 'basketball' })
  const fr = officialLinks('FR')
  const de = officialLinks('DE', { competition: 'EuroLeague' })
  const gb = officialLinks('GB')
  assert.ok(be.some(link => link.competition === 'NBA' && link.label === 'officialCalendar'))
  assert.ok(be.some(link => link.competition === 'EuroLeague' && link.label === 'officialCalendar'))
  assert.ok(be.some(link => link.id === 'dazn-be-nba' && link.label === 'paidOffer'))
  assert.ok(de.some(link => link.id === 'magenta-de-euroleague' && link.label === 'paidOffer'))
  assert.ok(fr.some(link => link.id === 'auvio-portability' && link.label === 'travelHelp'))
  assert.ok(!fr.some(link => link.id === 'dazn-be-nba'))
  assert.ok(!gb.some(link => link.id === 'auvio-portability'))
})
