import { createHash } from 'node:crypto'

export const footballRevision = 'e6744429ee395bc86f247348c6184bb08d4eb361'
export const footballSources = [
  { code: 'es.1', name: 'Liga', label: 'Spain Primera División 2026/27', count: 380, rounds: 38, digest: '4b1a9906e3f2b279a1f25497a38f2f58e21ec19ea726b882fa646da7c07bc0e0' },
  { code: 'it.1', name: 'Serie A', label: 'Italian Serie A 2026/27', count: 380, rounds: 38, digest: '721a6c220fecb8208287e41401fa2fce652cd23765ce58a39bf98cdaa3d528ad' },
  { code: 'fr.1', name: 'Ligue 1', label: 'French Ligue 1 2026/27', count: 306, rounds: 34, digest: 'f875275f835e378fc8c4e7d48c7a2f327e7d426237bd057fe652fd47f30b5a4f' },
]

export function parseOpenFootball(bytes, source) {
  if (!footballSources.includes(source) || createHash('sha256').update(bytes).digest('hex') !== source.digest) {
    throw new Error('OpenFootball : empreinte de la version examinée différente')
  }
  const { name, matches } = JSON.parse(bytes.toString('utf8'))
  if (name !== source.label || !Array.isArray(matches) || matches.length !== source.count) {
    throw new Error(`OpenFootball : saison incomplète pour ${source.name}`)
  }
  return matches.map(match => {
    const round = Number(/^Matchday (\d+)$/.exec(match.round)?.[1])
    if (!Number.isInteger(round) || round < 1 || round > source.rounds ||
      typeof match.team1 !== 'string' || typeof match.team2 !== 'string' || match.team1 === match.team2 ||
      typeof match.date !== 'string' || match.date < '2026-08-01' || match.date >= '2027-07-01') {
      throw new Error(`OpenFootball : rencontre invalide dans ${source.name}`)
    }
    const home = match.team1.trim()
    const away = match.team2.trim()
    const identity = createHash('sha256').update(JSON.stringify([home, away])).digest('hex').slice(0, 20)
    const result = match.score?.ft
    const score = Array.isArray(result) && result.length === 2 && result.every(points =>
      Number.isSafeInteger(points) && points >= 0 && points <= 100) ? { home: result[0], away: result[1] } : undefined
    return {
      id: `openfootball:${source.code}:2026-27:${identity}`,
      competition: source.name, sport: 'football', provenance: 'openfootball',
      title: `${home} – ${away}`, home, away,
      startsAt: null, date: match.date, datePrecision: /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(match.time) ? 'day' : 'round', round,
      ...(score ? { score } : {}),
      status: score ? 'finished' : 'unknown',
      sources: [],
    }
  })
}
