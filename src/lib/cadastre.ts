import type { CadastreParcelle } from '@/types'

export async function fetchCadastreParcelle(adresse: string): Promise<CadastreParcelle | null> {
  try {
    const geoRes = await fetch(
      `https://geocodage.ign.fr/look4/poi/search?query=${encodeURIComponent(adresse)}&returntruegeometry=false`,
      { signal: AbortSignal.timeout(5000) }
    )
    if (!geoRes.ok) return null
    const geoData = await geoRes.json()
    const feature = geoData?.features?.[0]
    if (!feature) return null

    const [lng, lat] = feature.geometry.coordinates as [number, number]

    const cadRes = await fetch(
      `https://apicarto.ign.fr/api/cadastre/parcelle?lon=${lng}&lat=${lat}`,
      { signal: AbortSignal.timeout(5000) }
    )
    if (!cadRes.ok) return null
    const cadData = await cadRes.json()
    const parcel = cadData?.features?.[0]
    if (!parcel) return null

    const superficieM2 = parcel.properties?.contenance ?? 0

    return { geojson: parcel, lat, lng, superficieM2 }
  } catch {
    return null
  }
}
