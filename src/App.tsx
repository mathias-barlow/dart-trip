import { useState, useCallback } from 'react'
import Header from './components/Header'
import Map from './components/Map'
import type { Phase } from './components/Map'
import LaunchButton from './components/LaunchButton'
import CountryName from './components/CountryName'
import CountryPanel from './components/CountryPanel'
import { countryFeatures, pathGenerator } from './data/worldData'
import { countryNames } from './data/countryNames'
import './App.css'

const eligibleFeatures = countryFeatures.filter((f) => {
  if (!countryNames[String(f.id)]) return false
  const [cx, cy] = pathGenerator.centroid(f)
  return !isNaN(cx) && !isNaN(cy)
})

function App() {
  const [targetId, setTargetId] = useState<string | number | null>(null)
  const [targetName, setTargetName] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [hasLaunched, setHasLaunched] = useState(false)
  const [dartPath, setDartPath] = useState('')
  const [impactPos, setImpactPos] = useState<[number, number] | null>(null)
  const [launchCount, setLaunchCount] = useState(0)
  const [panelClosed, setPanelClosed] = useState(false)

  const handleLaunch = useCallback(() => {
    const target = eligibleFeatures[Math.floor(Math.random() * eligibleFeatures.length)]
    const [cx, cy] = pathGenerator.centroid(target)

    const startX = 948
    const startY = 28
    const cpX = startX * 0.55 + cx * 0.45
    const cpY = Math.min(startY, cy) - 110
    const path = `M ${startX},${startY} Q ${cpX},${cpY} ${cx},${cy}`

    setTargetId(target.id ?? null)
    setTargetName(countryNames[String(target.id)])
    setDartPath(path)
    setImpactPos([cx, cy])
    setPhase('flying')
    setHasLaunched(true)
    setPanelClosed(false)
    setLaunchCount((n) => n + 1)

    setTimeout(() => setPhase('impact'), 1500)
    setTimeout(() => setPhase('done'), 2200)
  }, [])

  const isPanelOpen = (phase === 'impact' || phase === 'done') && !panelClosed

  return (
    <div className="app">
      <Header />

      <div className="country-name-area">
        {(phase === 'impact' || phase === 'done') && targetName && (
          <CountryName key={launchCount} name={targetName} />
        )}
      </div>

      <main className="map-container">
        <Map
          targetId={targetId}
          phase={phase}
          dartPath={dartPath}
          impactPos={impactPos}
          launchCount={launchCount}
        />
      </main>

      <div className="button-area">
        <LaunchButton
          hasLaunched={hasLaunched}
          disabled={phase === 'flying' || phase === 'impact'}
          onClick={handleLaunch}
        />
      </div>

      {/* Mounted as soon as targetId is set so fetch starts during the dart animation */}
      {targetId !== null && (
        <CountryPanel
          countryId={targetId}
          isOpen={isPanelOpen}
          onClose={() => setPanelClosed(true)}
        />
      )}
    </div>
  )
}

export default App
