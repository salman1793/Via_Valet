import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix broken default icons in Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const goldIcon = new L.DivIcon({
  className: '',
  html: `<div style="width:28px;height:40px">
    <svg viewBox="0 0 28 40" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 26 14 26S28 23.333 28 14C28 6.268 21.732 0 14 0z"
            fill="#C9A84C" stroke="#B89640" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="6" fill="white" fill-opacity="0.9"/>
    </svg>
  </div>`,
  iconSize: [28, 40],
  iconAnchor: [14, 40],
})

function ClickHandler({ onMove }) {
  useMapEvents({ click: e => onMove([e.latlng.lat, e.latlng.lng]) })
  return null
}

export default function LocationMap({ position, onMove }) {
  return (
    <MapContainer
      center={position}
      zoom={13}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com">CARTO</a>'
      />
      <ClickHandler onMove={onMove} />
      <Marker
        position={position}
        icon={goldIcon}
        draggable
        eventHandlers={{ dragend: e => onMove([e.target.getLatLng().lat, e.target.getLatLng().lng]) }}
      />
    </MapContainer>
  )
}
