import 'leaflet/dist/leaflet.css'
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from 'react-leaflet'
import type { Local } from '../dominio/tipos'

interface Props {
  rota: Local[]
  parada: number
  entregue: boolean
}

const TINTA = '#2b2118'
const LARANJA = '#b8541e'

/** O trecho já percorrido é contínuo; o que falta é tracejado. */
export function Mapa({ rota, parada, entregue }: Props) {
  const pontos = rota.map((local): [number, number] => [local.lat, local.lon])
  const atual = rota[parada]!

  return (
    <MapContainer
      className="mapa"
      bounds={pontos}
      // Margem maior embaixo, onde fica a legenda.
      boundsOptions={{ paddingTopLeft: [48, 48], paddingBottomRight: [48, 100], maxZoom: 9 }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={pontos.slice(0, parada + 1)} pathOptions={{ color: TINTA, weight: 4 }} />
      <Polyline
        positions={pontos.slice(parada)}
        pathOptions={{ color: TINTA, weight: 3, dashArray: '6 8', opacity: 0.7 }}
      />
      {rota.map((local, i) => (
        <CircleMarker
          key={local.nome}
          center={pontos[i]!}
          radius={6}
          pathOptions={{ color: TINTA, weight: 2, fillColor: '#fffdf8', fillOpacity: 1 }}
        >
          <Tooltip>{local.nome}</Tooltip>
        </CircleMarker>
      ))}
      <CircleMarker
        center={pontos[parada]!}
        radius={11}
        pathOptions={{ color: '#fffdf8', weight: 3, fillColor: LARANJA, fillOpacity: 1 }}
      >
        <Tooltip permanent direction="top" offset={[0, -10]}>
          {entregue ? `Entregue em ${atual.cidade}` : `Está em ${atual.cidade}`}
        </Tooltip>
      </CircleMarker>
    </MapContainer>
  )
}
