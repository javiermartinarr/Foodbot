import { useState, useEffect, lazy, Suspense } from 'react'
import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { Compass, MapPin, MessageCircle, Award, RefreshCw, AlertCircle } from 'lucide-react'
import { supabase } from './lib/supabase'
import Explorar from './components/Explorar'
import DarkModeToggle from './components/DarkModeToggle'

const Mapa = lazy(() => import('./components/Mapa'))
const Chat = lazy(() => import('./components/Chat'))
const Destacados = lazy(() => import('./components/Destacados'))

function RouteFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-16 flex items-center justify-center">
      <div
        className="w-7 h-7 border-2 rounded-full animate-spin"
        style={{ borderColor: 'var(--card-border)', borderTopColor: 'var(--accent-solid)' }}
      />
    </div>
  )
}

function App() {
  const [restaurantes, setRestaurantes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchRestaurantes()
  }, [])

  async function fetchRestaurantes() {
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('restaurantes')
      .select('*')
      .eq('activo', true)
      .order('puntuacion', { ascending: false })

    if (fetchError) {
      console.error('Error cargando restaurantes:', fetchError)
      setError('No pudimos cargar los restaurantes. Inténtalo de nuevo.')
    } else {
      setRestaurantes(data || [])
    }
    setLoading(false)
  }

  const pestanas = [
    { id: 'explorar', nombre: 'Explorar', path: '/', icon: Compass },
    { id: 'mapa', nombre: 'Mapa', path: '/mapa', icon: MapPin },
    { id: 'chat', nombre: 'Pregúntame', path: '/chat', icon: MessageCircle },
    { id: 'destacados', nombre: 'Top Picks', path: '/top-picks', icon: Award },
  ]

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: 'var(--bg-page)',
        backgroundImage: 'var(--bg-page-accent)',
      }}
    >
      {/* Header con navegación (misma estructura elegante, refinada) */}
      <header
        className="backdrop-blur-xl sticky top-0 z-40 transition-colors duration-300"
        style={{
          backgroundColor: 'var(--header-bg)',
          borderBottom: '1px solid var(--card-border)',
          boxShadow: 'var(--header-shadow, none)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Fila superior: toggle · marca · contador */}
          <div className="flex items-center justify-between py-3.5 md:py-4">
            <div className="flex-1">
              <DarkModeToggle />
            </div>

            <div className="flex flex-col items-center">
              <h1
                className="font-editorial text-2xl md:text-[28px] font-bold tracking-tight leading-none"
                style={{ color: 'var(--text-primary)' }}
              >
                <span style={{ color: 'var(--accent-solid)' }}>F</span>oodBot
              </h1>
              <p
                className="text-[11px] md:text-xs mt-1 tracking-wide"
                style={{ color: 'var(--text-secondary)' }}
              >
                by Alba and Javi
              </p>
            </div>

            <div className="flex-1 flex items-center justify-end">
              <div
                className="inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: 'var(--pill-neutral-bg)',
                  color: 'var(--text-secondary)'
                }}
              >
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                <span className="hidden sm:inline">{restaurantes.length} restaurantes</span>
                <span className="sm:hidden">{restaurantes.length}</span>
              </div>
            </div>
          </div>

          {/* Navegación por pestañas */}
          <nav className="flex gap-0.5 sm:gap-1.5 md:gap-2 -mb-px justify-between sm:justify-center">
            {pestanas.map(({ id, nombre, path, icon: Icon }) => (
              <NavLink
                key={id}
                to={path}
                end={path === '/'}
                className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 md:px-5 py-2.5 md:py-3 text-[11px] sm:text-xs md:text-sm font-medium transition-all text-center whitespace-nowrap"
                style={({ isActive }) => ({
                  boxShadow: isActive ? 'inset 0 -2px 0 0 var(--accent-solid)' : 'none',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  opacity: isActive ? 1 : 0.78
                })}
              >
                <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" strokeWidth={1.85} />
                <span>{nombre}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Banner de error global si falla Supabase */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-6">
          <div
            className="rounded-2xl p-4 flex items-center justify-between gap-4 border"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--accent-soft-border)',
            }}
          >
            <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-primary)' }}>
              <AlertCircle className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchRestaurantes}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--accent-solid)', color: '#FFFFFF' }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Contenido - Rutas */}
      <main>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Explorar restaurantes={restaurantes} loading={loading} />} />
            <Route path="/r/:slug" element={<Explorar restaurantes={restaurantes} loading={loading} />} />
            <Route path="/mapa" element={<Mapa restaurantes={restaurantes} />} />
            <Route path="/chat" element={<Chat restaurantes={restaurantes} />} />
            <Route path="/top-picks" element={<Destacados restaurantes={restaurantes} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

export default App
