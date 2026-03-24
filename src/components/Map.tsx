import { useMemo, useState } from 'react'
import { countryFeatures, pathGenerator, VIEW_WIDTH, VIEW_HEIGHT } from '../data/worldData'
import './Map.css'

export type Phase = 'idle' | 'flying' | 'impact' | 'done'

interface MapProps {
  targetId: string | number | null
  phase: Phase
  dartPath: string
  impactPos: [number, number] | null
  launchCount: number
}

function Map({ targetId, phase, dartPath, impactPos, launchCount }: MapProps) {
  const [hoveredId, setHoveredId] = useState<string | number | null>(null)

  const paths = useMemo(() => {
    return countryFeatures.map((f) => ({
      id: f.id,
      d: pathGenerator(f) ?? '',
    }))
  }, [])

  const getFill = (id: string | number | undefined): string => {
    const isTarget = id != null && id === targetId && (phase === 'impact' || phase === 'done')
    if (isTarget) return '#ff6b35'
    if (id != null && hoveredId === id) return '#a0c4ff'
    return '#e0e0e0'
  }

  return (
    <svg
      className="world-map"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <rect x={0} y={0} width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="#1a1a2e" />

      <g className="countries">
        {paths.map(({ id, d }) => (
          <path
            key={id ?? d}
            id={id != null ? String(id) : undefined}
            d={d}
            fill={getFill(id)}
            stroke="#ffffff"
            strokeWidth={0.3}
            strokeLinejoin="round"
            onMouseEnter={() => setHoveredId(id ?? null)}
            onMouseLeave={() => setHoveredId(null)}
            className={`country${id === targetId && phase === 'impact' ? ' country--pulse' : ''}`}
          />
        ))}
      </g>

      {/* Dart — visible only while flying */}
      {phase === 'flying' && dartPath && (
        <g
          key={`dart-${launchCount}`}
          className="dart"
          style={{ offsetPath: `path('${dartPath}')` }}
        >
          {/* Tip */}
          <polygon points="0,0 -16,-4 -16,4" fill="#ff6b35" />
          {/* Shaft */}
          <rect x={-26} y={-1.5} width={10} height={3} fill="#e8c070" rx={1} />
          {/* Tail fins */}
          <polygon points="-26,-6 -26,0 -33,0" fill="#cc4400" />
          <polygon points="-26,6 -26,0 -33,0" fill="#cc4400" />
        </g>
      )}

      {/* Impact pulse ring */}
      {phase === 'impact' && impactPos && (
        <circle
          key={`pulse-${launchCount}`}
          cx={impactPos[0]}
          cy={impactPos[1]}
          r={8}
          fill="none"
          stroke="#ff6b35"
          strokeWidth={2}
          className="impact-pulse"
        />
      )}
    </svg>
  )
}

export default Map
