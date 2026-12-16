import { useState, useMemo, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { UtensilsCrossed } from 'lucide-react'
import Filters from './Filters'
import RestaurantCard from './RestaurantCard'
import RestaurantModal from './RestaurantModal'
import { useFavorites } from '../context/FavoritesContext'

const INITIAL_FILTROS = {
  ciudad: '',
  tipo_comida: '',
  subtipo_comida: '',
  barrio: '',
  precio_categoria: '',
  busqueda: '',
  puntuacion_min: '',
  quickChip: '',
  estadoVisita: 'todos',
  ordenar: 'puntuacion',
}

function Explorar({ restaurantes, loading }) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [selectedRestaurante, setSelectedRestaurante] = useState(null)
  const [filtros, setFiltros] = useState(INITIAL_FILTROS)
  const { favoriteIds } = useFavorites()

  // Si entramos por enlace directo /r/:slug, abrir su ficha automáticamente
  useEffect(() => {
    if (!slug || restaurantes.length === 0) return
    const match = restaurantes.find((r) => r.slug === slug || String(r.id) === slug)
    if (match) {
      setSelectedRestaurante(match)
    }
  }, [slug, restaurantes])

  const handleSelectRestaurante = (restaurante) => {
    setSelectedRestaurante(restaurante)
    if (restaurante?.slug) {
      navigate(`/r/${restaurante.slug}`, { replace: false })
    }
  }

  const handleCloseModal = () => {
    setSelectedRestaurante(null)
    if (slug) {
      navigate('/', { replace: true })
    }
  }

  const limpiarFiltros = () => setFiltros(INITIAL_FILTROS)

  const totalPendientes = useMemo(
    () => restaurantes.filter((r) => r.visitado === false).length,
    [restaurantes]
  )

  const restaurantesFiltrados = useMemo(() => {
    const query = filtros.busqueda.trim().toLowerCase()

    return restaurantes
      .filter((r) => {
        // Estado de visita (Visitados / Pendientes)
        if (filtros.estadoVisita === 'visitados' && r.visitado === false) return false
        if (filtros.estadoVisita === 'pendientes' && r.visitado !== false) return false

        if (filtros.ciudad && r.ciudad !== filtros.ciudad) return false
        if (filtros.tipo_comida && r.tipo_comida !== filtros.tipo_comida) return false
        if (filtros.subtipo_comida && r.subtipo_comida !== filtros.subtipo_comida) return false
        if (filtros.barrio && r.barrio !== filtros.barrio) return false
        if (filtros.precio_categoria && r.precio_categoria !== filtros.precio_categoria) return false
        if (filtros.puntuacion_min && (r.puntuacion || 0) < parseFloat(filtros.puntuacion_min)) return false

        // Quick chips (normalizando tildes para cubrir Romantico / Romántico, etc.)
        const norm = (s) =>
          String(s || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')

        if (filtros.quickChip === 'mis_favoritos' && !favoriteIds.includes(r.id)) return false
        if (filtros.quickChip === 'destacado' && !r.destacado) return false
        if (filtros.quickChip === 'score40' && (r.puntuacion || 0) < 4.0) return false
        if (filtros.quickChip === 'cita' && !r.mejor_para?.some((m) => norm(m) === 'cita')) return false
        if (filtros.quickChip === 'amigos' && !r.mejor_para?.some((m) => norm(m) === 'amigos')) return false
        if (filtros.quickChip === 'familia' && !r.mejor_para?.some((m) => norm(m) === 'familia')) return false
        if (filtros.quickChip === 'terraza' && !r.tags?.some((t) => norm(t) === 'terraza')) return false

        // Búsqueda ampliada: nombre, barrio, tipo, subtipo, plato recomendado
        if (query) {
          const haystack = [
            r.nombre,
            r.barrio,
            r.tipo_comida,
            r.subtipo_comida,
            r.plato_recomendado,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          if (!haystack.includes(query)) return false
        }

        return true
      })
      .sort((a, b) => {
        switch (filtros.ordenar) {
          case 'puntuacion':
            return (b.puntuacion || 0) - (a.puntuacion || 0)
          case 'nombre':
            return a.nombre.localeCompare(b.nombre)
          case 'precio_asc':
            return (a.precio_min || 999) - (b.precio_min || 999)
          case 'precio_desc':
            return (b.precio_max || b.precio_min || 0) - (a.precio_max || a.precio_min || 0)
          default:
            return 0
        }
      })
  }, [restaurantes, filtros, favoriteIds])

  const ciudades = useMemo(
    () => [...new Set(restaurantes.map((r) => r.ciudad))].filter(Boolean).sort(),
    [restaurantes]
  )
  const tiposComida = useMemo(
    () => [...new Set(restaurantes.map((r) => r.tipo_comida))].filter(Boolean).sort(),
    [restaurantes]
  )
  const subtiposComida = useMemo(
    () =>
      [
        ...new Set(
          restaurantes
            .filter((r) => !filtros.tipo_comida || r.tipo_comida === filtros.tipo_comida)
            .map((r) => r.subtipo_comida)
        ),
      ]
        .filter(Boolean)
        .sort(),
    [restaurantes, filtros.tipo_comida]
  )
  const barrios = useMemo(
    () =>
      [
        ...new Set(
          restaurantes
            .filter((r) => !filtros.ciudad || r.ciudad === filtros.ciudad)
            .map((r) => r.barrio)
        ),
      ]
        .filter(Boolean)
        .sort(),
    [restaurantes, filtros.ciudad]
  )

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
      <Filters
        filtros={filtros}
        setFiltros={setFiltros}
        limpiarFiltros={limpiarFiltros}
        ciudades={ciudades}
        tiposComida={tiposComida}
        subtiposComida={subtiposComida}
        barrios={barrios}
        totalFiltrados={restaurantesFiltrados.length}
        totalRestaurantes={restaurantes.length}
        totalPendientes={totalPendientes}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-56 rounded-2xl border animate-pulse"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--card-border)',
              }}
            />
          ))}
        </div>
      ) : restaurantesFiltrados.length === 0 ? (
        <div
          className="text-center py-16 px-6 rounded-3xl border"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div
            className="w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: 'var(--pill-neutral-bg)', color: 'var(--text-secondary)' }}
          >
            <UtensilsCrossed className="w-6 h-6" strokeWidth={1.6} />
          </div>
          <p className="font-editorial text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            Sin resultados con esos filtros
          </p>
          <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
            Prueba a ajustar la búsqueda o quitar algún filtro activo.
          </p>
          <button
            onClick={limpiarFiltros}
            className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-solid)', color: '#FFFFFF' }}
          >
            Ver todos los restaurantes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {restaurantesFiltrados.map((restaurante) => (
            <RestaurantCard
              key={restaurante.id}
              restaurante={restaurante}
              onSelect={handleSelectRestaurante}
            />
          ))}
        </div>
      )}

      <RestaurantModal
        restaurante={selectedRestaurante}
        onClose={handleCloseModal}
      />
    </div>
  )
}

export default Explorar
