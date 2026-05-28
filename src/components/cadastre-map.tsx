'use client'

import { useEffect, useRef, useState } from 'react'
import type { CadastreParcelle, PhotoPosition } from '@/types'

interface Props {
  parcelle: CadastreParcelle
  photoCount: number
  onChange: (positions: PhotoPosition[]) => void
}

export default function CadastreMap({ parcelle, photoCount, onChange }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null)
  const [positions, setPositions] = useState<PhotoPosition[]>([])
  const [activePhoto, setActivePhoto] = useState(0)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // Dynamic import to avoid SSR issues
    import('leaflet').then((L) => {
      // Fix default marker icon paths
      // @ts-expect-error leaflet icon hack
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      const map = L.map(mapRef.current!, { zoomControl: true }).setView(
        [parcelle.lat, parcelle.lng],
        19
      )
      mapInstanceRef.current = map

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 21,
      }).addTo(map)

      // Draw parcel polygon
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      L.geoJSON(parcelle.geojson as any, {
        style: { color: '#16a34a', weight: 2, fillColor: '#22c55e', fillOpacity: 0.1 },
      }).addTo(map)

      // Click to place photo marker
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng
        setPositions((prev) => {
          const updated = prev.filter((p) => p.photoIndex !== activePhoto)
          const newPos: PhotoPosition = { photoIndex: activePhoto, lat, lng, azimuth: 0 }
          const next = [...updated, newPos].sort((a, b) => a.photoIndex - b.photoIndex)
          onChange(next)
          return next
        })
      })
    })

    return () => {
      mapInstanceRef.current?.remove()
      mapInstanceRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update markers when positions change
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    import('leaflet').then((L) => {
      // Clear existing camera markers
      map.eachLayer((layer: L.Layer) => {
        if ((layer as L.Marker).options?.title?.startsWith('📷')) {
          map.removeLayer(layer)
        }
      })

      positions.forEach((pos) => {
        const icon = L.divIcon({
          html: `<div style="font-size:20px;transform:rotate(${pos.azimuth}deg)">📷</div>`,
          className: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        })
        L.marker([pos.lat, pos.lng], { icon, title: `📷 Photo ${pos.photoIndex + 1}` })
          .bindTooltip(`Photo ${pos.photoIndex + 1} — ${pos.azimuth}°`)
          .addTo(map)
      })
    })
  }, [positions])

  const setAzimuth = (photoIndex: number, azimuth: number) => {
    setPositions((prev) => {
      const updated = prev.map((p) => (p.photoIndex === photoIndex ? { ...p, azimuth } : p))
      onChange(updated)
      return updated
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-stone-600">
        Sélectionnez une photo ci-dessous, puis cliquez sur la carte pour indiquer le point de prise de vue.
      </p>

      <div className="flex flex-wrap gap-2">
        {Array.from({ length: photoCount }).map((_, i) => (
          <button
            key={i}
            onClick={() => setActivePhoto(i)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              activePhoto === i
                ? 'bg-stone-800 text-white border-stone-800'
                : 'bg-white text-stone-600 border-stone-300 hover:border-stone-500'
            }`}
          >
            📷 Photo {i + 1}
            {positions.find((p) => p.photoIndex === i) && ' ✓'}
          </button>
        ))}
      </div>

      <div ref={mapRef} className="h-72 rounded-xl border border-stone-200 overflow-hidden z-0" />

      {positions.length > 0 && (
        <div className="flex flex-col gap-2">
          {positions.map((pos) => (
            <div key={pos.photoIndex} className="flex items-center gap-3">
              <span className="text-sm text-stone-600 w-20">Photo {pos.photoIndex + 1}</span>
              <label className="text-sm text-stone-500">Direction :</label>
              <input
                type="range"
                min={0}
                max={359}
                value={pos.azimuth}
                onChange={(e) => setAzimuth(pos.photoIndex, Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm font-mono w-12 text-right">{pos.azimuth}°</span>
              <span className="text-lg">
                {pos.azimuth < 22.5 || pos.azimuth >= 337.5
                  ? '⬆️'
                  : pos.azimuth < 67.5
                  ? '↗️'
                  : pos.azimuth < 112.5
                  ? '➡️'
                  : pos.azimuth < 157.5
                  ? '↘️'
                  : pos.azimuth < 202.5
                  ? '⬇️'
                  : pos.azimuth < 247.5
                  ? '↙️'
                  : pos.azimuth < 292.5
                  ? '⬅️'
                  : '↖️'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
