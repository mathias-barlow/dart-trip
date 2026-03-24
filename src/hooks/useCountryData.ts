import { useState, useEffect } from 'react'
import type { CountryApiResponse } from '../types/countryApi'

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error'

const FIELDS = 'name,translations,capital,region,subregion,population,currencies,languages,timezones,area,flags,car'

export function useCountryData(numericId: string | number | null) {
  const [data, setData] = useState<CountryApiResponse | null>(null)
  const [status, setStatus] = useState<FetchStatus>('idle')

  useEffect(() => {
    if (numericId === null) {
      setData(null)
      setStatus('idle')
      return
    }

    const code = String(numericId).padStart(3, '0')
    setStatus('loading')
    setData(null)

    const controller = new AbortController()

    fetch(`https://restcountries.com/v3.1/alpha/${code}?fields=${FIELDS}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<CountryApiResponse>
      })
      .then((json) => {
        setData(json)
        setStatus('success')
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') {
          setStatus('error')
        }
      })

    return () => controller.abort()
  }, [numericId])

  return { data, status }
}
