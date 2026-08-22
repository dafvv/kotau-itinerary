import { useEffect, useRef } from 'react'
import L from 'leaflet'

interface VisitedCity {
  name: string
  lat: number
  lng: number
  poiCount: number
  status: string
}

const VISITED_CITIES: VisitedCity[] = [
  { name: 'Yogyakarta', lat: -7.7956, lng: 110.3695, poiCount: 12, status: 'Selesai' },
  { name: 'Magelang', lat: -7.4706, lng: 110.2178, poiCount: 6, status: 'Selesai' },
  { name: 'Bogor', lat: -6.5971, lng: 106.8060, poiCount: 5, status: 'Selesai' },
  { name: 'Surabaya', lat: -7.2575, lng: 112.7521, poiCount: 8, status: 'Diarsipkan' },
]

export function VisitedCitiesMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return
    if (mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [-7.6, 110.4],
      zoom: 7,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    })

    // Carto Light tiles matching the geometric theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map)

    L.control.zoom({ position: 'bottomright' }).addTo(map)

    // Add geometric custom pin markers
    VISITED_CITIES.forEach((city) => {
      const pinHtml = `
        <div style="
          width: 28px;
          height: 28px;
          background: #021f94;
          border: 2px solid #131010;
          box-shadow: 2px 2px 0px #131010;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 11px;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l18 0"/><path d="M5 21v-14l7 -4l7 4v14"/><path d="M9 21v-8l6 0v8"/><path d="M14 7h-4"/></svg>
        </div>
      `

      const customIcon = L.divIcon({
        html: pinHtml,
        className: 'custom-visited-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      })

      const marker = L.marker([city.lat, city.lng], { icon: customIcon }).addTo(map)
      marker.bindPopup(`
        <div style="font-family: inherit; font-size: 12px; padding: 4px;">
          <strong style="color: #021f94; font-size: 13px;">${city.name}</strong><br/>
          <span>${city.poiCount} POI Dikunjungi • ${city.status}</span>
        </div>
      `)
    })

    // Add connecting route polyline
    const routeCoords: [number, number][] = VISITED_CITIES.map((c) => [c.lat, c.lng])
    L.polyline(routeCoords, {
      color: '#de7014',
      weight: 2.5,
      dashArray: '5, 5',
      opacity: 0.85,
    }).addTo(map)

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  return (
    <div className="relative w-full h-full min-h-[220px] bg-[#e9ebfa] overflow-hidden border border-[#d3cdcf]">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
    </div>
  )
}
