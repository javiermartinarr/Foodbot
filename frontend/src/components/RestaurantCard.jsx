import {
  MapPin,
  Star,
  Sparkles,
  CalendarClock,
  CalendarCheck,
  Clock,
  ArrowUpRight,
  Bookmark
} from 'lucide-react'
import {
  getScoreStyles,
  formatPriceRange,
  capitalizeLabel
} from '../utils/restaurantUtils'

function RestaurantCard({ restaurante, onSelect }) {
  const isPending = restaurante.visitado === false
  const scoreStyle = getScoreStyles(restaurante.puntuacion)
  const priceLabel = formatPriceRange(restaurante)

  const ocasiones = (restaurante.mejor_para || []).slice(0, 2)
  const tags = (restaurante.tags || []).slice(0, 3)

  return (
    <article
      onClick={() => onSelect(restaurante)}
      className={`group h-full flex flex-col rounded-2xl p-4 md:p-5 cursor-pointer transition-all duration-250 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99] ${
        isPending ? 'opacity-85 hover:opacity-100' : ''
      }`}
      style={{
        backgroundColor: isPending ? 'var(--card-elevated)' : 'var(--card-bg)',
        border: isPending ? '1.5px dashed var(--card-border)' : '1px solid var(--card-border)',
      }}
    >
      {/* Cabecera: Nombre + Score */}
      <div className="flex justify-between items-start gap-3 mb-2.5">
        <div className="flex-1 min-w-0">
          <h3
            className="font-editorial font-bold text-[16px] md:text-[17px] leading-snug truncate"
            style={{ color: 'var(--text-primary)' }}
          >
            {restaurante.nombre}
          </h3>
          <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
            {restaurante.tipo_comida}
            {restaurante.subtipo_comida ? ` · ${restaurante.subtipo_comida}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {isPending ? (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border"
              style={{
                backgroundColor: 'var(--pill-neutral-bg)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--card-border)',
              }}
            >
              <Bookmark className="w-3 h-3" strokeWidth={2} />
              <span>Pendiente</span>
            </span>
          ) : (
            <>
              {restaurante.destacado && (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg"
                  style={{
                    backgroundColor: 'var(--accent-soft-bg)',
                    color: 'var(--accent-soft-text)',
                    border: '1px solid var(--accent-soft-border)'
                  }}
                  title="Top Pick"
                >
                  <Star className="w-3 h-3 fill-current" />
                  <span className="hidden xl:inline">Top</span>
                </span>
              )}
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold tabular-nums ${scoreStyle.className}`}
              >
                <Star className="w-3 h-3 fill-current opacity-85" />
                <span>{restaurante.puntuacion ? restaurante.puntuacion.toFixed(1) : '—'}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Línea de metadatos limpia */}
      <div
        className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mb-3"
        style={{ color: 'var(--text-secondary)' }}
      >
        {restaurante.barrio && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 opacity-75" strokeWidth={1.8} />
            <span>{restaurante.barrio}</span>
          </span>
        )}
        {priceLabel && (
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            {priceLabel}
          </span>
        )}
        {restaurante.ambiente && (
          <span className="inline-flex items-center gap-1 truncate max-w-full">
            <Sparkles className="w-3 h-3 opacity-70 flex-shrink-0" strokeWidth={1.8} />
            <span className="truncate">{restaurante.ambiente}</span>
          </span>
        )}
      </div>

      {/* Pills coherentes: Ocasiones (ámbar cálido) + Características (oliva suave) */}
      {(ocasiones.length > 0 || tags.length > 0) && (
        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {ocasiones.map((ocasion, idx) => (
            <span
              key={`oc-${idx}`}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: 'var(--pill-occasion-bg)',
                color: 'var(--pill-occasion-text)',
                borderColor: 'var(--pill-occasion-border)'
              }}
            >
              {capitalizeLabel(ocasion)}
            </span>
          ))}
          {tags.map((tag, idx) => (
            <span
              key={`tag-${idx}`}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: 'var(--pill-tag-bg)',
                color: 'var(--pill-tag-text)',
                borderColor: 'var(--pill-tag-border)'
              }}
            >
              {capitalizeLabel(tag)}
            </span>
          ))}
        </div>
      )}

      {/* Footer fijado abajo */}
      <div
        className="mt-auto flex items-center justify-between pt-3 border-t text-xs"
        style={{ borderColor: 'var(--card-divider)' }}
      >
        <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
          {restaurante.requiere_reserva ? (
            <>
              <CalendarClock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              <span className="font-medium" style={{ color: 'var(--accent)' }}>
                Requiere reserva
              </span>
            </>
          ) : restaurante.acepta_reservas ? (
            <>
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Acepta reservas</span>
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5" />
              <span>Sin reservas</span>
            </>
          )}
        </span>

        <span
          className="inline-flex items-center gap-1 font-medium transition-transform duration-200 group-hover:translate-x-0.5"
          style={{ color: 'var(--text-secondary)' }}
        >
          Ver ficha
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </article>
  )
}

export default RestaurantCard
