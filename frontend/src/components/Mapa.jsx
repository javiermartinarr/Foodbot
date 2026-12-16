import { useState, useEffect, useMemo } from 'react'
import 'leaflet/dist/leaflet.css'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import { DivIcon, Icon } from 'leaflet'
import {
  MapPin,
  Star,
  Navigation,
  ArrowUpRight,
  Filter,
  Compass,
  Bookmark,
  CheckCircle2,
  Loader2,
  PanelRight,
  X
} from 'lucide-react'
import RestaurantModal from './RestaurantModal'
import { getScoreStyles, formatPriceRange } from '../utils/restaurantUtils'

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete Icon.Default.prototype._getIconUrl
Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

function FitBounds({ restaurantes, disabled }) {
  const map = useMap()

  useEffect(() => {
    if (disabled || !restaurantes.length) return
    const points = restaurantes.map((r) => [r.latitud, r.longitud])
    if (points.length === 1) {
      map.setView(points[0], 15, { animate: true })
    } else {
      map.fitBounds(points, { padding: [48, 48], maxZoom: 15, animate: true })
    }
  }, [map, restaurantes, disabled])

  return null
}

// Reajusta tamaño del mapa al montar y cuando se abre/cierra el panel lateral
function MapResizeWatcher({ trigger }) {
  const map = useMap()
  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 120)
    const t2 = setTimeout(() => map.invalidateSize(), 450)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [map, trigger])
  return null
}

// Vuela suavemente hacia el restaurante elegido en la lista lateral
function FlyToTarget({ target }) {
  const map = useMap()
  useEffect(() => {
    if (!target) return
    map.flyTo([target.latitud, target.longitud], 16, { duration: 0.7 })
  }, [map, target])
  return null
}

// Reporta los límites actuales visibles del mapa para sincronizar la lista lateral
function BoundsWatcher({ onBoundsChange }) {
  const map = useMapEvents({
    moveend: () => onBoundsChange(map.getBounds()),
    zoomend: () => onBoundsChange(map.getBounds()),
  })

  useEffect(() => {
    onBoundsChange(map.getBounds())
  }, [map, onBoundsChange])

  return null
}

function LocateControl({ onLocated, onError }) {
  const map = useMap()
  const [locating, setLocating] = useState(false)

  const handleLocate = (e) => {
    e.stopPropagation()
    if (!navigator.geolocation) {
      onError('Tu navegador no soporta geolocalización.')
      return
    }
    setLocating(true)
    onError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude]
        onLocated(coords)
        map.flyTo(coords, 15, { duration: 0.9 })
        setLocating(false)
      },
      () => {
        onError('No pudimos obtener tu ubicación. Revisa los permisos del navegador.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div
      className="leaflet-top leaflet-left"
      style={{ top: '82px', left: '10px', pointerEvents: 'auto' }}
    >
      <button
        type="button"
        onClick={handleLocate}
        disabled={locating}
        className="w-[34px] h-[34px] rounded-xl flex items-center justify-center shadow-md border cursor-pointer transition-opacity hover:opacity-85 disabled:opacity-60"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border)',
          color: 'var(--text-primary)',
        }}
        title="Centrar en mi ubicación"
        aria-label="Centrar en mi ubicación"
      >
        {locating ? (
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: 'var(--accent)' }} />
        ) : (
          <Compass className="w-4 h-4" strokeWidth={2} />
        )}
      </button>
    </div>
  )
}

const userLocationIcon = new DivIcon({
  className: 'foodbot-user-location-wrapper',
  html: '<div class="foodbot-user-dot"><span class="foodbot-user-pulse"></span></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

function createCustomIcon(restaurante) {
  const isPending = restaurante.visitado === false

  if (isPending) {
    return new DivIcon({
      className: 'foodbot-map-marker-wrapper',
      html: `
        <div class="foodbot-map-pill foodbot-map-pill--pending">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;color:var(--accent);"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          <span>—</span>
        </div>
      `,
      iconSize: [60, 32],
      iconAnchor: [30, 16],
      popupAnchor: [0, -18],
    })
  }

  const { pinColor } = getScoreStyles(restaurante.puntuacion)
  const scoreText = restaurante.puntuacion ? restaurante.puntuacion.toFixed(1) : '—'
  const isTop = Boolean(restaurante.destacado)

  const indicatorHtml = isTop
    ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
    : `<span class="foodbot-map-pill-dot" style="background:${pinColor};"></span>`

  return new DivIcon({
    className: 'foodbot-map-marker-wrapper',
    html: `
      <div class="foodbot-map-pill ${isTop ? 'foodbot-map-pill--top' : ''}">
        ${indicatorHtml}
        <span>${scoreText}</span>
      </div>
    `,
    iconSize: [60, 32],
    iconAnchor: [30, 16],
    popupAnchor: [0, -18],
  })
}

function Mapa({ restaurantes }) {
  const [selectedRestaurante, setSelectedRestaurante] = useState(null)
  const [tipoFiltro, setTipoFiltro] = useState('')
  const [scoreMin, setScoreMin] = useState('')
  const [soloTop, setSoloTop] = useState(false)
  const [estadoVisita, setEstadoVisita] = useState('todos')
  const [userCoords, setUserCoords] = useState(null)
  const [geoError, setGeoError] = useState(null)
  const [showList, setShowList] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  )
  const [mapBounds, setMapBounds] = useState(null)
  const [focusTarget, setFocusTarget] = useState(null)

  const conCoordenadas = useMemo(
    () => restaurantes.filter((r) => r.latitud && r.longitud),
    [restaurantes]
  )

  const tiposComida = useMemo(
    () => [...new Set(conCoordenadas.map((r) => r.tipo_comida))].filter(Boolean).sort(),
    [conCoordenadas]
  )

  const filtrados = useMemo(
    () =>
      conCoordenadas.filter((r) => {
        if (tipoFiltro && r.tipo_comida !== tipoFiltro) return false
        if (scoreMin && (r.puntuacion || 0) < parseFloat(scoreMin)) return false
        if (soloTop && !r.destacado) return false
        if (estadoVisita === 'visitados' && r.visitado === false) return false
        if (estadoVisita === 'pendientes' && r.visitado !== false) return false
        return true
      }),
    [conCoordenadas, tipoFiltro, scoreMin, soloTop, estadoVisita]
  )

  // Restaurantes dentro del encuadre actual del mapa
  const visiblesEnMapa = useMemo(() => {
    const base = mapBounds
      ? filtrados.filter((r) => mapBounds.contains([r.latitud, r.longitud]))
      : filtrados
    return [...base].sort((a, b) => (b.puntuacion || 0) - (a.puntuacion || 0))
  }, [filtrados, mapBounds])

  const centroMadrid = [40.4168, -3.7038]
  const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

  if (conCoordenadas.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div
          className="rounded-3xl p-12 text-center border"
          style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)' }}
        >
          <div
            className="w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: 'var(--pill-neutral-bg)', color: 'var(--text-secondary)' }}
          >
            <MapPin className="w-6 h-6" />
          </div>
          <h2 className="font-editorial text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Mapa interactivo
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            No hay restaurantes con coordenadas todavía.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
      {/* Barra superior del mapa con filtros rápidos */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>{filtrados.length} restaurantes en el mapa</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden sm:inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            <Filter className="w-3.5 h-3.5" />
          </div>

          {/* Selector Todos / Visitados / Pendientes */}
          <div
            className="inline-flex items-center p-0.5 rounded-full border"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'visitados', label: 'Visitados', icon: CheckCircle2 },
              { id: 'pendientes', label: 'Pendientes', icon: Bookmark },
            ].map(({ id, label, icon: Icon }) => {
              const active = estadoVisita === id
              return (
                <button
                  key={id}
                  onClick={() => setEstadoVisita(id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft-bg)' : 'transparent',
                    color: active ? 'var(--accent-soft-text)' : 'var(--text-secondary)',
                  }}
                >
                  {Icon && <Icon className="w-3 h-3" strokeWidth={2} />}
                  <span>{label}</span>
                </button>
              )
            })}
          </div>

          <select
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value)}
            className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer focus:outline-none"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="">Todos los tipos</option>
            {tiposComida.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            value={scoreMin}
            onChange={(e) => setScoreMin(e.target.value)}
            className="px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer focus:outline-none"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="">Cualquier nota</option>
            <option value="4.5">4.5+</option>
            <option value="4">4.0+</option>
            <option value="3.5">3.5+</option>
          </select>

          <button
            onClick={() => setSoloTop((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer"
            style={{
              backgroundColor: soloTop ? 'var(--accent-solid)' : 'var(--card-bg)',
              borderColor: soloTop ? 'var(--accent-solid)' : 'var(--card-border)',
              color: soloTop ? '#FFFFFF' : 'var(--text-secondary)',
            }}
          >
            <Star className="w-3.5 h-3.5" />
            Top Picks
          </button>

          <button
            onClick={() => setShowList((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer"
            style={{
              backgroundColor: showList ? 'var(--accent-soft-bg)' : 'var(--card-bg)',
              borderColor: showList ? 'var(--accent-soft-border)' : 'var(--card-border)',
              color: showList ? 'var(--accent-soft-text)' : 'var(--text-secondary)',
            }}
            title="Mostrar u ocultar lista sincronizada"
          >
            <PanelRight className="w-3.5 h-3.5" />
            <span>Lista</span>
          </button>
        </div>
      </div>

      {geoError && (
        <p className="text-xs mb-3" style={{ color: 'var(--accent)' }}>
          {geoError}
        </p>
      )}

      {/* Layout Mapa + Lista lateral sincronizada */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div
          className="w-full flex-none lg:flex-1 rounded-3xl overflow-hidden shadow-sm border h-[64dvh] min-h-[420px] lg:h-[72vh] relative"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <MapContainer
            center={centroMadrid}
            zoom={13}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url={tileUrl}
            />

            <FitBounds restaurantes={filtrados} disabled={Boolean(userCoords || focusTarget)} />
            <MapResizeWatcher trigger={showList} />
            <FlyToTarget target={focusTarget} />
            <BoundsWatcher onBoundsChange={setMapBounds} />
            <LocateControl onLocated={setUserCoords} onError={setGeoError} />

            {userCoords && (
              <Marker position={userCoords} icon={userLocationIcon} interactive={false} />
            )}

            {filtrados.map((restaurante) => {
              const priceLabel = formatPriceRange(restaurante)
              const isPending = restaurante.visitado === false
              return (
                <Marker
                  key={restaurante.id}
                  position={[restaurante.latitud, restaurante.longitud]}
                  icon={createCustomIcon(restaurante)}
                >
                  <Popup>
                    <div style={{ minWidth: '220px' }}>
                      <h3
                        className="font-editorial font-bold text-[15px] leading-snug pr-6 mb-0.5"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {restaurante.nombre}
                      </h3>
                      <p className="text-xs mb-2.5" style={{ color: 'var(--text-secondary)' }}>
                        {restaurante.tipo_comida}
                        {restaurante.subtipo_comida ? ` · ${restaurante.subtipo_comida}` : ''}
                      </p>

                      <div className="flex items-center gap-2.5 mb-2 text-xs">
                        {isPending ? (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold border border-dashed"
                            style={{
                              backgroundColor: 'var(--card-elevated)',
                              borderColor: 'var(--card-border)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            <Bookmark className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                            Pendiente
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold border"
                            style={{
                              backgroundColor: 'var(--card-elevated)',
                              borderColor: 'var(--card-border)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <Star className="w-3 h-3 fill-current" style={{ color: 'var(--accent)' }} />
                            {restaurante.puntuacion?.toFixed(1) || '—'}
                          </span>
                        )}
                        {priceLabel && (
                          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                            {priceLabel}
                          </span>
                        )}
                      </div>

                      {restaurante.barrio && (
                        <p
                          className="text-xs flex items-center gap-1 mb-3"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <MapPin className="w-3 h-3" />
                          {restaurante.barrio}
                        </p>
                      )}

                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedRestaurante(restaurante)
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
                          style={{ backgroundColor: 'var(--accent-solid)', color: '#FFFFFF' }}
                        >
                          Ver ficha
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        {restaurante.google_maps_url && (
                          <a
                            href={restaurante.google_maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-opacity hover:opacity-80"
                            style={{
                              backgroundColor: 'var(--card-elevated)',
                              borderColor: 'var(--card-border)',
                              color: 'var(--text-primary)',
                              textDecoration: 'none',
                            }}
                          >
                            <Navigation className="w-3 h-3" />
                            Maps
                          </a>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        </div>

        {/* Panel lateral / inferior sincronizado con la zona visible */}
        {showList && (
          <aside
            className="w-full lg:w-80 rounded-3xl border flex flex-col overflow-hidden max-h-[42vh] lg:max-h-none lg:h-[72vh]"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            <div
              className="px-4 py-3.5 border-b flex items-center justify-between gap-2"
              style={{ borderColor: 'var(--card-divider)' }}
            >
              <div>
                <h3 className="font-editorial text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  En esta zona
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {visiblesEnMapa.length} {visiblesEnMapa.length === 1 ? 'sitio visible' : 'sitios visibles'}
                </p>
              </div>
              <button
                onClick={() => setShowList(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center hover:opacity-75 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Ocultar lista"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {visiblesEnMapa.length === 0 ? (
                <p className="text-xs text-center py-8 px-4" style={{ color: 'var(--text-muted)' }}>
                  Aleja el zoom o mueve el mapa para ver restaurantes en esta zona.
                </p>
              ) : (
                visiblesEnMapa.map((r) => {
                  const isPending = r.visitado === false
                  const scoreStyle = getScoreStyles(r.puntuacion)
                  const priceLabel = formatPriceRange(r)
                  const isFocused = focusTarget?.id === r.id

                  return (
                    <div
                      key={r.id}
                      onClick={() => setFocusTarget(r)}
                      className="p-3 rounded-2xl border cursor-pointer transition-all hover:translate-x-0.5"
                      style={{
                        backgroundColor: 'var(--card-elevated)',
                        borderColor: isFocused ? 'var(--accent-solid)' : 'var(--card-border)',
                        borderStyle: isPending ? 'dashed' : 'solid',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4
                          className="font-editorial text-xs font-bold leading-snug truncate"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {r.nombre}
                        </h4>
                        {isPending ? (
                          <span
                            className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md border border-dashed flex-shrink-0"
                            style={{ borderColor: 'var(--card-border)', color: 'var(--text-secondary)' }}
                          >
                            <Bookmark className="w-2.5 h-2.5" style={{ color: 'var(--accent)' }} />
                            —
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md border tabular-nums flex-shrink-0 ${scoreStyle.className}`}
                          >
                            <Star className="w-2.5 h-2.5 fill-current" />
                            {r.puntuacion?.toFixed(1) || '—'}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] truncate mb-2" style={{ color: 'var(--text-secondary)' }}>
                        {r.tipo_comida}
                        {r.barrio ? ` · ${r.barrio}` : ''}
                        {priceLabel ? ` · ${r.precio_categoria}` : ''}
                      </p>

                      <div className="flex items-center justify-end">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedRestaurante(r)
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold hover:opacity-80 cursor-pointer"
                          style={{ color: 'var(--accent)' }}
                        >
                          Ver ficha
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </aside>
        )}
      </div>

      <RestaurantModal
        restaurante={selectedRestaurante}
        onClose={() => setSelectedRestaurante(null)}
      />
    </div>
  )
}

export default Mapa
