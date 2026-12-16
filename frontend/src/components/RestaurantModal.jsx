import { useEffect, useState } from 'react'
import {
  X,
  Star,
  Globe,
  Utensils,
  Sparkles,
  MapPin,
  CalendarClock,
  CalendarCheck,
  Clock,
  BookOpen,
  Navigation,
  ExternalLink,
  Share,
  Check,
  Bookmark
} from 'lucide-react'
import {
  getScoreStyles,
  parseRecommendedDishes,
  capitalizeLabel
} from '../utils/restaurantUtils'
import { useFavorites } from '../context/FavoritesContext'

const SUB_SCORES = [
  { key: 'calidad_precio', label: 'Calidad / precio' },
  { key: 'servicio', label: 'Servicio' },
  { key: 'rapidez', label: 'Rapidez' },
  { key: 'limpieza', label: 'Limpieza' },
  { key: 'cantidad', label: 'Cantidad' },
]

function RestaurantModal({ restaurante, onClose }) {
  const [copied, setCopied] = useState(false)
  const { isFavorite, toggleFavorite } = useFavorites()

  // Cerrar con Escape y bloquear scroll del body
  useEffect(() => {
    if (!restaurante) return
    setCopied(false)
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [restaurante, onClose])

  if (!restaurante) return null

  const isPending = restaurante.visitado === false
  const favorito = isFavorite(restaurante.id)
  const scoreStyle = getScoreStyles(restaurante.puntuacion)
  const recommendedDishes = parseRecommendedDishes(restaurante.plato_recomendado)

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/r/${restaurante.slug || restaurante.id}`
    const shareData = {
      title: `${restaurante.nombre} — Foodbot`,
      text: `Mira ${restaurante.nombre} (${restaurante.barrio || 'Madrid'}) en Foodbot`,
      url: shareUrl,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copia este enlace:', shareUrl)
    }
  }

  const numericSubScores = SUB_SCORES.filter(
    ({ key }) => typeof restaurante[key] === 'number' && restaurante[key] > 0
  )

  const priceText =
    restaurante.precio_min && restaurante.precio_max
      ? restaurante.precio_min === restaurante.precio_max
        ? `~${restaurante.precio_min}€ por persona`
        : `${restaurante.precio_min}–${restaurante.precio_max}€ por persona`
      : 'Precio no especificado'

  const boxStyle = {
    backgroundColor: 'var(--card-elevated)',
    border: '1px solid var(--card-border)',
  }

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-sm z-[1000] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={restaurante.nombre}
    >
      <div
        className="rounded-3xl shadow-2xl max-w-lg w-full max-h-[86vh] overflow-y-auto animate-modal-in border"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header sticky */}
        <div
          className="sticky top-0 border-b px-6 py-5 flex justify-between items-start gap-4 z-10 backdrop-blur-md"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-divider)',
          }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className="font-editorial text-2xl font-bold leading-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {restaurante.nombre}
              </h2>
              {restaurante.destacado && (
                <span
                  className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--accent-soft-bg)',
                    color: 'var(--accent-soft-text)',
                    borderColor: 'var(--accent-soft-border)',
                  }}
                >
                  <Star className="w-3 h-3 fill-current" />
                  Top Pick
                </span>
              )}
            </div>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {restaurante.tipo_comida}
              {restaurante.subtipo_comida ? ` · ${restaurante.subtipo_comida}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => toggleFavorite(restaurante.id)}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer border"
              style={{
                backgroundColor: favorito ? 'var(--accent-soft-bg)' : 'var(--card-elevated)',
                color: favorito ? 'var(--accent-solid)' : 'var(--text-secondary)',
                borderColor: favorito ? 'var(--accent-soft-border)' : 'var(--card-border)',
              }}
              aria-label={favorito ? 'Quitar de mis favoritos' : 'Guardar en mis favoritos'}
              title={favorito ? 'En tus favoritos' : 'Guardar en mis favoritos'}
            >
              <Star className={`w-4 h-4 ${favorito ? 'fill-current' : ''}`} strokeWidth={1.9} />
            </button>
            <button
              onClick={handleShare}
              className="h-9 px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer border"
              style={{
                backgroundColor: copied ? 'var(--accent-soft-bg)' : 'var(--card-elevated)',
                color: copied ? 'var(--accent-soft-text)' : 'var(--text-primary)',
                borderColor: copied ? 'var(--accent-soft-border)' : 'var(--card-border)',
              }}
              aria-label="Compartir restaurante"
              title="Compartir enlace"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copiado</span>
                </>
              ) : (
                <Share className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-opacity hover:opacity-75 cursor-pointer border"
              style={{
                backgroundColor: 'var(--card-elevated)',
                color: 'var(--text-primary)',
                borderColor: 'var(--card-border)',
              }}
              aria-label="Cerrar ficha"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cuerpo */}
        <div className="p-6 space-y-5">
          {/* Puntuación (o Pendiente) + Precio */}
          <div className="flex items-center justify-between gap-4">
            {isPending ? (
              <div
                className="px-4 py-3 rounded-2xl border border-dashed flex items-center gap-2.5"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--card-border)',
                  color: 'var(--text-primary)',
                }}
              >
                <Bookmark className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <div>
                  <p className="text-sm font-bold leading-tight">Pendiente de probar</p>
                  <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    En nuestra wishlist
                  </p>
                </div>
              </div>
            ) : (
              <div className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 ${scoreStyle.className}`}>
                <Star className="w-5 h-5 fill-current" />
                <div className="leading-none">
                  <span className="text-3xl font-bold tracking-tight tabular-nums">
                    {restaurante.puntuacion ? restaurante.puntuacion.toFixed(1) : '—'}
                  </span>
                  <span className="text-xs font-medium ml-1 opacity-70">/ 5.0</span>
                </div>
              </div>
            )}

            <div className="flex flex-col items-end gap-1">
              {restaurante.precio_categoria && (
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold border"
                  style={{
                    color: 'var(--text-primary)',
                    borderColor: 'var(--card-border)',
                    backgroundColor: 'var(--card-elevated)',
                  }}
                >
                  {restaurante.precio_categoria}
                </span>
              )}
              <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {priceText}
              </p>
            </div>
          </div>

          {/* Nota personal */}
          {restaurante.descripcion_personal && (
            <div className="rounded-2xl p-4" style={boxStyle}>
              <p
                className="text-[11px] font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                Nuestra nota
              </p>
              <p className="leading-relaxed text-sm" style={{ color: 'var(--text-primary)' }}>
                {restaurante.descripcion_personal}
              </p>
            </div>
          )}

          {/* Qué pedir (lista vertical plato a plato) */}
          {recommendedDishes.length > 0 && (
            <div
              className="rounded-2xl p-4 border"
              style={{
                backgroundColor: 'var(--rec-bg)',
                borderColor: 'var(--rec-border)',
              }}
            >
              <p
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider mb-2"
                style={{ color: 'var(--rec-label)' }}
              >
                <Utensils className="w-3.5 h-3.5" />
                Qué pedir
              </p>
              <ul className="space-y-1.5">
                {recommendedDishes.map((dish, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm font-medium leading-snug"
                    style={{ color: 'var(--rec-text)' }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: 'var(--rec-label)' }}
                    />
                    <span>{dish}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Grid de info práctica */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={boxStyle}>
              <p
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider mb-1"
                style={{ color: 'var(--text-muted)' }}
              >
                <MapPin className="w-3.5 h-3.5" />
                Ubicación
              </p>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {restaurante.barrio || restaurante.ciudad || 'Madrid'}
              </p>
              {restaurante.direccion && (
                <p className="text-xs mt-0.5 leading-snug" style={{ color: 'var(--text-secondary)' }}>
                  {restaurante.direccion}
                </p>
              )}
            </div>

            <div className="rounded-2xl p-4" style={boxStyle}>
              <p
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider mb-1"
                style={{ color: 'var(--text-muted)' }}
              >
                {restaurante.requiere_reserva ? (
                  <CalendarClock className="w-3.5 h-3.5" />
                ) : restaurante.acepta_reservas ? (
                  <CalendarCheck className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                Reservas
              </p>
              <p
                className="text-sm font-semibold"
                style={{ color: restaurante.requiere_reserva ? 'var(--accent)' : 'var(--text-primary)' }}
              >
                {restaurante.requiere_reserva
                  ? 'Requiere reserva'
                  : restaurante.acepta_reservas
                    ? 'Acepta reservas'
                    : 'No acepta reservas'}
              </p>
              {restaurante.ambiente && (
                <p
                  className="inline-flex items-center gap-1 text-xs mt-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Sparkles className="w-3 h-3 opacity-80" />
                  {restaurante.ambiente}
                </p>
              )}
            </div>
          </div>

          {/* Desglose de sub-puntuaciones si existen */}
          {numericSubScores.length > 0 && (
            <div className="rounded-2xl p-4 space-y-2.5" style={boxStyle}>
              <p
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Desglose
              </p>
              <div className="space-y-2">
                {numericSubScores.map(({ key, label }) => {
                  const val = restaurante[key]
                  const pct = Math.min(100, Math.max(0, (val / 5) * 100))
                  return (
                    <div key={key} className="flex items-center gap-3 text-xs">
                      <span className="w-28 flex-shrink-0" style={{ color: 'var(--text-secondary)' }}>
                        {label}
                      </span>
                      <div
                        className="flex-1 h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: 'var(--card-border)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: 'var(--accent-solid)' }}
                        />
                      </div>
                      <span
                        className="w-7 text-right font-semibold tabular-nums"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {val.toFixed(1)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Ideal para + Características (misma paleta que en la tarjeta) */}
          {restaurante.mejor_para && restaurante.mejor_para.length > 0 && (
            <div>
              <p
                className="text-[11px] font-semibold uppercase tracking-wider mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Ideal para
              </p>
              <div className="flex flex-wrap gap-1.5">
                {restaurante.mejor_para.map((ocasion) => (
                  <span
                    key={ocasion}
                    className="text-xs px-3 py-1 rounded-full font-medium border"
                    style={{
                      backgroundColor: 'var(--pill-occasion-bg)',
                      color: 'var(--pill-occasion-text)',
                      borderColor: 'var(--pill-occasion-border)',
                    }}
                  >
                    {capitalizeLabel(ocasion)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {restaurante.tags && restaurante.tags.length > 0 && (
            <div>
              <p
                className="text-[11px] font-semibold uppercase tracking-wider mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Características
              </p>
              <div className="flex flex-wrap gap-1.5">
                {restaurante.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-3 py-1 rounded-full font-medium border"
                    style={{
                      backgroundColor: 'var(--pill-tag-bg)',
                      color: 'var(--pill-tag-text)',
                      borderColor: 'var(--pill-tag-border)',
                    }}
                  >
                    {capitalizeLabel(tag)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Acciones finales: Ver carta siempre destacado en naranja; resto neutros coherentes */}
          {(restaurante.url_carta || restaurante.url_reservas || restaurante.google_maps_url || restaurante.url_web) && (
            <div
              className="flex flex-wrap gap-2.5 pt-4 border-t"
              style={{ borderColor: 'var(--card-divider)' }}
            >
              {restaurante.url_carta && (
                <a
                  href={restaurante.url_carta}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--accent-solid)',
                    color: '#FFFFFF',
                  }}
                >
                  <BookOpen className="w-4 h-4" />
                  Ver carta
                </a>
              )}
              {restaurante.url_reservas && (
                <a
                  href={restaurante.url_reservas}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-opacity hover:opacity-85 border"
                  style={{
                    backgroundColor: 'var(--card-elevated)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--card-border)',
                  }}
                >
                  <CalendarCheck className="w-4 h-4" />
                  Reservar
                </a>
              )}
              {restaurante.google_maps_url && (
                <a
                  href={restaurante.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-opacity hover:opacity-85 border"
                  style={{
                    backgroundColor: 'var(--card-elevated)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--card-border)',
                  }}
                >
                  <Navigation className="w-4 h-4" />
                  Cómo llegar
                </a>
              )}
              {restaurante.url_web && (
                <a
                  href={restaurante.url_web}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl font-medium text-sm transition-opacity hover:opacity-85 border"
                  style={{
                    backgroundColor: 'var(--card-elevated)',
                    color: 'var(--text-secondary)',
                    borderColor: 'var(--card-border)',
                  }}
                >
                  <Globe className="w-4 h-4" />
                  Web
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default RestaurantModal
