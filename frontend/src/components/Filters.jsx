import { useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Star,
  Award,
  Heart,
  Users,
  Home,
  Store,
  Sparkles,
  Bookmark,
  CheckCircle2
} from 'lucide-react'

const QUICK_CHIPS = [
  { id: 'mis_favoritos', label: 'Mis favoritos', icon: Star },
  { id: 'destacado', label: 'Top Picks', icon: Award },
  { id: 'score40', label: '4.0+', icon: Sparkles },
  { id: 'cita', label: 'Cita', icon: Heart },
  { id: 'amigos', label: 'Amigos', icon: Users },
  { id: 'familia', label: 'Familia', icon: Home },
  { id: 'terraza', label: 'Terraza', icon: Store },
]

function Filters({
  filtros,
  setFiltros,
  limpiarFiltros,
  ciudades,
  tiposComida,
  subtiposComida,
  barrios,
  totalFiltrados,
  totalRestaurantes,
  totalPendientes,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const advancedCount = [
    filtros.ciudad,
    filtros.tipo_comida,
    filtros.subtipo_comida,
    filtros.barrio,
    filtros.precio_categoria,
    filtros.puntuacion_min,
  ].filter(Boolean).length

  const hayFiltrosActivos =
    advancedCount > 0 ||
    Boolean(filtros.busqueda) ||
    Boolean(filtros.quickChip) ||
    filtros.estadoVisita !== 'todos'

  const toggleQuickChip = (chipId) => {
    setFiltros((prev) => ({
      ...prev,
      quickChip: prev.quickChip === chipId ? '' : chipId,
    }))
  }

  const inputStyle = {
    backgroundColor: 'var(--input-bg)',
    borderColor: 'var(--input-border)',
    color: 'var(--input-text)',
  }

  const selectClass =
    'w-full px-3.5 py-2.5 rounded-xl border text-xs md:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/25 transition-all cursor-pointer'

  return (
    <div className="mb-6 space-y-3.5">
      {/* Barra principal compacta: Buscador + Ordenar + Botón Filtros */}
      <div
        className="rounded-2xl p-2.5 md:p-3 border shadow-xs transition-colors"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border)',
        }}
      >
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          {/* Buscador */}
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              placeholder="Buscar restaurante, plato o barrio..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/25 transition-all"
              style={inputStyle}
              value={filtros.busqueda}
              onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
            />
            {filtros.busqueda && (
              <button
                onClick={() => setFiltros({ ...filtros, busqueda: '' })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:opacity-75 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Controles derechos: Ordenar + Filtros */}
          <div className="flex gap-2 items-center">
            <div className="relative flex-1 sm:flex-initial">
              <ArrowUpDown
                className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
              />
              <select
                className="w-full sm:w-auto pl-8 pr-3 py-2.5 rounded-xl border text-xs md:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/25 cursor-pointer"
                style={inputStyle}
                value={filtros.ordenar}
                onChange={(e) => setFiltros({ ...filtros, ordenar: e.target.value })}
                aria-label="Ordenar restaurantes"
              >
                <option value="puntuacion">Mejor valorados</option>
                <option value="nombre">Nombre A–Z</option>
                <option value="precio_asc">Precio: menor a mayor</option>
                <option value="precio_desc">Precio: mayor a menor</option>
              </select>
            </div>

            <button
              onClick={() => setShowAdvanced((v) => !v)}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs md:text-sm font-medium transition-all cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  showAdvanced || advancedCount > 0 ? 'var(--accent-soft-bg)' : 'var(--input-bg)',
                borderColor:
                  showAdvanced || advancedCount > 0 ? 'var(--accent-soft-border)' : 'var(--input-border)',
                color:
                  showAdvanced || advancedCount > 0 ? 'var(--accent-soft-text)' : 'var(--text-primary)',
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
              {advancedCount > 0 && (
                <span
                  className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent-solid)', color: '#FFFFFF' }}
                >
                  {advancedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Panel desplegable de filtros avanzados (grid limpio, sin saltos de línea) */}
        {showAdvanced && (
          <div
            className="mt-3 pt-3 border-t grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5"
            style={{ borderColor: 'var(--card-divider)' }}
          >
            <select
              className={selectClass}
              style={inputStyle}
              value={filtros.ciudad}
              onChange={(e) => setFiltros({ ...filtros, ciudad: e.target.value, barrio: '' })}
            >
              <option value="">Todas las ciudades</option>
              {ciudades.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              className={selectClass}
              style={inputStyle}
              value={filtros.tipo_comida}
              onChange={(e) => setFiltros({ ...filtros, tipo_comida: e.target.value, subtipo_comida: '' })}
            >
              <option value="">Tipo de comida</option>
              {tiposComida.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select
              className={selectClass}
              style={inputStyle}
              value={filtros.subtipo_comida}
              onChange={(e) => setFiltros({ ...filtros, subtipo_comida: e.target.value })}
            >
              <option value="">Subtipo</option>
              {subtiposComida.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              className={selectClass}
              style={inputStyle}
              value={filtros.barrio}
              onChange={(e) => setFiltros({ ...filtros, barrio: e.target.value })}
            >
              <option value="">Barrio</option>
              {barrios.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <select
              className={selectClass}
              style={inputStyle}
              value={filtros.precio_categoria}
              onChange={(e) => setFiltros({ ...filtros, precio_categoria: e.target.value })}
            >
              <option value="">Precio</option>
              {['$', '$$', '$$$', '$$$$'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              className={selectClass}
              style={inputStyle}
              value={filtros.puntuacion_min}
              onChange={(e) => setFiltros({ ...filtros, puntuacion_min: e.target.value })}
            >
              <option value="">Puntuación</option>
              <option value="4.5">4.5 o más</option>
              <option value="4">4.0 o más</option>
              <option value="3.5">3.5 o más</option>
              <option value="3">3.0 o más</option>
            </select>
          </div>
        )}
      </div>

      {/* Chips de acceso rápido + estado Visitados/Pendientes + contador */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Selector Todos / Visitados / Pendientes */}
          <div
            className="inline-flex items-center p-0.5 rounded-full border mr-1"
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
              const active = filtros.estadoVisita === id
              return (
                <button
                  key={id}
                  onClick={() => setFiltros((prev) => ({ ...prev, estadoVisita: id }))}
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

          {QUICK_CHIPS.map(({ id, label, icon: Icon }) => {
            const active = filtros.quickChip === id
            return (
              <button
                key={id}
                onClick={() => toggleQuickChip(id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer active:scale-95"
                style={{
                  backgroundColor: active ? 'var(--accent-solid)' : 'var(--card-bg)',
                  borderColor: active ? 'var(--accent-solid)' : 'var(--card-border)',
                  color: active ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.9} />
                <span>{label}</span>
              </button>
            )
          })}

          {hayFiltrosActivos && (
            <button
              onClick={limpiarFiltros}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              <X className="w-3.5 h-3.5" />
              Limpiar
            </button>
          )}
        </div>

        <p className="text-xs font-medium tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {totalFiltrados} de {totalRestaurantes} restaurantes
        </p>
      </div>
    </div>
  )
}

export default Filters
