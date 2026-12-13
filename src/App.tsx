import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, Flag, Globe2, LayoutDashboard, Monitor, Play, RefreshCw, Search, Settings2, Star,
  Trophy, Tv, Wifi, WifiOff, X,
} from 'lucide-react'
import { available, rank, validZone, type Event, type Guide, type Source } from './catalog'
import { dateKey, formatDifference, monday, normalize, offsetAt, periodBounds, plainDate, scheduledDay, shiftDay, shiftPeriod, type CalendarView } from './calendar'
import { countryName, countries, strings, type Country, type Language, type Translate } from './i18n'
import { basketballCompetitions, officialLinks, type OfficialLink } from './official-links'
import { useCatalog, usePreferences, type Preferences } from './state'

type Page = 'home' | 'calendar' | 'replays' | 'favorites' | 'event'
type Sport = 'all' | 'football' | 'basketball' | 'motorsport'
type DialogState = 'settings' | 'country' | 'viewing' | Source | Guide | null
const sportOptions: Sport[] = ['all', 'football', 'basketball', 'motorsport']
const views: CalendarView[] = ['day', 'week', 'month']
const nav = [
  { page: 'home', title: 'dashboard', icon: LayoutDashboard },
  { page: 'calendar', title: 'calendar', icon: CalendarDays },
  { page: 'replays', title: 'replays', icon: Play },
  { page: 'favorites', title: 'favorites', icon: Star },
] as const

function currentRoute(): { page: Page; id?: string } {
  const [page, id] = window.location.hash.slice(2).split('/')
  if (page === 'event' && id) {
    try { return { page, id: decodeURIComponent(id) } } catch { return { page: 'home' } }
  }
  if (page === 'calendar' || page === 'replays' || page === 'favorites') return { page }
  return { page: 'home' }
}

const eventHref = (id: string) => '#/event/' + encodeURIComponent(id)
const locale = (language: Language) => language === 'fr' ? 'fr-BE' : 'en-GB'
const tvKey = /^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/

function useRoute() {
  const [route, setRoute] = useState(currentRoute)
  useEffect(() => {
    const changed = () => {
      setRoute(currentRoute())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  return route
}

function useTv(active: boolean) {
  useEffect(() => {
    if (!active) return
    const handle = (event: KeyboardEvent) => {
      if (!tvKey.test(event.key) || (event.target instanceof HTMLElement && /^(SELECT|INPUT|TEXTAREA)$/.test(event.target.tagName))) return
      const root = document.querySelector('dialog[open]') ?? document
      const candidates = [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select')]
        .filter(el => el.tabIndex >= 0 && el.getClientRects().length > 0)
      const current = document.activeElement?.getBoundingClientRect()
      if (!current || !candidates.includes(document.activeElement as HTMLElement)) {
        candidates[0]?.focus()
        event.preventDefault()
        return
      }
      const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
      const sign = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1
      const x = current.left + current.width / 2
      const y = current.top + current.height / 2
      const ranked = candidates.flatMap(el => {
        if (el === document.activeElement) return []
        const rect = el.getBoundingClientRect()
        const dx = rect.left + rect.width / 2 - x
        const dy = rect.top + rect.height / 2 - y
        const forward = sign * (horizontal ? dx : dy)
        return forward > 5 ? [{ el, distance: forward + Math.abs(horizontal ? dy : dx) * 2.5 }] : []
      }).sort((a, b) => a.distance - b.distance)
      if (ranked[0]) {
        event.preventDefault()
        ranked[0].el.focus()
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [active])
}

interface CalendarProps {
  day: string
  today: string
  onDay: (day: string) => void
  language: Language
  t: Translate
  eventDays: Set<string>
}

function MonthGrid({ day, today, onDay, language, t, eventDays }: CalendarProps) {
  const first = day.slice(0, 7) + '-01'
  const start = monday(first)
  const weekDays = Array.from({ length: 7 }, (_, index) => shiftDay('2026-12-07', index))
  const dayCount = (plainDate(shiftPeriod(first, 'month', 1)).getTime() - plainDate(first).getTime()) / 86_400_000
  const leading = Math.round((plainDate(first).getTime() - plainDate(start).getTime()) / 86_400_000)
  const cells = Math.ceil((leading + dayCount) / 7) * 7
  const weekday = new Intl.DateTimeFormat(locale(language), { weekday: 'short', timeZone: 'UTC' })
  const accessibleDate = new Intl.DateTimeFormat(locale(language), { dateStyle: 'full', timeZone: 'UTC' })
  return <section className="calendar-card surface" aria-label={t('calendar')}>
    <div className="calendar-top">
      <strong>{new Intl.DateTimeFormat(locale(language), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(plainDate(day))}</strong>
      <div className="calendar-arrows">
        <button className="icon-button compact" aria-label={t('previous')} onClick={() => onDay(shiftPeriod(day, 'month', -1))}><ChevronLeft size={17} /></button>
        <button className="icon-button compact" aria-label={t('next')} onClick={() => onDay(shiftPeriod(day, 'month', 1))}><ChevronRight size={17} /></button>
      </div>
    </div>
    <div className="month-grid">
      {weekDays.map(key => <span className="week-heading" key={key}>{weekday.format(plainDate(key)).slice(0, 3)}</span>)}
      {Array.from({ length: cells }, (_, index) => {
        const key = shiftDay(start, index)
        const counted = eventDays.has(key)
        return <button key={key} aria-label={accessibleDate.format(plainDate(key))} aria-pressed={day === key} aria-current={key === today ? 'date' : undefined}
          className={`day-cell ${key.slice(0, 7) !== first.slice(0, 7) ? 'outside' : ''} ${counted ? 'has-events' : ''}`}
          onClick={() => onDay(key)}>{Number(key.slice(-2))}</button>
      })}
    </div>
    <button className="plain-button calendar-today" onClick={() => onDay(today)}>{t('today')}</button>
  </section>
}

function WeekStrip({ day, today, onDay, language, t, eventDays }: CalendarProps) {
  const start = monday(day)
  const weekday = new Intl.DateTimeFormat(locale(language), { weekday: 'short', timeZone: 'UTC' })
  const accessibleDate = new Intl.DateTimeFormat(locale(language), { dateStyle: 'full', timeZone: 'UTC' })
  return <div className="week-strip" role="group" aria-label={t('pickDay')}>
    {Array.from({ length: 7 }, (_, index) => {
      const key = shiftDay(start, index)
      const date = plainDate(key)
      return <button key={key} type="button" className={eventDays.has(key) ? 'has-events' : undefined}
        aria-label={accessibleDate.format(date)} aria-pressed={key === day}
        aria-current={key === today ? 'date' : undefined} onClick={() => onDay(key)}>
        <span>{weekday.format(date).slice(0, 3)}</span><strong>{date.getUTCDate()}</strong>
      </button>
    })}
  </div>
}

function TeamMark({ name }: { name: string }) {
  const initials = name.replace(/^(FC |AFC |SC |AS |RB )/i, '').split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
  return <span aria-hidden="true" className={`team-mark tone-${(name.codePointAt(0) ?? 0) % 4}`}>{initials}</span>
}

const EventRow = memo(function EventRow({ event, clock, t, starred, onStar, hasLink, scores }: {
  event: Event; clock: Intl.DateTimeFormat; t: Translate; starred: boolean; onStar: (id: string) => void; hasLink: boolean; scores: boolean
}) {
  const time = event.startsAt
    ? clock.format(new Date(event.startsAt))
    : t(event.datePrecision === 'round' ? 'roundDateShort' : 'timeTbdShort')
  const starLabel = t(starred ? 'removeFavorite' : 'toggleFavorite')
  return <article className="event-row">
    <a className="event-main" href={eventHref(event.id)} aria-label={event.title}>
      <span className="event-time">{time}</span>
      <span className="event-teams">
        {event.home && event.away ? <>
          <span><TeamMark name={event.home} />{event.home}</span>
          <span><TeamMark name={event.away} />{event.away}</span>
        </> : <strong>{event.title}</strong>}
      </span>
      <span className="event-league">{event.competition}
        {event.datePrecision === 'round' && event.round && <small className="event-round">{t('matchDay')} {event.round}</small>}
        {scores && event.score && event.status === 'finished' && <strong>{event.score.home} – {event.score.away}</strong>}</span>
      <span className={`event-access ${hasLink ? 'has-link' : ''}`}><i />{hasLink ? t('external') : t('noStreams')}</span>
      <ChevronRight className="row-chevron" size={16} aria-hidden="true" />
    </a>
    <button className={`icon-button star-button ${starred ? 'selected' : ''}`} title={starLabel} aria-label={starLabel} aria-pressed={starred} onClick={() => onStar(event.id)}><Star size={17} /></button>
  </article>
})

function Modal({ title, children, close, t }: { title: string; children: ReactNode; close: () => void; t: Translate }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} className="dialog surface" aria-labelledby="modal-heading" onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target === event.currentTarget) close() }}>
    <div className="dialog-inner">
      <header className="dialog-header"><h2 id="modal-heading">{title}</h2><button className="icon-button" onClick={close} aria-label={t('close')}><X size={20} /></button></header>
      {children}
    </div>
  </dialog>
}

function accessLabel(item: Source | Guide, t: Translate) {
  return t(item.access === 'free-account' ? 'freeAccount' : item.access === 'free-no-account' ? 'noAccount' : 'unknownAccess')
}

function localGuideTitle(item: Guide, language: Language) {
  if (language === 'fr') return item.title
  const names: Record<string, string> = {
    'auvio-formule-1': 'Formula 1 on Auvio',
    'auvio-wrc': 'WRC on Auvio',
    'auvio-abu-dhabi-2026': 'Abu Dhabi Grand Prix',
    'auvio-wrc-sardaigne-2026': 'Rally Italia Sardegna · Power Stage',
    'f1-abu-dhabi-2026-summary': 'Abu Dhabi Grand Prix · Highlights',
    'f2-monza-2026-summary': 'Monza · Feature race highlights',
    'formula-e-london-2026-summary': 'London · Round 17 highlights',
  }
  return names[item.id] ?? item.title
}

function MediaCard({ item, language, t, onOpen, onHide }: {
  item: Guide; language: Language; t: Translate; onOpen: () => void; onHide: () => void
}) {
  return <article className="media-card surface">
    <div className="media-card-meta"><span className="sport-icon"><Play size={19} /></span><span className="content-type">{t(item.kind ?? 'programme')}</span></div>
    <h3>{localGuideTitle(item, language)}</h3>
    <p>{item.provider} · {item.competition}</p>
    <p className="media-access">{accessLabel(item, t)}</p>
    {item.description && language === 'fr' && <p className="media-description">{item.description}</p>}
    <div className="media-actions"><button className="plain-button" onClick={onOpen}>{t('external')} <ArrowUpRight size={15} /></button>
      <button className="icon-button compact" title={t('hideLocal')} aria-label={t('hideLocal')} onClick={onHide}><X size={15} /></button></div>
  </article>
}

function OfficialDirectory({ links, t, title }: { links: OfficialLink[]; t: Translate; title: string }) {
  if (!links.length) return null
  return <section className="official-directory surface">
    <h3>{title}</h3>
    <ul>{links.map(link => <li key={link.id}>
      <a href={link.url} target="_blank" rel="noopener noreferrer">
        <strong>{link.competition} · {link.provider}</strong>
        <span>{t(link.label)}</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <p>{t(link.detail)}</p>
    </li>)}</ul>
  </section>
}

export function App() {
  const { preferences: prefs, setPreferences, clear } = usePreferences()
  const { catalog, registry, checkRegistry, refresh, online, loading, usingCachedCatalog } = useCatalog()
  const route = useRoute()
  const { language, country } = prefs
  const zone = prefs.zone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const t = useCallback<Translate>(key => strings[language][key], [language])
  const [instant, setInstant] = useState(Date.now)
  const today = dateKey(new Date(instant), zone)
  const [selection, setSelection] = useState('')
  const day = selection || today
  const [view, setView] = useState<CalendarView>('week')
  const [sport, setSport] = useState<Sport>('all')
  const [competition, setCompetition] = useState('')
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const searchInput = useRef<HTMLInputElement>(null)
  const mainContent = useRef<HTMLDivElement>(null)
  const [mediaFilter, setMediaFilter] = useState('all')
  const [dialog, setDialog] = useState<DialogState>(null)
  const [status, setStatus] = useState('')
  const [lastHidden, setLastHidden] = useState<string | null>(null)
  const [linkState, setLinkState] = useState<{ id: string; expires: number; revision: number } | null>(null)
  const [linkBusy, setLinkBusy] = useState(false)
  const chosenLink = useRef<Source | Guide | null>(null)
  const currentCountry = useRef(country)
  const dialogSequence = useRef(0)
  useTv(prefs.tv)

  useEffect(() => {
    currentCountry.current = country
  }, [country])

  useEffect(() => {
    const timer = window.setInterval(() => setInstant(Date.now()), 15_000)
    return () => window.clearInterval(timer)
  }, [])

  const events = catalog?.events
  const indexedEvents = useMemo(() => (events ?? []).map(event => ({
    event,
    day: scheduledDay(event, zone, prefs.night),
    keywords: normalize([event.title, event.competition, event.sport, event.home, event.away].join(' ')),
  })), [events, zone, prefs.night])
  const competitions = useMemo(() => {
    const names = new Set((events ?? []).filter(event => sport === 'all' || event.sport === sport).map(event => event.competition))
    if (sport === 'all' || sport === 'basketball') for (const name of basketballCompetitions) names.add(name)
    return [...names].sort()
  }, [events, sport])
  const searched = normalize(deferredQuery)
  const filtering = query !== deferredQuery
  const filtered = useMemo(() => {
    const words = searched ? searched.split(/\s+/) : []
    return indexedEvents.filter(({ event, keywords }) =>
      (sport === 'all' || event.sport === sport) && (!competition || competition === event.competition) &&
      words.every(word => keywords.includes(word)))
  }, [competition, indexedEvents, searched, sport])
  const daysWithEvents = useMemo(() => new Set(filtered.map(item => item.day)), [filtered])
  const favoriteIds = useMemo(() => new Set(prefs.favorites), [prefs.favorites])
  const visibleEvents = useMemo(() => {
    if (route.page === 'home') return searched ? filtered.slice(0, 40) : filtered.filter(item => item.day >= day).slice(0, 8)
    if (route.page === 'favorites') return filtered.filter(item => favoriteIds.has(item.event.id))
    if (route.page === 'calendar') {
      const [start, end] = periodBounds(day, view)
      return filtered.filter(item => start <= item.day && item.day < end)
    }
    return []
  }, [day, favoriteIds, filtered, route.page, searched, view])
  const currentEvent = route.id ? events?.find(event => event.id === route.id) : undefined
  const kickoff = currentEvent?.startsAt ? new Date(currentEvent.startsAt) : null
  const guides = (catalog?.guides ?? []).filter(item => online && !prefs.hidden.includes(item.id) && available(item, country, registry, instant))
  const replays = guides.filter(item => item.kind !== 'programme' && (mediaFilter === 'all' || item.kind === mediaFilter))
  const programmes = guides.filter(item => !item.kind || item.kind === 'programme')
  const hasAuvio = programmes.some(item => item.provider.toLowerCase().includes('auvio') && item.competition === 'F1')
  const chosenCountry = countryName(country, language)
  const settings = <K extends keyof Preferences>(key: K, value: Preferences[K]) => setPreferences(previous => ({ ...previous, [key]: value }))

  function close() {
    dialogSequence.current += 1
    chosenLink.current = null
    setDialog(null)
    setLinkState(null)
    setLinkBusy(false)
  }

  function go(page: Page) {
    window.location.hash = page === 'home' ? '#/' : '#/' + page
  }

  const toggleFavorite = useCallback((id: string) => {
    setPreferences(previous => ({
      ...previous,
      favorites: previous.favorites.includes(id) ? previous.favorites.filter(item => item !== id) : [...previous.favorites, id],
    }))
  }, [setPreferences])

  function toggleHidden(id: string) {
    setPreferences(previous => ({ ...previous, hidden: [...new Set([...previous.hidden, id])] }))
    setLastHidden(id)
    setStatus(t('hideLocal'))
  }

  function sourcesFor(event: Event) {
    return rank(event.sources.filter(source => online && !prefs.hidden.includes(source.id) && available(source, country, registry, instant)))
  }

  async function openInfo(item: Source | Guide) {
    const sequence = ++dialogSequence.current
    chosenLink.current = item
    setDialog(item)
    setLinkState(null)
    setLinkBusy(true)
    const result = await checkRegistry()
    if (sequence !== dialogSequence.current || chosenLink.current !== item) return
    setLinkBusy(false)
    if (result && available(item, currentCountry.current, result, Date.now())) {
      setLinkState({ id: item.id, revision: result.revision, expires: Date.now() + 30_000 })
    }
  }

  async function visitOfficialSite(item: Source | Guide) {
    const sequence = dialogSequence.current
    setLinkBusy(true)
    const result = await checkRegistry()
    if (sequence !== dialogSequence.current || chosenLink.current !== item) return
    setLinkBusy(false)
    if (!result || !navigator.onLine || !available(item, currentCountry.current, result, Date.now())) {
      setLinkState(null)
      return
    }
    window.location.assign(item.url)
  }

  function selectSport(value: Sport) {
    setSport(value)
    setCompetition('')
    if (route.page === 'event' || route.page === 'replays') go('calendar')
  }

  function changeCountry(value: Country) {
    currentCountry.current = value
    settings('country', value)
    close()
  }

  async function refreshNow() {
    setStatus('')
    try {
      setStatus(await refresh() ? t('refreshed') : t('refreshFailed'))
    } catch { setStatus(t('refreshFailed')) }
  }

  async function copyEvent() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setStatus(t('copied'))
    } catch {
      setStatus(t('copyFailed'))
    }
  }

  const clock = useMemo(() => new Intl.DateTimeFormat(locale(language), {
    hour: '2-digit', minute: '2-digit', timeZone: zone,
  }), [language, zone])
  const timeFormat = new Intl.DateTimeFormat(locale(language), { dateStyle: 'medium', timeStyle: 'short', timeZone: zone })
  const dayFormat = new Intl.DateTimeFormat(locale(language), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
  const compactDate = new Intl.DateTimeFormat(locale(language), { dateStyle: 'medium', timeZone: 'UTC' })

  function resetFilters() {
    setQuery('')
    setSport('all')
    setCompetition('')
  }

  function focusDay(key: string) {
    setSelection(key)
    setView('day')
  }

  function renderEvents(empty: string) {
    if (visibleEvents.length === 0) return <div className="empty surface"><CalendarDays size={26} /><p>{empty}</p>
      {!loading && (query || sport !== 'all' || competition) && <button className="plain-button" onClick={resetFilters}>{t('resetFilters')}</button>}
    </div>
    const buckets = new Map<string, Event[]>()
    for (const { event, day: key } of visibleEvents) {
      const bucket = buckets.get(key)
      if (bucket) bucket.push(event)
      else buckets.set(key, [event])
    }
    return <div className="event-groups" aria-busy={filtering}>{[...buckets].map(([key, group]) => <section key={key} className="event-day surface">
      <h3><span>{key === today ? t('today') + ' · ' : ''}{dayFormat.format(plainDate(key))}</span><small>{group.length} {t('monthsMatches')}{group.some(event => event.datePrecision === 'round') ? ' · ' + t('datesIndicative') : ''}</small></h3>
      {group.map(event => <EventRow key={event.id} event={event} clock={clock} t={t} starred={favoriteIds.has(event.id)}
        onStar={toggleFavorite} hasLink={sourcesFor(event).length > 0} scores={prefs.scores} />)}
    </section>)}</div>
  }

  const filters = <div className="filters">
    <div className="pills" aria-label={t('sports')}>
      {sportOptions.map(option => <button key={option} className="pill" aria-pressed={sport === option} onClick={() => selectSport(option)}>{t(option)}</button>)}
    </div>
    <label className="competition-filter"><span className="sr-only">{t('competition')}</span>
      <select value={competition} onChange={event => setCompetition(event.target.value)}><option value="">{t('allCompetitions')}</option>{competitions.map(name => <option key={name}>{name}</option>)}</select>
    </label>
  </div>

  const calendarProps = { day, today, language, t, eventDays: daysWithEvents }
  const datePanel = <MonthGrid {...calendarProps} onDay={route.page === 'calendar' ? focusDay : setSelection} />
  const matchCount = searched && !filtering ? <p className="search-status" role="status">
    {t('searchResultCount').replace('{count}', String(filtered.length))}
    {route.page === 'home' && filtered.length > visibleEvents.length ? ' · ' + t('firstSearchResults').replace('{count}', String(visibleEvents.length)) : ''}
  </p> : null
  const featuredGuide = programmes.find(item => item.competition === 'F1')
  const hasLinks = guides.length > 0
  const viewingLinks = officialLinks(country)
  const scheduleLinks = searched
    ? viewingLinks.filter(link => (sport === 'all' || link.sport === sport) &&
        (!competition || link.competition === competition) &&
        searched.split(/\s+/).every(word => normalize([link.competition, link.provider, t(link.label)].join(' ')).includes(word)))
    : sport === 'basketball' || basketballCompetitions.some(name => name === competition)
      ? officialLinks(country, { sport: 'basketball', competition })
      : []
  const scheduleLinksTitle = searched ? t('officialResources') : t('basketballResources')
  const detailLinks = currentEvent ? officialLinks(country, { competition: currentEvent.competition }) : []

  return <div className="shell">
    <a className="skip-link" href="#main-content" onClick={event => {
      event.preventDefault()
      mainContent.current?.focus()
    }}>{t('skipContent')}</a>
    <aside className="sidebar">
      <a className="brand" href="#/" aria-label="LiveSportOS"><span className="brand-icon"><Activity size={25} strokeWidth={2.5} /></span><span>LiveSport<span className="brand-os">OS</span></span></a>
      <nav className="side-nav" aria-label={t('navigation')}>
        {nav.map(({ page, title, icon: Icon }) => <a key={page} href={page === 'home' ? '#/' : '#/' + page} aria-label={t(title)} aria-current={route.page === page ? 'page' : undefined}>
          <Icon size={19} /> <span>{t(title)}</span>{page === 'favorites' && prefs.favorites.length > 0 && <small>{prefs.favorites.length}</small>}
        </a>)}
      </nav>
      <div className="side-sports">
        <p>{t('sports')}</p>
        <button aria-pressed={sport === 'football'} onClick={() => selectSport(sport === 'football' ? 'all' : 'football')}><span className="side-sport football"><Trophy size={15} /></span>{t('football')}</button>
        <button aria-pressed={sport === 'basketball'} onClick={() => selectSport(sport === 'basketball' ? 'all' : 'basketball')}><span className="side-sport basketball"><Activity size={15} /></span>{t('basketball')}</button>
        <button aria-pressed={sport === 'motorsport'} onClick={() => selectSport(sport === 'motorsport' ? 'all' : 'motorsport')}><span className="side-sport motorsport"><Flag size={15} /></span>{t('motorsport')}</button>
      </div>
      <div className="side-bottom"><button onClick={() => settings('tv', !prefs.tv)} aria-pressed={prefs.tv}><Tv size={18} /> {t('tv')}</button><button onClick={() => setDialog('settings')}><Settings2 size={18} /> {t('settings')}</button></div>
    </aside>
    <main className="main">
      <header className="topbar">
        <a className="mobile-brand brand" href="#/" aria-label="LiveSportOS"><span className="brand-icon"><Activity size={22} strokeWidth={2.5} /></span></a>
        <div className="searchbox"><Search size={19} />
          <input ref={searchInput} type="search" value={query} aria-label={t('search')} placeholder={t('searchPlaceholder')}
            onChange={event => {
              setQuery(event.target.value)
              if (event.target.value.trim() && route.page !== 'home') go('home')
            }}
            onKeyDown={event => {
              if (event.key === 'Escape' && query) { event.preventDefault(); setQuery('') }
            }} />
          {query && <button type="button" className="search-clear" aria-label={t('clearSearch')} onClick={() => {
            setQuery('')
            searchInput.current?.focus()
          }}><X size={16} aria-hidden="true" /></button>}
        </div>
        <button className="country-button" onClick={() => setDialog('country')} title={t('chooseCountry')}><Globe2 size={17} /><span>{chosenCountry}</span><ChevronDown size={14} /></button>
        <button className="icon-button header-settings" aria-label={t('settings')} onClick={() => setDialog('settings')}><Settings2 size={17} /></button>
        <button className="icon-button header-refresh" title={t('refresh')} aria-label={t('refresh')} aria-busy={loading} onClick={() => void refreshNow()}><RefreshCw size={17} className={loading ? 'rotate' : ''} /></button>
      </header>
      <div id="main-content" ref={mainContent} tabIndex={-1} className="content">
        {prefs.tv && <p className="mode-notice"><Monitor size={15} />{t('tvHint')}</p>}
        {!online && <p className="mode-notice"><WifiOff size={16} />{t('localData')} · {t('offlineSecurity')}</p>}
        {online && usingCachedCatalog && <p className="mode-notice"><RefreshCw size={16} />{t('cachedData')}</p>}
        {status && <div className="toast" role="status">{status}
          {lastHidden && status === t('hideLocal') && <button className="plain-button" onClick={() => {
            setPreferences(prev => ({ ...prev, hidden: prev.hidden.filter(id => id !== lastHidden) }))
            setLastHidden(null)
            setStatus('')
          }}>{t('undo')}</button>}
          <button className="icon-button compact" aria-label={t('close')} onClick={() => setStatus('')}><X size={15} /></button></div>}
        {route.page === 'home' && <>
          <header className="page-heading"><h1>{t('title')}</h1><p>{t('intro')}</p></header>
          {featuredGuide && hasAuvio && !query.trim() && <section className="hero">
            <div className="hero-body">
              <h2>{t('spotlightTitle')}</h2><p>{t('spotlightDesc')}</p>
              <button className="primary-button" onClick={() => void openInfo(featuredGuide)}>{t('spotlightAction')} <ArrowUpRight size={17} /></button>
            </div>
          </section>}
          <div className="dashboard-grid">
            <section className="schedule">
              <div className="section-heading"><div><h2>{t('scheduleHeading')}</h2><p>{t('scheduleDescription')}</p></div><a className="plain-button view-all" href="#/calendar">{t('browseCalendar')} <ArrowRight size={16} /></a></div>
              {filters}
              {matchCount}
              <OfficialDirectory links={scheduleLinks} t={t} title={scheduleLinksTitle} />
              {renderEvents(loading && !catalog ? t('loading') : !catalog ? t('error') : searched ? t('emptySearch') : t('emptyEvents'))}
            </section>
            <aside className="right-rail">
              {datePanel}
              <section className="country-card surface">
                <div className="country-card-title"><span className="sport-icon"><Globe2 size={18} /></span><h2>{t('access')}</h2></div>
                <p>{t('countryHelp')}</p><button className="current-country" onClick={() => setDialog('country')}><span className="country-code">{country}</span><span>{chosenCountry}</span><ChevronRight size={17} /></button>
                <button className="plain-button" onClick={() => setDialog('viewing')}>{t('heroAlt')} <ArrowUpRight size={15} /></button>
              </section>
            </aside>
          </div>
        </>}
        {route.page === 'calendar' && <>
          <header className="page-heading"><h1>{t('calendar')}</h1><p>{t('calendarPage')}</p></header>
          <div className={`dashboard-grid calendar-layout calendar-${view}`}>
            <section className="schedule">
              <div className="period-toolbar surface">
                <div className="period-date"><button className="icon-button" aria-label={t('previous')} onClick={() => setSelection(shiftPeriod(day, view, -1))}><ChevronLeft size={19} /></button>
                  <span>{view === 'week' ? compactDate.formatRange(plainDate(monday(day)), plainDate(shiftDay(monday(day), 6))) :
                    view === 'month' ? new Intl.DateTimeFormat(locale(language), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(plainDate(day)) : compactDate.format(plainDate(day))}</span>
                  <button className="icon-button" aria-label={t('next')} onClick={() => setSelection(shiftPeriod(day, view, 1))}><ChevronRight size={19} /></button>
                </div>
                <div className="period-controls">
                  <div className="pills" role="group" aria-label={t('calendarViews')}>{views.map(item => <button key={item} className="pill" aria-pressed={view === item} onClick={() => setView(item)}>{t(item)}</button>)}</div>
                  <button type="button" className="plain-button period-today" onClick={() => { setSelection(''); setView('day') }}>{t('today')}</button>
                </div>
                {view !== 'month' && <WeekStrip {...calendarProps} onDay={focusDay} />}
              </div>
              {view === 'month' && <div className="calendar-month-inline">{datePanel}</div>}
              {filters}
              <OfficialDirectory links={scheduleLinks} t={t} title={scheduleLinksTitle} />
              {renderEvents(loading && !catalog ? t('loading') : !catalog ? t('error') : searched ? t('emptySearch') : t('emptyEvents'))}
            </section>
            <aside className="right-rail">{datePanel}</aside>
          </div>
        </>}
        {route.page === 'replays' && <>
          <header className="page-heading"><h1>{t('replays')}</h1><p>{t('replayPage')}</p></header>
          <div className="pills page-pills">{(['all', 'replay', 'highlights'] as const).map(item => <button key={item} className="pill" aria-pressed={mediaFilter === item} onClick={() => setMediaFilter(item)}>{t(item === 'all' ? 'allFormats' : item)}</button>)}</div>
          {replays.length > 0 ? <div className="media-grid">{replays.map(item => <MediaCard item={item} key={item.id} language={language} t={t} onOpen={() => void openInfo(item)} onHide={() => toggleHidden(item.id)} />)}</div>
            : <div className="empty surface"><Play size={25} /><p>{t('emptyReplays')}</p></div>}
        </>}
        {route.page === 'favorites' && <>
          <header className="page-heading"><h1>{t('favorites')}</h1><p>{t('favPage')}</p></header>
          {renderEvents(searched ? t('emptySearch') : t('emptyFavorite'))}
        </>}
        {route.page === 'event' && <section className="event-detail">
          <a className="plain-button detail-back" href="#/calendar"><ArrowLeft size={16} /> {t('calendar')}</a>
          {currentEvent ? <>
            <header className="page-heading"><span className="detail-competition">{currentEvent.competition}</span><h1>{currentEvent.title}</h1>
              <p>{kickoff ? t(currentEvent.status) : t(currentEvent.datePrecision === 'round' ? 'roundDate' : 'timeTbd')} · {kickoff
                ? timeFormat.format(kickoff)
                : currentEvent.date && (currentEvent.endDate
                  ? compactDate.formatRange(plainDate(currentEvent.date), plainDate(currentEvent.endDate))
                  : dayFormat.format(plainDate(currentEvent.date)))}</p></header>
            <div className="event-actions"><button className="secondary-button" onClick={() => toggleFavorite(currentEvent.id)}><Star size={17} />
              {t(prefs.favorites.includes(currentEvent.id) ? 'removeFavorite' : 'toggleFavorite')}</button><button className="secondary-button" onClick={() => void copyEvent()}>{t('share')}</button></div>
            <div className="detail-grid">
              <section className="surface detail-card"><h2><Clock3 size={20} /> {t(kickoff ? 'localTime' : 'calendarDate')}</h2>
                {kickoff ? <><p>{timeFormat.format(kickoff)} · {zone}</p>
                  {currentEvent.venueZone ? <>
                    <p>{t('venueTime')} · {new Intl.DateTimeFormat(locale(language), { dateStyle: 'medium', timeStyle: 'short', timeZone: currentEvent.venueZone }).format(kickoff)} · {currentEvent.venueZone}</p>
                    <p>{t('zoneDifference')} · {formatDifference(offsetAt(kickoff, zone) - offsetAt(kickoff, currentEvent.venueZone))}</p>
                  </> : <p>{t('venueTime')} · {t('unknownVenue')}</p>}
                </> : <p>{currentEvent.datePrecision === 'round' && currentEvent.round
                  ? `${t('matchDay')} ${currentEvent.round} · ${t('roundDate')}`
                  : t('timeTbd')}</p>}
                <p>{t('calendarSource')} · {currentEvent.provenance === 'openfootball' ? 'OpenFootball' : currentEvent.provenance === 'wikidata' ? 'Wikidata' : currentEvent.provenance === 'f1db' ? 'F1DB' : 'OpenLigaDB'}</p>
                {prefs.scores && currentEvent.score && currentEvent.status === 'finished' && <p>{currentEvent.score.home} – {currentEvent.score.away}</p>}
              </section>
              <section className="surface detail-card"><h2><Play size={20} /> {t('sourceTitle')}</h2>
                <p>{chosenCountry}</p>{sourcesFor(currentEvent).length > 0 ? sourcesFor(currentEvent).map(source =>
                  <div className="detail-source" key={source.id}><button className="secondary-button" onClick={() => void openInfo(source)}>{source.provider} · {t(source.kind)} <ArrowUpRight size={16} /></button>
                    <button className="icon-button compact" aria-label={t('hideLocal')} onClick={() => toggleHidden(source.id)}><X size={15} /></button></div>) : <p>{t('noStreams')}</p>}
              </section>
            </div>
            <OfficialDirectory links={detailLinks} t={t} title={t('officialResources')} />
          </> : <div className="empty surface"><CircleHelp size={25} /><p>{loading ? t('loading') : t('emptyEvents')}</p></div>}
        </section>}
        <footer className="footer">
          <div>{online ? <Wifi size={14} /> : <WifiOff size={14} />}<span>{catalog ? `${t('published')} ${timeFormat.format(new Date(catalog.publishedAt))}` : t('loading')}</span>
            {catalog && <span className="estimated">{t('nextCheck')} · {timeFormat.format(new Date(catalog.nextCheckAt))}</span>}</div>
          <div><a href="./data/ATTRIBUTION.txt">{t('dataSource')}</a>
            <a href="./data/openligadb.json" download>{t('downloadOpenData')}</a></div>
        </footer>
      </div>
    </main>
    <nav className="mobile-nav" aria-label={t('navigation')}>{nav.map(({ page, title, icon: Icon }) => <a key={page} href={page === 'home' ? '#/' : '#/' + page} aria-label={t(title)} aria-current={route.page === page ? 'page' : undefined}><Icon size={18} />{t(title)}</a>)}<button aria-label={t('settings')} onClick={() => setDialog('settings')}><Settings2 size={18} />{t('settings')}</button></nav>
    {dialog === 'country' && <Modal title={t('chooseCountry')} close={close} t={t}>
      <p className="dialog-description">{t('noRights')}</p>
      <div className="country-list">{countries.map(code => <button key={code} className="country-option" aria-pressed={code === country} onClick={() => changeCountry(code)}>
        <span className="country-code">{code}</span>{countryName(code, language)}{code === country && <small>{t('accessLabel')}</small>}</button>)}</div>
    </Modal>}
    {dialog === 'viewing' && <Modal title={t('access')} close={close} t={t}>
      <p className="dialog-description">{chosenCountry} · {t('noRights')}</p>
      {hasLinks ? <div className="viewing-list">{guides.map(item => <button key={item.id} onClick={() => void openInfo(item)}><span className="sport-icon"><Play size={17} /></span><span><strong>{localGuideTitle(item, language)}</strong><small>{t(item.kind ?? 'programme')} · {accessLabel(item, t)}</small></span><ArrowUpRight size={17} /></button>)}</div> :
        <p className="dialog-description">{t('noBroadcasts')}</p>}
      <OfficialDirectory links={viewingLinks} t={t} title={t('officialResources')} />
    </Modal>}
    {dialog === 'settings' && <Modal title={t('settings')} close={close} t={t}>
      <div className="settings-grid">
        <label>{t('language')}<select value={language} onChange={event => settings('language', event.target.value as Language)}><option value="fr">Français</option><option value="en">English</option></select></label>
        <label>{t('theme')}<select value={prefs.theme} onChange={event => settings('theme', event.target.value as Preferences['theme'])}>{(['dark', 'light', 'auto'] as const).map(value => <option value={value} key={value}>{t(value)}</option>)}</select></label>
        <label>{t('timezone')}<select value={prefs.zone} onChange={event => { if (event.target.value === '' || validZone(event.target.value)) settings('zone', event.target.value) }}>
          <option value="">{t('timezoneAuto')}</option>{[...new Set(['Europe/Brussels', 'Europe/Paris', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo', 'UTC', prefs.zone])].filter(Boolean).map(value => <option value={value} key={value}>{value}</option>)}</select></label>
        <label>{t('country')}<select value={country} onChange={event => settings('country', event.target.value as Country)}>{countries.map(code => <option key={code} value={code}>{countryName(code, language)}</option>)}</select></label>
      </div>
      <label className="toggle"><input type="checkbox" checked={prefs.tv} onChange={event => settings('tv', event.target.checked)} />{t('tv')}</label>
      <label className="toggle"><input type="checkbox" checked={prefs.scores} onChange={event => settings('scores', event.target.checked)} />{t('displayScores')}</label>
      <label className="toggle"><input type="checkbox" checked={prefs.night} onChange={event => settings('night', event.target.checked)} />{t('groupNight')}</label>
      <section className="privacy-section">
        <h3>{t('privacy')}</h3>
        <p>{t('privacyText')}</p>
        <label className="toggle"><input type="checkbox" checked={prefs.remember} onChange={event => settings('remember', event.target.checked)} />{t('remember')}</label>
        <button className="secondary-button" onClick={() => { void clear().then(() => setStatus(t('clearDone'))).catch(() => setStatus(t('clearFailed'))); close() }}>{t('clear')}</button>
        <p>{t('privacyHostText')} <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">{t('privacyHostLink')}</a></p>
        <p><a href="https://github.com/mativ117/LiveSportOs/issues" target="_blank" rel="noopener noreferrer">{t('privacyProjectLink')}</a>. {t('privacyProjectText')}</p>
      </section>
    </Modal>}
    {dialog !== null && typeof dialog === 'object' && <Modal title={t('externalHeading')} close={close} t={t}>
      <p className="dialog-description">{t('externalBody')}</p>
      <div className="external-details"><strong>{'title' in dialog ? localGuideTitle(dialog, language) : dialog.provider}</strong><span>{dialog.provider} · {t(dialog.kind ?? 'programme')} · {chosenCountry}</span>
        <span>{accessLabel(dialog, t)}{dialog.access === 'free-account' ? ' · ' + t('noCard') : ''}</span>
        <small>{t('verified')} {timeFormat.format(new Date(dialog.verifiedAt))}</small>
        {'description' in dialog && dialog.description && language === 'fr' && <small>{dialog.description}</small>}
        {dialog.kind === 'replay' && language === 'en' && <small>Replay listed by the broadcaster. Playback requires an account and has not been verified.</small>}</div>
      {linkBusy ? <p className="dialog-description" role="status">{t('linkChecking')}</p> : (linkState?.id === dialog.id &&
        linkState.expires > instant && registry?.revision === linkState.revision && online && available(dialog, country, registry, instant)) ?
        <button className="primary-button external-cta" onClick={() => void visitOfficialSite(dialog)}>
          {t('watch')} {new URL(dialog.url).hostname} <ArrowUpRight size={17} />
        </button> :
        <p role="status" className="dialog-description">{t('blocked')}</p>}
    </Modal>}
  </div>
}
