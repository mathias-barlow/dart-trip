import { useCountryData } from '../hooks/useCountryData'
import type { CountryApiResponse } from '../types/countryApi'
import SlackMessage from './SlackMessage'
import './CountryPanel.css'

interface CountryPanelProps {
  countryId: string | number
  isOpen: boolean
  onClose: () => void
}

interface InfoItem {
  icon: string
  label: string
  value: string
}

function buildInfoItems(d: CountryApiResponse): InfoItem[] {
  const currency = d.currencies
    ? Object.values(d.currencies).map((c) => `${c.name} (${c.symbol})`).join(', ')
    : '–'
  const languages = d.languages ? Object.values(d.languages).join(', ') : '–'
  const timezones =
    d.timezones.length > 4
      ? `${d.timezones[0]} … (${d.timezones.length} fuseaux)`
      : d.timezones.join(', ')
  return [
    { icon: '🏛️', label: 'Capitale', value: d.capital?.[0] ?? '–' },
    { icon: '🌍', label: 'Région', value: d.subregion ? `${d.region} — ${d.subregion}` : d.region },
    { icon: '👥', label: 'Population', value: d.population.toLocaleString('fr-FR') + ' hab.' },
    { icon: '💰', label: 'Monnaie', value: currency },
    { icon: '🗣️', label: 'Langue(s)', value: languages },
    { icon: '🕐', label: 'Fuseau(x)', value: timezones },
    { icon: '📏', label: 'Superficie', value: d.area.toLocaleString('fr-FR') + ' km²' },
    { icon: '🚗', label: 'Conduite', value: d.car.side === 'left' ? '← Gauche' : '→ Droite' },
  ]
}

function PanelSkeleton() {
  return (
    <div className="panel-skeleton">
      <div className="skeleton skeleton--flag" />
      <div className="panel-skeleton__header">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--subtitle" />
      </div>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="panel-skeleton__row">
          <div className="skeleton skeleton--icon" />
          <div className="skeleton skeleton--text" />
        </div>
      ))}
    </div>
  )
}

function PanelContent({ data }: { data: CountryApiResponse }) {
  const frenchName = data.translations?.fra?.common ?? data.name.common

  const items = buildInfoItems(data)

  return (
    <>
      <div className="panel-flag-wrap" style={{ animationDelay: '0s' }}>
        <img
          src={data.flags.svg || data.flags.png}
          alt={data.flags.alt ?? `Drapeau de ${frenchName}`}
          className="panel-flag"
        />
      </div>

      <div className="panel-names" style={{ animationDelay: '0.07s' }}>
        <h2 className="panel-name-primary">{frenchName}</h2>
        {data.name.official !== data.name.common && (
          <p className="panel-name-official">{data.name.official}</p>
        )}
      </div>

      <ul className="panel-items">
        {items.map((item, i) => (
          <li
            key={item.label}
            className="panel-item"
            style={{ animationDelay: `${0.12 + i * 0.055}s` }}
          >
            <span className="panel-item__icon" aria-hidden="true">{item.icon}</span>
            <div className="panel-item__body">
              <span className="panel-item__label">{item.label}</span>
              <span className="panel-item__value">{item.value}</span>
            </div>
          </li>
        ))}
      </ul>

      <SlackMessage countryName={frenchName} />
    </>
  )
}

function CountryPanel({ countryId, isOpen, onClose }: CountryPanelProps) {
  const { data, status } = useCountryData(countryId)

  return (
    <aside className={`country-panel${isOpen ? ' country-panel--open' : ''}`}>
      {/* Sticky header bar with close button */}
      <div className="panel-header">
        <button className="panel-close" onClick={onClose} aria-label="Fermer">✕</button>
      </div>

      {/* Scrollable body */}
      <div className="panel-body">
        {(status === 'idle' || status === 'loading') && <PanelSkeleton />}
        {status === 'error' && (
          <div className="panel-error">
            <span className="panel-error__icon">⚠️</span>
            <p>Impossible de charger les données.</p>
          </div>
        )}
        {status === 'success' && data && <PanelContent data={data} />}
      </div>
    </aside>
  )
}

export default CountryPanel
