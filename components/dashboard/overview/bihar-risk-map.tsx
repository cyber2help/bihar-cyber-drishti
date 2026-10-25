'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { geoMercator, geoPath } from 'd3-geo'
import type { FeatureCollection, Geometry } from 'geojson'
import { DISTRICTS_BY_NAME, RISK_COLORS, RISK_LABEL, type District, type RiskLevel } from '@/lib/data/districts'
import { cn } from '@/lib/utils'

type DistrictFeatures = FeatureCollection<Geometry, { name: string; code: string }>

const fetcher = (url: string) => fetch(url).then((r) => r.json() as Promise<DistrictFeatures>)

const WIDTH = 800
const HEIGHT = 520

export function BiharRiskMap({
  selected,
  onSelect,
  isVisible,
}: {
  selected: string
  onSelect: (name: string) => void
  isVisible: (d: District) => boolean
}) {
  const { data, error } = useSWR('/geo/bihar-districts.json', fetcher, { revalidateOnFocus: false })
  const [hover, setHover] = useState<{ name: string; x: number; y: number } | null>(null)

  const shapes = useMemo(() => {
    if (!data) return []
    const projection = geoMercator().fitExtent(
      [
        [12, 12],
        [WIDTH - 12, HEIGHT - 12],
      ],
      data,
    )
    const path = geoPath(projection)
    return data.features.map((f) => {
      const [cx, cy] = path.centroid(f)
      return { name: f.properties.name, d: path(f) ?? '', cx, cy, area: path.area(f) }
    })
  }, [data])

  if (error) return <p className="p-6 text-sm text-risk-critical">Map boundaries failed to load.</p>
  if (!data) return <div className="aspect-[800/520] w-full animate-pulse rounded-lg bg-muted/40" aria-label="Loading map" />

  const hovered = hover ? DISTRICTS_BY_NAME.get(hover.name) : null
  const selectedShape = shapes.find((s) => s.name === selected)

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label="Bihar district cybercrime risk heatmap"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <filter id="map-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="map-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="oklch(1 0 0 / 0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="url(#map-grid)" />

        <g filter="url(#map-glow)" opacity="0.35">
          {shapes.map((s) => {
            const d = DISTRICTS_BY_NAME.get(s.name)
            return d && d.level === 'critical' ? <path key={s.name} d={s.d} fill={RISK_COLORS[d.level]} /> : null
          })}
        </g>

        {shapes.map((s) => {
          const d = DISTRICTS_BY_NAME.get(s.name)
          if (!d) return null
          const visible = isVisible(d)
          const active = s.name === selected
          return (
            <path
              key={s.name}
              d={s.d}
              fill={RISK_COLORS[d.level]}
              fillOpacity={visible ? (active ? 0.95 : 0.72) : 0.12}
              stroke={active ? 'var(--gold)' : 'oklch(0.13 0.02 260)'}
              strokeWidth={active ? 2.5 : 1}
              className="cursor-pointer transition-[fill-opacity] duration-200 outline-none hover:fill-opacity-100 focus-visible:stroke-[var(--gold)]"
              tabIndex={0}
              role="button"
              aria-label={`${d.name}: risk ${d.score}, ${RISK_LABEL[d.level]}`}
              aria-pressed={active}
              onClick={() => onSelect(s.name)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelect(s.name)
                }
              }}
              onMouseMove={(e) => {
                const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect()
                setHover({ name: s.name, x: e.clientX - rect.left, y: e.clientY - rect.top })
              }}
            />
          )
        })}

        {selectedShape && <path d={selectedShape.d} fill="none" stroke="var(--gold)" strokeWidth={2.5} pointerEvents="none" />}

        {shapes.map((s) => {
          const d = DISTRICTS_BY_NAME.get(s.name)
          if (!d || d.level !== 'critical' || !isVisible(d)) return null
          return (
            <g key={`pulse-${s.name}`} pointerEvents="none">
              <circle cx={s.cx} cy={s.cy} r="4" fill="white" />
              <circle cx={s.cx} cy={s.cy} r="4" fill="none" stroke="white" strokeWidth="1.5">
                <animate attributeName="r" from="4" to="18" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.9" to="0" dur="1.8s" repeatCount="indefinite" />
              </circle>
            </g>
          )
        })}

        {shapes.map((s) => {
          const d = DISTRICTS_BY_NAME.get(s.name)
          if (!d || s.area < 900) return null
          return (
            <text
              key={`label-${s.name}`}
              x={s.cx}
              y={d.level === 'critical' ? s.cy + 16 : s.cy + 3}
              textAnchor="middle"
              pointerEvents="none"
              className="hidden fill-black/80 font-mono text-[9px] font-semibold sm:block"
            >
              {d.code}
            </text>
          )
        })}
      </svg>

      {hovered && hover && (
        <div
          className="pointer-events-none absolute z-10 w-52 rounded-lg border border-gold/30 bg-popover/95 p-3 text-xs shadow-xl backdrop-blur"
          style={{ left: Math.min(hover.x + 14, 560), top: hover.y + 14 }}
        >
          <p className="font-semibold text-foreground">
            {hovered.name} <span className="font-mono text-muted-foreground">{hovered.code}</span>
          </p>
          <p className="text-muted-foreground">{hovered.division} Division</p>
          <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1">
            <dt className="text-muted-foreground">Risk index</dt>
            <dd className="text-right font-mono font-semibold" style={{ color: RISK_COLORS[hovered.level] }}>
              {hovered.score}
            </dd>
            <dt className="text-muted-foreground">Complaints 30d</dt>
            <dd className="text-right font-mono">{hovered.complaints30d}</dd>
            <dt className="text-muted-foreground">Top vector</dt>
            <dd className="truncate text-right">{hovered.topVector}</dd>
          </dl>
        </div>
      )}

      <MapLegend />
    </div>
  )
}

function MapLegend() {
  const levels: [RiskLevel, string][] = [
    ['critical', '≥ 75'],
    ['high', '55–75'],
    ['medium', '35–55'],
    ['low', '< 35'],
  ]
  return (
    <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground" aria-label="Risk legend">
      {levels.map(([level, range]) => (
        <li key={level} className="flex items-center gap-1.5">
          <span className={cn('size-2.5 rounded-sm')} style={{ background: RISK_COLORS[level] }} aria-hidden="true" />
          {RISK_LABEL[level]} <span className="font-mono text-[10px]">{range}</span>
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full border border-white" aria-hidden="true" /> Active hotspot
      </li>
    </ul>
  )
}
