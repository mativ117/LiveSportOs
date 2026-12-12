export type CalendarView = 'day' | 'week' | 'month'

const dateFormatters = new Map<string, Intl.DateTimeFormat>()
const hourFormatters = new Map<string, Intl.DateTimeFormat>()

export function dateKey(instant: Date, zone: string) {
  let formatter = dateFormatters.get(zone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('sv-SE', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    })
    dateFormatters.set(zone, formatter)
  }
  return formatter.format(instant)
}

export function eventDay(instant: Date, zone: string, night: boolean) {
  const localDay = dateKey(instant, zone)
  if (!night) return localDay
  let formatter = hourFormatters.get(zone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' })
    hourFormatters.set(zone, formatter)
  }
  return Number(formatter.format(instant)) < 6 ? shiftDay(localDay, -1) : localDay
}

export function scheduledDay(event: { startsAt: string | null; date?: string }, zone: string, night: boolean) {
  return event.startsAt === null ? event.date ?? '' : eventDay(new Date(event.startsAt), zone, night)
}

export function plainDate(key: string) {
  return new Date(key + 'T12:00:00Z')
}

export function shiftDay(key: string, days: number) {
  const date = plainDate(key)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function shiftPeriod(key: string, view: CalendarView, direction: number) {
  if (view === 'day' || view === 'week') return shiftDay(key, direction * (view === 'day' ? 1 : 7))
  const date = plainDate(key)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + direction)
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(day, last))
  return date.toISOString().slice(0, 10)
}

export function monday(key: string) {
  return shiftDay(key, -((plainDate(key).getUTCDay() + 6) % 7))
}

export function periodBounds(day: string, view: CalendarView): [string, string] {
  if (view === 'day') return [day, shiftDay(day, 1)]
  if (view === 'month') {
    const first = day.slice(0, 7) + '-01'
    return [first, shiftPeriod(first, 'month', 1)]
  }
  const first = monday(day)
  return [first, shiftDay(first, 7)]
}

export function periodContains(key: string, day: string, view: CalendarView) {
  const [start, end] = periodBounds(day, view)
  return start <= key && key < end
}

export function offsetAt(instant: Date, zone: string) {
  const part = new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'longOffset' })
    .formatToParts(instant).find(({ type }) => type === 'timeZoneName')?.value
  const match = part?.match(/^GMT([+-])(\d{2}):(\d{2})(?::(\d{2}))?$/)
  if (!match) return 0
  return (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]) + Number(match[4] ?? 0) / 60)
}

export function formatDifference(minutes: number) {
  const hours = Math.floor(Math.abs(minutes) / 60)
  const remainder = Math.round(Math.abs(minutes) % 60)
  return `${minutes < 0 ? '−' : '+'}${hours} h${remainder ? ` ${String(remainder).padStart(2, '0')}` : ''}`
}

export function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase().trim()
}
