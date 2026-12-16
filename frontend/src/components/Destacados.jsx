import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Heart,
  Users,
  Home,
  Coffee,
  Briefcase,
  User,
  PartyPopper,
  Wine,
  Dices,
  Star,
  Award,
  MapPin,
  X,
  ArrowUpRight
} from 'lucide-react'
import RestaurantModal from './RestaurantModal'
import { FoodbotLoader } from './FoodbotLogo'
import { getScoreStyles, formatPriceRange } from '../utils/restaurantUtils'

const CATEGORIAS = [
  { id: 'cita', nombre: 'Cita', icon: Heart },
  { id: 'amigos', nombre: 'Amigos', icon: Users },
  { id: 'familia', nombre: 'Familia', icon: Home },
  { id: 'brunch', nombre: 'Brunch', icon: Coffee },
  { id: 'trabajo', nombre: 'Trabajo', icon: Briefcase },
  { id: 'solo', nombre: 'Para ir solo', icon: User },
  { id: 'celebracion', nombre: 'Celebraciones', icon: PartyPopper },
  { id: 'afterwork', nombre: 'Afterwork', icon: Wine },
]

function CompactPickCard({ restaurante, onClick }) {
  const scoreStyle = getScoreStyles(restaurante.puntuacion)
  const priceLabel = formatPriceRange(restaurante)

  return (
    <div
      onClick={onClick}
      className="p-4 rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] border flex flex-col"
      style={{
        backgroundColor: 'var(--card-elevated)',
        borderColor: 'var(--card-border)',
      }}
    >
      <div className="flex justify-between items-start gap-2 mb-1.5">
        <h4
          className="font-editorial font-bold text-sm truncate flex-1"
          style={{ color: 'var(--text-primary)' }}
        >
          {restaurante.nombre}
        </h4>
        <span
          className={`inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-md border tabular-nums ${scoreStyle.className}`}
        >
          <Star className="w-2.5 h-2.5 fill-current" />
          {restaurante.puntuacion?.toFixed(1) || '—'}
        </span>
      </div>

      <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
        {restaurante.tipo_comida}
        {restaurante.barrio ? ` · ${restaurante.barrio}` : ''}
      </p>

      {priceLabel && (
        <p className="text-[11px] font-medium mt-2" style={{ color: 'var(--text-muted)' }}>
          {priceLabel}
        </p>
      )}
    </div>
  )
}

function Destacados({ restaurantes }) {
  const [selectedRestaurante, setSelectedRestaurante] = useState(null)
  const [showSorpresa, setShowSorpresa] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [rollKey, setRollKey] = useState(0)
  const [restauranteSorpresa, setRestauranteSorpresa] = useState(null)
  const [activeCategoria, setActiveCategoria] = useState(null)
  const thinkingTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (thinkingTimerRef.current) clearTimeout(thinkingTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!showSorpresa) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (thinkingTimerRef.current) clearTimeout(thinkingTimerRef.current)
        setIsThinking(false)
        setShowSorpresa(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showSorpresa])

  const visitados = useMemo(
    () => restaurantes.filter((r) => r.visitado !== false),
    [restaurantes]
  )

  const favoritos = useMemo(() => visitados.filter((r) => r.destacado), [visitados])
  const favoritosJavi = useMemo(() => visitados.filter((r) => r.favorito_javi), [visitados])
  const favoritosAlba = useMemo(() => visitados.filter((r) => r.favorito_alba), [visitados])
  const hasSplitFavorites = favoritosJavi.length > 0 || favoritosAlba.length > 0

  const top5 = useMemo(
    () =>
      [...visitados]
        .filter((r) => r.puntuacion)
        .sort((a, b) => b.puntuacion - a.puntuacion)
        .slice(0, 5),
    [visitados]
  )

  const getRestaurantesPorCategoria = (categoriaId) => {
    return visitados
      .filter((r) => r.mejor_para?.some((m) => m.toLowerCase() === categoriaId))
      .sort((a, b) => (b.puntuacion || 0) - (a.puntuacion || 0))
  }

  const categoriasConRestaurantes = useMemo(
    () => CATEGORIAS.filter((cat) => getRestaurantesPorCategoria(cat.id).length > 0),
    [visitados]
  )

  const categoriaSeleccionada =
    activeCategoria && categoriasConRestaurantes.some((c) => c.id === activeCategoria)
      ? activeCategoria
      : categoriasConRestaurantes[0]?.id || null

  const restaurantesCategoriaActiva = categoriaSeleccionada
    ? getRestaurantesPorCategoria(categoriaSeleccionada).slice(0, 6)
    : []

  const cerrarSorpresa = () => {
    if (thinkingTimerRef.current) clearTimeout(thinkingTimerRef.current)
    setIsThinking(false)
    setShowSorpresa(false)
  }

  const sorprenderme = () => {
    const buenos = visitados.filter((r) => (r.puntuacion || 0) >= 3.5)
    if (buenos.length === 0) return

    const candidatos =
      buenos.length > 1 && restauranteSorpresa
        ? buenos.filter((r) => r.id !== restauranteSorpresa.id)
        : buenos
    const aleatorio = candidatos[Math.floor(Math.random() * candidatos.length)]

    if (thinkingTimerRef.current) clearTimeout(thinkingTimerRef.current)
    setRollKey((k) => k + 1)
    setShowSorpresa(true)
    setIsThinking(true)

    thinkingTimerRef.current = setTimeout(() => {
      setRestauranteSorpresa(aleatorio)
      setIsThinking(false)
    }, 1300)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6">
      {/* 1. Banner horizontal compacto: Sorpréndeme */}
      <section
        className="rounded-3xl p-5 md:p-6 border flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border)',
        }}
      >
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center border flex-shrink-0"
            style={{
              backgroundColor: 'var(--accent-soft-bg)',
              borderColor: 'var(--accent-soft-border)',
              color: 'var(--accent)',
            }}
          >
            <Dices className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <div>
            <h2
              className="font-editorial text-lg md:text-xl font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              ¿No sabes dónde ir hoy?
            </h2>
            <p className="text-xs md:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Elegimos al azar uno de nuestros sitios mejor valorados
            </p>
          </div>
        </div>

        <button
          onClick={sorprenderme}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-white rounded-xl font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-md flex-shrink-0"
          style={{ backgroundColor: 'var(--accent-solid)' }}
        >
          <Dices className="w-4 h-4" />
          Sorpréndeme
        </button>
      </section>

      {/* 2. Podio Top 5 mejor valorados (protagonista arriba) */}
      <section
        className="rounded-3xl p-5 md:p-6 border"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border)',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3
            className="font-editorial text-lg font-bold flex items-center gap-2.5"
            style={{ color: 'var(--text-primary)' }}
          >
            <Award className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Podio · Top 5 mejor valorados</span>
          </h3>
        </div>
        <div className="space-y-2.5">
          {top5.map((restaurante, index) => {
            const scoreStyle = getScoreStyles(restaurante.puntuacion)
            return (
              <div
                key={restaurante.id}
                onClick={() => setSelectedRestaurante(restaurante)}
                className="flex items-center gap-4 p-3.5 md:p-4 rounded-2xl cursor-pointer transition-all hover:translate-x-0.5 border"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: index === 0 ? 'var(--accent-soft-border)' : 'var(--card-border)',
                }}
              >
                <span
                  className="font-editorial text-2xl font-bold w-8 text-center tabular-nums"
                  style={{
                    color: index === 0 ? 'var(--accent)' : 'var(--text-muted)',
                    opacity: index < 3 ? 1 : 0.65,
                  }}
                >
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <h4
                    className="font-editorial font-bold text-sm md:text-base truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {restaurante.nombre}
                  </h4>
                  <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {restaurante.tipo_comida}
                    {restaurante.barrio ? ` · ${restaurante.barrio}` : ''}
                  </p>
                </div>
                <div
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold tabular-nums ${scoreStyle.className}`}
                >
                  <Star className="w-3 h-3 fill-current" />
                  {restaurante.puntuacion?.toFixed(1)}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 3. Favoritos: 2 columnas Javi's Choice & Alba's Choice (o Favoritos absolutos si aún usan destacado) */}
      {hasSplitFavorites ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section
            className="rounded-3xl p-5 md:p-6 border"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--accent-soft-border)',
            }}
          >
            <h3
              className="font-editorial text-lg font-bold mb-4 flex items-center gap-2"
              style={{ color: 'var(--text-primary)' }}
            >
              <Star className="w-4 h-4 fill-current" style={{ color: 'var(--accent)' }} />
              <span>Javi&apos;s Choice</span>
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {favoritosJavi.map((r) => (
                <CompactPickCard key={r.id} restaurante={r} onClick={() => setSelectedRestaurante(r)} />
              ))}
            </div>
          </section>

          <section
            className="rounded-3xl p-5 md:p-6 border"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--accent-soft-border)',
            }}
          >
            <h3
              className="font-editorial text-lg font-bold mb-4 flex items-center gap-2"
              style={{ color: 'var(--text-primary)' }}
            >
              <Star className="w-4 h-4 fill-current" style={{ color: 'var(--accent)' }} />
              <span>Alba&apos;s Choice</span>
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {favoritosAlba.map((r) => (
                <CompactPickCard key={r.id} restaurante={r} onClick={() => setSelectedRestaurante(r)} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        favoritos.length > 0 && (
          <section
            className="rounded-3xl p-5 md:p-6 border"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--accent-soft-border)',
            }}
          >
            <h3
              className="font-editorial text-lg font-bold mb-4 flex items-center gap-2.5"
              style={{ color: 'var(--text-primary)' }}
            >
              <Star className="w-4 h-4 fill-current" style={{ color: 'var(--accent)' }} />
              <span>Favoritos absolutos</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {favoritos.map((restaurante) => (
                <CompactPickCard
                  key={restaurante.id}
                  restaurante={restaurante}
                  onClick={() => setSelectedRestaurante(restaurante)}
                />
              ))}
            </div>
          </section>
        )
      )}

      {/* 4. Módulo unificado: Por ocasión con pills interactivas */}
      {categoriasConRestaurantes.length > 0 && (
        <section
          className="rounded-3xl p-5 md:p-6 border"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3
              className="font-editorial text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Por ocasión
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {categoriasConRestaurantes.map(({ id, nombre, icon: Icon }) => {
                const active = categoriaSeleccionada === id
                return (
                  <button
                    key={id}
                    onClick={() => setActiveCategoria(id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer active:scale-95"
                    style={{
                      backgroundColor: active ? 'var(--accent-solid)' : 'var(--card-elevated)',
                      borderColor: active ? 'var(--accent-solid)' : 'var(--card-border)',
                      color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.9} />
                    <span>{nombre}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {restaurantesCategoriaActiva.map((restaurante) => (
              <CompactPickCard
                key={restaurante.id}
                restaurante={restaurante}
                onClick={() => setSelectedRestaurante(restaurante)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Modal detalle */}
      <RestaurantModal
        restaurante={selectedRestaurante}
        onClose={() => setSelectedRestaurante(null)}
      />

      {/* Modal Sorpréndeme */}
      {showSorpresa && (isThinking || restauranteSorpresa) && (
        <div
          className="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={cerrarSorpresa}
        >
          <div
            className="rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-modal-in border"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-6 py-5 flex items-center justify-between border-b"
              style={{
                backgroundColor: 'var(--accent-soft-bg)',
                borderColor: 'var(--accent-soft-border)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <Dices className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--accent-soft-text)' }}
                >
                  {isThinking ? 'Eligiendo por ti...' : 'Tu destino gastronómico'}
                </span>
              </div>
              <button
                onClick={cerrarSorpresa}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer hover:opacity-75"
                style={{ color: 'var(--text-primary)' }}
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isThinking ? (
              <div className="px-6 py-12 flex flex-col items-center justify-center text-center">
                <FoodbotLoader key={rollKey} />
                <p className="text-xs mt-3" style={{ color: 'var(--text-secondary)' }}>
                  Eligiendo entre nuestros favoritos...
                </p>
              </div>
            ) : (
              <div className="p-6 animate-modal-in">
                <h4
                  className="font-editorial text-2xl font-bold mb-1"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {restauranteSorpresa.nombre}
                </h4>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {restauranteSorpresa.tipo_comida}
                  {restauranteSorpresa.subtipo_comida ? ` · ${restauranteSorpresa.subtipo_comida}` : ''}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {restauranteSorpresa.barrio && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {restauranteSorpresa.barrio}
                    </span>
                  )}
                  {formatPriceRange(restauranteSorpresa) && (
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      {formatPriceRange(restauranteSorpresa)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--accent)' }}>
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {restauranteSorpresa.puntuacion?.toFixed(1)} / 5
                  </span>
                </div>

                {restauranteSorpresa.descripcion_personal && (
                  <div
                    className="mt-4 p-3.5 rounded-xl max-h-32 overflow-y-auto border"
                    style={{
                      backgroundColor: 'var(--card-elevated)',
                      borderColor: 'var(--card-border)',
                    }}
                  >
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      {restauranteSorpresa.descripcion_personal}
                    </p>
                  </div>
                )}

                <div className="flex gap-2.5 mt-6">
                  <button
                    onClick={() => {
                      cerrarSorpresa()
                      setSelectedRestaurante(restauranteSorpresa)
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl font-semibold text-sm text-white transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-solid)' }}
                  >
                    Ver ficha completa
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={sorprenderme}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl font-semibold text-sm border transition-opacity hover:opacity-80 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--card-elevated)',
                      borderColor: 'var(--card-border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Dices className="w-4 h-4" />
                    Otro
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Destacados
