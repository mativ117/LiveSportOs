import type { Country, Label } from './i18n'

type Sport = 'basketball' | 'football' | 'motorsport'

export interface OfficialLink {
  id: string
  sport: Sport
  competition: string
  provider: string
  label: Label
  detail: Label
  url: string
  countries?: readonly Country[]
}

export const basketballCompetitions = ['NBA', 'EuroLeague'] as const

const links: readonly OfficialLink[] = [
  { id: 'nba-calendar', sport: 'basketball', competition: 'NBA', provider: 'NBA', label: 'officialCalendar',
    detail: 'nbaCalendarNote', url: 'https://www.nba.com/schedule' },
  { id: 'nba-pass', sport: 'basketball', competition: 'NBA', provider: 'NBA League Pass', label: 'paidOffer',
    detail: 'leaguePassNote', url: 'https://www.nba.com/league-pass-purchase' },
  { id: 'euroleague-calendar', sport: 'basketball', competition: 'EuroLeague', provider: 'Euroleague Basketball',
    label: 'officialCalendar', detail: 'euroLeagueCalendarNote',
    url: 'https://www.euroleaguebasketball.net/euroleague/game-center/' },
  { id: 'euroleague-tv', sport: 'basketball', competition: 'EuroLeague', provider: 'EuroLeague TV', label: 'paidOffer',
    detail: 'euroLeagueTvNote', url: 'https://www.euroleague.tv/packages' },
  { id: 'dazn-be-nba', sport: 'basketball', competition: 'NBA', provider: 'DAZN Belgique', label: 'paidOffer',
    detail: 'daznNbaNote', url: 'https://www.dazn.com/fr-BE/welcome', countries: ['BE'] },
  { id: 'magenta-de-euroleague', sport: 'basketball', competition: 'EuroLeague', provider: 'MagentaSport',
    label: 'paidOffer', detail: 'magentaNote', url: 'https://www.magentasport.de/basketball/euroleague', countries: ['DE'] },
  { id: 'paris-fr-calendar', sport: 'basketball', competition: 'EuroLeague', provider: 'Paris Basketball',
    label: 'officialCalendar', detail: 'parisCalendarNote', url: 'https://parisbasketball.com/calendrier-equipe-premiere/', countries: ['FR'] },
  { id: 'rtl-uefa-be', sport: 'football', competition: 'Champions League', provider: 'RTL play', label: 'programmeInfo',
    detail: 'rtlUclNote', url: 'https://www.rtlplay.be/rtlplay/champions-league~9781f5fb-7288-401e-9af6-2d229dc9383c',
    countries: ['BE'] },
  { id: 'bein-fr-nba', sport: 'basketball', competition: 'NBA', provider: 'beIN SPORTS France', label: 'newsInfo',
    detail: 'basketballNewsNote', url: 'https://www.beinsports.com/fr-fr/basketball/nba', countries: ['FR'] },
  { id: 'canal-fr-f1', sport: 'motorsport', competition: 'F1', provider: 'CANAL+', label: 'paidOffer',
    detail: 'canalF1Note', url: 'https://www.canalplus.com/sport/formule-1/', countries: ['FR'] },
  { id: 'canal-fr-wrc', sport: 'motorsport', competition: 'WRC', provider: 'CANAL+', label: 'paidOffer',
    detail: 'canalWrcNote', url: 'https://www.canalplus.com/sport/rallye', countries: ['FR'] },
  { id: 'channel4-gb-f1', sport: 'motorsport', competition: 'F1', provider: 'Channel 4', label: 'programmeInfo',
    detail: 'channel4F1Note', url: 'https://www.channel4.com/programmes/formula-1', countries: ['GB'] },
  { id: 'auvio-portability', sport: 'motorsport', competition: 'F1 / WRC', provider: 'RTBF Auvio', label: 'travelHelp',
    detail: 'auvioTravelNote', url: 'https://support.rtbf.be/hc/fr-fr/articles/15808652188817',
    countries: ['FR', 'DE', 'NL', 'ES', 'IT', 'AT', 'LU'] },
]

export function officialLinks(country: Country, options: { sport?: Sport; competition?: string } = {}) {
  return links.filter(link => (!link.countries || link.countries.includes(country)) &&
    (!options.sport || link.sport === options.sport) &&
    (!options.competition || link.competition === options.competition))
}
