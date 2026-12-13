import assert from 'node:assert/strict'
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const types = {
  html: 'text/html', css: 'text/css', js: 'application/javascript', json: 'application/json',
  woff2: 'font/woff2', png: 'image/png', webp: 'image/webp', webmanifest: 'application/manifest+json', txt: 'text/plain',
}
const prefix = '/LiveSportOs/'
const dist = new URL('../dist/', import.meta.url)
const sample = JSON.parse(await readFile(new URL('data/catalog.json', dist), 'utf8'))
const registry = JSON.parse(await readFile(new URL('revocations.json', dist), 'utf8'))
const datedFixture = sample.events.find(event => event.provenance === 'openfootball' && event.datePrecision === 'round')
const testedAt = new Date(sample.publishedAt)
const scoreEvent = sample.events.find(event => event.score)
assert.ok(scoreEvent, 'The fixture for the score opt-in must have a verified final score')
const finalScore = scoreEvent.score.home + ' – ' + scoreEvent.score.away
let registryUnavailable = false
let catalogMalformed = false
let networkUnavailable = false
let registryOverride = null
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')
  if (!pathname.startsWith(prefix) || pathname.includes('%')) {
    response.writeHead(404).end()
    return
  }
  if (networkUnavailable) {
    response.destroy()
    return
  }
  const route = pathname.slice(prefix.length) || 'index.html'
  if (registryUnavailable && route === 'revocations.json') {
    response.writeHead(503).end()
    return
  }
  if (registryOverride && route === 'revocations.json') {
    response.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(registryOverride))
    return
  }
  if (catalogMalformed && route === 'data/catalog.json') {
    response.writeHead(200, { 'content-type': 'application/json' }).end('{"incomplete": true}')
    return
  }
  const file = new URL(route, dist)
  if (!file.href.startsWith(dist.href)) {
    response.writeHead(404).end()
    return
  }
  try {
    const info = await stat(fileURLToPath(file))
    if (!info.isFile()) throw new Error('Missing file')
    response.writeHead(200, {
      'content-type': types[route.split('.').at(-1)] ?? 'application/octet-stream',
      'content-length': info.size,
    })
    createReadStream(file).pipe(response)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const baseUrl = 'http://127.0.0.1:' + server.address().port + prefix
let browser
try {
  browser = await chromium.launch({
    ...(process.env.LSO_CHROMIUM ? { executablePath: process.env.LSO_CHROMIUM } : {}),
    args: ['--disable-dev-shm-usage'],
  })
  const context = await browser.newContext({ locale: 'fr-BE', timezoneId:'Europe/Brussels', viewport: { width: 1440, height: 980 } })
  await context.addInitScript(() => {
    window.lsoViolations = []
    document.addEventListener('securitypolicyviolation', event => window.lsoViolations.push(event.violatedDirective))
  })
  const page = await context.newPage()
  await page.clock.setFixedTime(testedAt)
  const exceptions = []
  const externalRequests = []
  page.on('pageerror', error => exceptions.push(error.message))
  context.on('request', request => { if (!request.url().startsWith(baseUrl)) externalRequests.push(request.url()) })
  await page.route('https://auvio.rtbf.be/emission/formule-1-6111', route => route.fulfill({ contentType: 'text/html', body: '<title>Diffuseur officiel simulé</title>' }))
  await page.goto(baseUrl)
  await page.locator('.event-row').first().waitFor()
  await page.getByRole('heading', { name: 'La Formule 1 sur Auvio' }).waitFor()
  assert.equal(externalRequests.length, 0)
  assert.deepEqual(await page.evaluate(() => window.lsoViolations), [])
  assert.equal(await page.locator('iframe').count(), 0)
  if (process.env.LSO_DESKTOP_CAPTURE) await page.screenshot({path:process.env.LSO_DESKTOP_CAPTURE})

  await page.getByRole('button', { name:'Voir les options Auvio' }).click()
  const official = page.getByRole('button', { name:'Ouvrir auvio.rtbf.be' })
  await official.waitFor()
  assert.equal(externalRequests.length, 0)
  assert.equal(await page.getByRole('dialog').getByText(/compte requis/).count(), 1)
  registryUnavailable = true
  await official.click()
  await page.getByRole('dialog').getByText(/Accès indisponible/).waitFor()
  assert.equal(externalRequests.length, 0)
  registryUnavailable = false
  await page.getByRole('button', { name: 'Fermer' }).click()
  await page.getByRole('button', { name: 'Actualiser' }).click()
  await page.getByRole('button', { name: 'Voir les options Auvio' }).click()
  await official.click()
  await page.waitForURL('https://auvio.rtbf.be/emission/formule-1-6111')
  assert.deepEqual(externalRequests, ['https://auvio.rtbf.be/emission/formule-1-6111'])
  await page.goto(baseUrl)
  await page.getByRole('heading', { name: 'La Formule 1 sur Auvio' }).waitFor()
  await page.locator('.country-button').click()
  await page.getByRole('button', { name: /FR France/ }).click()
  assert.equal(await page.getByRole('heading', { name: 'La Formule 1 sur Auvio' }).count(), 0)
  await page.getByRole('button', { name: 'Voir les diffusions de mon pays' }).click()
  await page.getByRole('dialog').getByText('Aucune option gratuite vérifiée pour ce pays.').waitFor()
  await page.getByRole('dialog').getByRole('link', { name: /RTBF Auvio.*Auvio en déplacement/ }).waitFor()
  assert.equal(await page.getByRole('dialog').getByRole('link', { name: /DAZN Belgique/ }).count(), 0)
  await page.getByRole('button', { name: 'Fermer' }).click()
  await page.locator('.country-button').click()
  await page.getByRole('button', { name: /BE Belgique/ }).click()
  await page.locator('.filters').getByRole('button', { name: 'Basketball' }).click()
  const directory = page.locator('.schedule .official-directory')
  await directory.getByRole('link', { name: /NBA · NBA Calendrier officiel/ }).waitFor()
  await directory.getByRole('link', { name: /EuroLeague.*Calendrier officiel/ }).first().waitFor()
  await directory.getByRole('link', { name: /DAZN Belgique.*Offre payante/ }).waitFor()
  await page.locator('.filters').getByRole('button', { name: 'Tous les sports' }).click()
  const search = page.getByRole('searchbox')
  await search.fill('NBA')
  await directory.getByRole('link', { name: /NBA · NBA Calendrier officiel/ }).waitFor()
  await page.getByRole('button', { name: 'Effacer la recherche' }).click()
  assert.equal(await search.inputValue(), '')
  assert.ok(await search.evaluate(element => element === document.activeElement))
  await search.fill('Lórient')
  await page.locator('.search-status').getByText(/événements trouvés/).waitFor()
  assert.match(await page.locator('.event-main').first().getAttribute('aria-label'), /Lorient/)
  await search.press('Escape')
  assert.equal(await search.inputValue(), '')

  await page.goto(baseUrl + '#/event/' + encodeURIComponent(datedFixture.id))
  await page.getByText('Date et heure à confirmer', { exact: false }).first().waitFor()
  await page.locator('.sidebar').getByRole('link', { name: 'Calendrier', exact: true }).click()
  await page.getByRole('button', { name: 'Mois', exact: true }).click()
  await page.locator('.event-row').first().waitFor()
  await page.getByRole('button', { name: 'Semaine', exact: true }).click()
  await page.getByRole('button', { name: 'Jour', exact: true }).click()
  await page.getByRole('button', { name: 'Mois', exact: true }).click()
  const firstEvent = page.locator('.event-main').first()
  const detail = await firstEvent.getAttribute('href')
  assert.match(detail, /^#\/event\//)
  await firstEvent.click()
  await page.getByRole('heading', { name: 'Diffusions officielles' }).waitFor()
  await page.getByText('Aucune diffusion gratuite confirmée').waitFor()
  await page.goto(baseUrl + '#/event/' + encodeURIComponent(scoreEvent.id))
  await page.getByRole('heading', { name: scoreEvent.title, exact: true }).waitFor()
  assert.equal(await page.getByText(finalScore, { exact: true }).count(), 0)
  await page.getByRole('button', { name: 'Ajouter aux favoris' }).click()

  await page.locator('.side-bottom button').last().click()
  await page.getByLabel('Afficher les scores disponibles').check()
  await page.getByLabel('Enregistrer mes préférences sur cet appareil').check()
  await page.getByLabel('Langue').selectOption('en')
  await page.getByLabel('Theme').selectOption('light')
  await page.getByRole('button', { name: 'Close' }).click()
  await page.reload()
  await page.getByRole('heading', { name: 'Official coverage' }).waitFor()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  await page.getByText(finalScore, { exact: true }).waitFor()
  await page.getByRole('link', { name: 'Favorites', exact: true }).click()
  await page.locator('.event-row').first().waitFor()
  assert.equal(await page.locator('.event-row').count(), 1)
  await page.getByRole('link', { name: 'Replays & highlights', exact: true }).click()
  await page.locator('.media-card').first().waitFor()
  await page.getByRole('button', { name: 'Highlights', exact: true }).click()
  assert.equal(await page.locator('.media-card').count(), 1)

  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await page.waitForFunction(async () => {
    const keys = await caches.keys()
    const key = keys.find(name => name.endsWith('catalog-v1'))
    if (!key) return false
    return Boolean(await (await caches.open(key)).match(new URL('data/catalog.json', document.baseURI)))
  })
  catalogMalformed = true
  await page.goto(baseUrl + '#/calendar')
  await page.reload({waitUntil:'domcontentloaded'})
  await page.locator('.event-row').first().waitFor()
  await page.getByText(/Last valid catalogue/).waitFor()
  catalogMalformed = false
  networkUnavailable = true
  await context.setOffline(true)
  await page.goto(baseUrl + '#/calendar')
  await page.reload({waitUntil:'domcontentloaded'})
  // Some browser builds leave navigator.onLine true on reload when the origin is unreachable.
  // Both notices represent the last validated copy, while the link check below must fail closed.
  await page.getByText(/Offline calendar|Last valid catalogue/).waitFor()
  await page.locator('.event-row').first().waitFor()
  await page.getByRole('link', { name: 'Replays & highlights', exact: true }).click()
  await page.getByText('No verified replays or highlights for this country.').waitFor()
  assert.equal(externalRequests.length, 1)
  assert.deepEqual(exceptions, [])
  networkUnavailable = false

  const phone = await browser.newContext({locale:'fr-BE', timezoneId:'Europe/Brussels', viewport: {width: 390, height: 844}, isMobile: true, deviceScaleFactor: 1, hasTouch: true})
  const mobile = await phone.newPage()
  await mobile.clock.setFixedTime(testedAt)
  await mobile.goto(baseUrl)
  await mobile.locator('.event-row').first().waitFor()
  assert.equal(await mobile.locator('.mobile-nav').isVisible(), true)
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.ok(await mobile.getByRole('searchbox').evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize)) >= 16)
  await mobile.locator('.mobile-nav').getByRole('link', { name: 'Calendrier', exact: true }).click()
  const dayStrip = mobile.getByRole('group', { name: 'Choisir un jour' })
  await dayStrip.waitFor()
  assert.equal(await dayStrip.getByRole('button').count(), 7)
  const targetDay = dayStrip.getByRole('button').first()
  await targetDay.click()
  assert.equal(await targetDay.getAttribute('aria-pressed'), 'true')
  assert.equal(await mobile.getByRole('button', { name: 'Jour', exact: true }).getAttribute('aria-pressed'), 'true')
  await mobile.locator('.period-toolbar').getByRole('button', { name: 'Aujourd’hui', exact: true }).click()
  assert.equal(await dayStrip.locator('[aria-current="date"]').getAttribute('aria-pressed'), 'true')
  await mobile.getByRole('button', { name: 'Mois', exact: true }).click()
  await mobile.locator('.calendar-month-inline .month-grid').waitFor()
  assert.equal(await dayStrip.count(), 0)
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  if (process.env.LSO_MOBILE_CAPTURE) await mobile.screenshot({path:process.env.LSO_MOBILE_CAPTURE})
  await phone.close()

  const securityPage = await browser.newPage()
  await securityPage.clock.setFixedTime(testedAt)
  await securityPage.goto(baseUrl)
  await securityPage.getByRole('heading', { name: 'La Formule 1 sur Auvio' }).waitFor()
  registryOverride = { ...registry, revision: registry.revision + 1, revoked: ['auvio-formule-1'] }
  await securityPage.getByRole('button', { name: 'Actualiser' }).click()
  await securityPage.getByRole('heading', { name: 'La Formule 1 sur Auvio' }).waitFor({ state: 'hidden' })
  registryOverride = registry
  await securityPage.getByRole('button', { name: 'Actualiser' }).click()
  await securityPage.getByText('Catalogue vérifié.').waitFor()
  assert.equal(await securityPage.getByRole('heading', { name: 'La Formule 1 sur Auvio' }).count(), 0)
  registryOverride = null
  await securityPage.close()

  await context.setOffline(false)
  await page.goto(baseUrl)
  await page.getByRole('heading', { name: 'Sport at the right time.' }).waitFor()
  await page.evaluate(() => localStorage.setItem('test-other-project', 'keep'))
  await page.locator('.side-bottom button').last().click()
  const privacy = page.locator('.privacy-section')
  assert.equal(await privacy.getByRole('link', { name: 'GitHub privacy and contact' }).getAttribute('href'), 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement')
  assert.equal(await privacy.getByRole('link', { name: 'LiveSportOS questions (public forum)' }).getAttribute('href'), 'https://github.com/mativ117/LiveSportOs/issues')
  await page.getByRole('button', { name: 'Clear local data' }).click()
  await page.getByText('Local data cleared.').waitFor()
  assert.equal(await page.evaluate(() => localStorage.getItem('livesportos.preferences.v1')), null)
  assert.equal(await page.evaluate(() => localStorage.getItem('test-other-project')), 'keep')
  await context.close()
  console.log('Chromium · Pages base path, no third-party requests before action, Auvio BE/FR, calendar/detail, favorites, EN/theme, replay filtering, score opt-in, invalid catalogue fallback, offline PWA and mobile passed.')
} finally {
  await browser?.close()
  await new Promise(resolve => server.close(resolve))
}
