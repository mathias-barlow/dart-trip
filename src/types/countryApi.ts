export interface CountryApiResponse {
  name: {
    common: string
    official: string
  }
  translations: {
    fra?: { official: string; common: string }
  }
  capital?: string[]
  region: string
  subregion?: string
  population: number
  currencies?: Record<string, { name: string; symbol: string }>
  languages?: Record<string, string>
  timezones: string[]
  area: number
  flags: {
    png: string
    svg: string
    alt?: string
  }
  car: {
    side: string
  }
}
