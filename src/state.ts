import { useCallback, useEffect, useRef, useState } from 'react'
import { localJson, parseCatalog, parseRevocations, validZone, type Catalog, type Revocations } from './catalog'
import { countries, type Country, type Language } from './i18n'

type Theme = 'dark' | 'light' | 'auto'
export interface Preferences {
  country: Country
  language: Language
  zone: string
  theme: Theme
  remember: boolean
  scores: boolean
  night: boolean
  tv: boolean
  favorites: string[]
  hidden: string[]
}

const settingsKey = 'livesportos.preferences.v1'
const cachePrefix = () => 'livesportos:' + encodeURIComponent(new URL('./', document.baseURI).pathname) + ':'

async function saveOffline(catalog: Catalog) {
  if (!('caches' in window) || !navigator.onLine || !import.meta.env.PROD) return
  const cache = await caches.open(cachePrefix() + 'catalog-v1')
  const url = new URL('data/catalog.json', document.baseURI)
  const previous = await cache.match(url)
  if (previous) {
    try {
      const current = parseCatalog(await previous.json())
      if (Date.parse(current.publishedAt) > Date.parse(catalog.publishedAt)) return
    } catch { /* Replace an invalid snapshot with the validated catalogue. */ }
  }
  await cache.put(url, new Response(JSON.stringify(catalog), { headers: { 'Content-Type': 'application/json' } }))
}
export const defaultPreferences: Preferences = {
  country: 'BE', language: 'fr', zone: '', theme: 'dark', remember: false, scores: false, night: false, tv: false,
  favorites: [], hidden: [],
}

function preferenceIds(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && id.length < 150))].slice(0, 1500) : []
}

function readPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(settingsKey)
    if (!raw) return defaultPreferences
    const saved: Partial<Preferences> = JSON.parse(raw)
    if (saved.remember !== true) return defaultPreferences
    return {
      country: countries.includes(saved.country as Country) ? saved.country as Country : 'BE',
      language: saved.language === 'en' ? 'en' : 'fr',
      zone: typeof saved.zone === 'string' && validZone(saved.zone) ? saved.zone : '',
      theme: saved.theme === 'light' || saved.theme === 'auto' ? saved.theme : 'dark',
      remember: true,
      scores: saved.scores === true,
      night: saved.night === true,
      tv: saved.tv === true,
      favorites: preferenceIds(saved.favorites),
      hidden: preferenceIds(saved.hidden),
    }
  } catch {
    return defaultPreferences
  }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(readPreferences)

  useEffect(() => {
    try {
      if (preferences.remember) localStorage.setItem(settingsKey, JSON.stringify(preferences))
      else localStorage.removeItem(settingsKey)
    } catch { /* The storage may be disabled by the browser. */ }
    document.documentElement.lang = preferences.language
    document.documentElement.dataset.theme = preferences.theme
    document.documentElement.dataset.tv = String(preferences.tv)
  }, [preferences])

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === settingsKey) {
        setPreferences(previous => {
          const next = readPreferences()
          return JSON.stringify(previous) === JSON.stringify(next) ? previous : next
        })
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const clear = async () => {
    setPreferences(defaultPreferences)
    localStorage.removeItem(settingsKey)
    if ('serviceWorker' in navigator) {
      const currentScope = new URL('./', document.baseURI).href
      const worker = await navigator.serviceWorker.getRegistration(currentScope)
      if (worker?.scope === currentScope) await worker.unregister()
    }
    if ('caches' in window) {
      const owned = (await caches.keys()).filter(key => key.startsWith(cachePrefix()))
      await Promise.all(owned.map(key => caches.delete(key)))
    }
  }

  return { preferences, setPreferences, clear }
}

let catalogRequest: Promise<{ catalog: Catalog; cached: boolean }> | null = null
let revocationRequest: Promise<Revocations> | null = null

function fetchCatalog() {
  catalogRequest ??= localJson('data/catalog.json', 4_000_000)
    .then(({ data, cached }) => ({ catalog: parseCatalog(data), cached }))
    .catch(async error => {
      if (!('caches' in window)) throw error
      const cache = await caches.open(cachePrefix() + 'catalog-v1')
      const cached = await cache.match(new URL('data/catalog.json', document.baseURI))
      if (!cached) throw error
      return { catalog: parseCatalog(await cached.json()), cached: true }
    }).finally(() => { catalogRequest = null })
  return catalogRequest
}

function fetchRevocations() {
  revocationRequest ??= localJson('revocations.json', 240_000).then(({ data, cached }) => {
    if (cached) throw new Error('Revocation delivered from cache')
    return parseRevocations(data)
  }).finally(() => { revocationRequest = null })
  return revocationRequest
}

export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [registry, setRegistry] = useState<Revocations | null>(null)
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(navigator.onLine)
  const [usingCachedCatalog, setUsingCachedCatalog] = useState(false)
  const currentCatalog = useRef<Catalog | null>(null)
  const latestRegistry = useRef<Revocations | null>(null)

  const checkRegistry = useCallback(async () => {
    try {
      if (!navigator.onLine) throw new Error('Offline')
      const next = await fetchRevocations()
      const seen = latestRegistry.current
      if (seen && (next.revision < seen.revision || Date.parse(next.generatedAt) < Date.parse(seen.generatedAt) ||
        seen.revoked.some(id => !next.revoked.includes(id)) ||
        (next.revision === seen.revision && JSON.stringify(next) !== JSON.stringify(seen)))) {
        throw new Error('Revocation rollback')
      }
      latestRegistry.current = next
      setRegistry(next)
      return next
    } catch {
      setRegistry(null)
      return null
    }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    const result = await Promise.allSettled([fetchCatalog(), checkRegistry()])
    setLoading(false)
    if (result[0].status !== 'fulfilled') {
      setUsingCachedCatalog(Boolean(currentCatalog.current))
      return false
    }
    const { catalog: next, cached } = result[0].value
    if (currentCatalog.current && Date.parse(next.publishedAt) < Date.parse(currentCatalog.current.publishedAt)) {
      setUsingCachedCatalog(true)
      return false
    }
    currentCatalog.current = next
    setCatalog(next)
    if (!cached) void saveOffline(next).catch(() => undefined)
    setUsingCachedCatalog(cached || !navigator.onLine)
    return !cached
  }, [checkRegistry])

  useEffect(() => {
    void refresh()
    const network = () => {
      setOnline(navigator.onLine)
      if (navigator.onLine) void refresh()
      else setRegistry(null)
    }
    const foreground = () => {
      if (document.visibilityState === 'visible') void checkRegistry()
    }
    const timer = window.setInterval(foreground, 60_000)
    window.addEventListener('online', network)
    window.addEventListener('offline', network)
    document.addEventListener('visibilitychange', foreground)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('online', network)
      window.removeEventListener('offline', network)
      document.removeEventListener('visibilitychange', foreground)
    }
  }, [checkRegistry, refresh])

  return { catalog, registry, checkRegistry, refresh, online, loading, usingCachedCatalog }
}
