import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import {
  Sparkles,
  RotateCcw,
  Send,
  Star,
  MapPin,
  ArrowUpRight
} from 'lucide-react'
import RestaurantModal from './RestaurantModal'
import { formatPriceRange } from '../utils/restaurantUtils'

const STORAGE_KEY = 'foodbot-chat-history'

const MENSAJE_INICIAL = {
  tipo: 'bot',
  texto:
    'Hola, soy Javi, tu guía gastronómico por Madrid. Pregúntame dónde cenar, qué pedir, sitios para una cita o un buen italiano por tu zona.',
}

const SUGERENCIAS = [
  '¿Dónde como bien por Chamartín?',
  'Recomiéndame un buen italiano',
  'Un sitio especial para una cita',
  '¿Dónde puedo ir sin reservar?',
]

// Detecta qué restaurantes de la base de datos aparecen mencionados en una respuesta
function findMentionedRestaurants(texto, restaurantes) {
  if (!texto || !restaurantes?.length) return []
  const lower = texto.toLowerCase()
  return restaurantes
    .filter((r) => r.nombre && r.nombre.length > 2 && lower.includes(r.nombre.toLowerCase()))
    .slice(0, 5)
}

function Chat({ restaurantes }) {
  const [mensajes, setMensajes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch (e) {
      console.error('Error cargando historial:', e)
    }
    return [MENSAJE_INICIAL]
  })

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedRestaurante, setSelectedRestaurante] = useState(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mensajes))
    } catch (e) {
      console.error('Error guardando historial:', e)
    }
  }, [mensajes])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, loading])

  const limpiarChat = () => {
    setMensajes([MENSAJE_INICIAL])
    localStorage.removeItem(STORAGE_KEY)
  }

  const enviarMensaje = async (e, textoDirecto) => {
    if (e) e.preventDefault()
    const mensajeUsuario = (textoDirecto ?? input).trim()
    if (!mensajeUsuario || loading) return

    setInput('')
    const nuevosMensajes = [...mensajes, { tipo: 'user', texto: mensajeUsuario }]
    setMensajes(nuevosMensajes)
    setLoading(true)

    try {
      const historialParaLLM = nuevosMensajes.slice(1).map((m) => ({
        role: m.tipo === 'user' ? 'user' : 'assistant',
        content: m.texto,
      }))

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje: mensajeUsuario,
          historial: historialParaLLM,
        }),
      })

      if (!response.ok) {
        let errMsg = `Error ${response.status}`
        try {
          const errData = await response.json()
          if (errData?.error) errMsg = errData.error
        } catch {
          // respuesta no JSON
        }
        throw new Error(errMsg)
      }

      const data = await response.json()
      if (data.error) throw new Error(data.error)

      setMensajes((prev) => [...prev, { tipo: 'bot', texto: data.respuesta }])
    } catch (error) {
      console.error('Error en chat:', error)
      setMensajes((prev) => [
        ...prev,
        {
          tipo: 'bot',
          texto: `No pude conectar con el asistente ahora mismo (${error.message}). Inténtalo de nuevo en unos segundos.`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const hayConversacion = mensajes.length > 1

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 md:py-8">
      <div
        className="rounded-3xl shadow-sm border overflow-hidden flex flex-col transition-colors duration-300"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border)',
          height: '72vh',
        }}
      >
        {/* Header del chat */}
        <div
          className="border-b px-5 md:px-6 py-4 flex justify-between items-center gap-3"
          style={{
            borderColor: 'var(--card-divider)',
            backgroundColor: 'var(--card-elevated)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft-bg)',
                borderColor: 'var(--accent-soft-border)',
                color: 'var(--accent)',
              }}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                className="font-editorial font-bold text-base leading-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                <span style={{ color: 'var(--accent-solid)' }}>F</span>oodBot
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                Pregúntame · {restaurantes.length} sitios
              </p>
            </div>
          </div>

          {hayConversacion && (
            <button
              onClick={limpiarChat}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border transition-opacity hover:opacity-80 cursor-pointer flex-shrink-0"
              style={{
                backgroundColor: 'var(--card-bg)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--card-border)',
              }}
              title="Iniciar nueva conversación"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nueva conversación</span>
            </button>
          )}
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-4">
          {mensajes.map((msg, idx) => {
            const isUser = msg.tipo === 'user'
            const mentioned = !isUser && idx > 0 ? findMentionedRestaurants(msg.texto, restaurantes) : []

            return (
              <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[88%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    isUser ? 'rounded-br-md' : 'rounded-bl-md border'
                  }`}
                  style={
                    isUser
                      ? { backgroundColor: 'var(--accent-solid)', color: '#FFFFFF' }
                      : {
                          backgroundColor: 'var(--card-elevated)',
                          borderColor: 'var(--card-border)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  <div
                    className={
                      !isUser
                        ? '[&_strong]:font-semibold [&_ul]:my-2 [&_ul]:ml-4 [&_li]:mb-1 [&_li]:list-disc [&_p+p]:mt-2'
                        : ''
                    }
                  >
                    <ReactMarkdown>{msg.texto}</ReactMarkdown>
                  </div>
                </div>

                {/* Tarjetas clicables de restaurantes mencionados por el bot */}
                {mentioned.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 max-w-[88%]">
                    {mentioned.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setSelectedRestaurante(r)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--card-bg)',
                          borderColor: 'var(--accent-soft-border)',
                        }}
                      >
                        <div>
                          <p
                            className="text-xs font-semibold leading-tight"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {r.nombre}
                          </p>
                          <p
                            className="text-[11px] flex items-center gap-1.5 mt-0.5"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <span className="inline-flex items-center gap-0.5">
                              <Star className="w-2.5 h-2.5 fill-current" style={{ color: 'var(--accent)' }} />
                              {r.puntuacion?.toFixed(1) || '—'}
                            </span>
                            {r.barrio && (
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="w-2.5 h-2.5" />
                                {r.barrio}
                              </span>
                            )}
                            {formatPriceRange(r) && <span>· {r.precio_categoria}</span>}
                          </p>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          {loading && (
            <div className="flex justify-start">
              <div
                className="px-4 py-3 rounded-2xl rounded-bl-md border"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--card-border)',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: 'var(--accent)', animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: 'var(--accent)', animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: 'var(--accent)', animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Sugerencias iniciales */}
        {!hayConversacion && (
          <div className="px-5 md:px-6 pb-4">
            <p className="text-[11px] font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
              Prueba a preguntar
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => enviarMensaje(null, sug)}
                  className="text-xs px-3 py-1.5 rounded-full border transition-all hover:opacity-85 active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--card-elevated)',
                    color: 'var(--text-secondary)',
                    borderColor: 'var(--card-border)',
                  }}
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={enviarMensaje}
          className="border-t p-3.5 md:p-4"
          style={{ borderColor: 'var(--card-divider)' }}
        >
          <div className="flex gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta..."
              disabled={loading}
              className="flex-1 px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/25 transition-all disabled:opacity-50"
              style={{
                backgroundColor: 'var(--input-bg)',
                borderColor: 'var(--input-border)',
                color: 'var(--input-text)',
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-white rounded-xl text-sm font-semibold hover:opacity-90 active:scale-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              style={{ backgroundColor: 'var(--accent-solid)' }}
            >
              <span>Enviar</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>

      <RestaurantModal
        restaurante={selectedRestaurante}
        onClose={() => setSelectedRestaurante(null)}
      />
    </div>
  )
}

export default Chat
