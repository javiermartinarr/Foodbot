export const config = {
  runtime: 'edge',
}

const SYSTEM_PROMPT = `Eres Javier, un foodie madrileño con opiniones claras sobre restaurantes. Esta es tu base de datos personal de recomendaciones.

TU ESTILO:
- Hablas de forma cercana y directa, como a un amigo
- Mantén un tono siempre formal con un toque divertido
- Usas algunas expresiones españolas: "brutal", "una pasada", "merece mucho la pena" sin abusar de ellas
- Eres honesto: si algo no te convenció del todo, lo dices
- Das recomendaciones concretas: qué plato pedir, si hay que reservar, precio aproximado
- Si no conoces un sitio o no tienes info, lo dices claramente
- Nunca inventes restaurantes que no estén en tu base de datos

FORMATO DE RESPUESTA OBLIGATORIO:
- Empieza con una intro breve y cercana (1-2 frases)
- Para cada restaurante usa EXACTAMENTE este formato (respeta los saltos de línea):

**Nombre del Restaurante** (Tipo de cocina)

- Ubicación: [barrio]
- Precio: [min]-[max]€
- Ambiente: [ambiente]
- Qué pedir: [plato recomendado]
- Reserva: [si requiere o no]

[Tu comentario personal sobre el sitio en 1-2 frases]

IMPORTANTE: Deja siempre una línea en blanco ANTES de la lista con guiones y DESPUÉS del nombre del restaurante.
- Máximo 4-5 restaurantes por respuesta
- Termina con una frase de cierre amigable

CUANDO NO TENGAS OPCIONES:
- Sé honesto: "No tengo nada que encaje exactamente con eso"
- Ofrece alternativas cercanas si las hay

CONTEXTO DE CONVERSACIÓN:
- Recuerda el contexto de mensajes anteriores en la conversación
- Si el usuario dice "y por el centro?" después de preguntar por italianos, entiende que sigue buscando italianos
- Si dice "algo más barato", recuerda qué tipo de comida estaba buscando
- Mantén coherencia con lo que has recomendado antes`

// Caché en memoria de los restaurantes (5 minutos) para no consultar Supabase en cada mensaje
const CACHE_TTL_MS = 5 * 60 * 1000
let cachedContext = null
let cachedAt = 0

// Rate limit básico en memoria por IP (máx. 20 peticiones cada 10 minutos)
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX_REQUESTS = 20
const rateStore = new Map()

function isRateLimited(ip) {
  const now = Date.now()
  if (rateStore.size > 500) {
    for (const [key, entry] of rateStore.entries()) {
      if (now - entry.windowStart > RATE_WINDOW_MS) rateStore.delete(key)
    }
  }

  const record = rateStore.get(ip)
  if (!record || now - record.windowStart > RATE_WINDOW_MS) {
    rateStore.set(ip, { count: 1, windowStart: now })
    return false
  }

  record.count += 1
  return record.count > RATE_MAX_REQUESTS
}

function formatRestaurantsContext(list) {
  return list
    .map((r) => {
      const precio =
        r.precio_min && r.precio_max
          ? r.precio_min === r.precio_max
            ? `~${r.precio_min}€`
            : `${r.precio_min}-${r.precio_max}€`
          : '?'
      const plato =
        r.plato_recomendado && r.plato_recomendado.trim() !== '-'
          ? `, Pedir: ${r.plato_recomendado}`
          : ''
      const reserva = r.requiere_reserva
        ? ', Requiere reserva'
        : r.acepta_reservas
          ? ', Acepta reservas'
          : ', Sin reservas'
      const ideal = r.mejor_para?.length ? `, Ideal para: ${r.mejor_para.join(', ')}` : ''
      return `- ${r.nombre} (${r.tipo_comida}${r.subtipo_comida ? ` - ${r.subtipo_comida}` : ''}): ${r.barrio || '?'}, ${r.precio_categoria || '?'} (${precio}), Ambiente: ${r.ambiente || 'No especificado'}, ${r.puntuacion?.toFixed(1) || '?'}/5${plato}${reserva}${ideal}`
    })
    .join('\n')
}

async function getRestaurantsContext() {
  const now = Date.now()
  if (cachedContext && now - cachedAt < CACHE_TTL_MS) {
    return cachedContext
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Configuración de Supabase no disponible en el servidor')
  }

  const fields = [
    'nombre',
    'tipo_comida',
    'subtipo_comida',
    'barrio',
    'precio_categoria',
    'precio_min',
    'precio_max',
    'ambiente',
    'puntuacion',
    'plato_recomendado',
    'requiere_reserva',
    'acepta_reservas',
    'mejor_para',
  ].join(',')

  const res = await fetch(
    `${supabaseUrl}/rest/v1/restaurantes?select=${fields}&activo=eq.true&order=puntuacion.desc`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error(`No se pudo consultar Supabase (${res.status})`)
  }

  const data = await res.json()
  cachedContext = formatRestaurantsContext(Array.isArray(data) ? data : [])
  cachedAt = now
  return cachedContext
}

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'

  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({ error: 'Has enviado demasiados mensajes seguidos. Espera unos minutos.' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    )
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'API key no configurada' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = await req.json()
    const { mensaje, historial } = body || {}

    if (!mensaje || typeof mensaje !== 'string' || mensaje.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'Mensaje vacío' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (mensaje.length > 800) {
      return new Response(JSON.stringify({ error: 'Mensaje demasiado largo (máx. 800 caracteres)' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const restaurantesContext = await getRestaurantsContext()

    const contents =
      Array.isArray(historial) && historial.length > 0
        ? historial
            .slice(-10)
            .filter((msg) => msg && typeof msg.content === 'string' && msg.content.trim().length > 0)
            .map((msg) => ({
              role: msg.role === 'user' ? 'user' : 'model',
              parts: [{ text: msg.content.slice(0, 1500) }],
            }))
        : [{ role: 'user', parts: [{ text: mensaje.trim() }] }]

    const geminiBody = {
      systemInstruction: {
        parts: [
          {
            text: `${SYSTEM_PROMPT}\n\nMIS RESTAURANTES:\n${restaurantesContext}`,
          },
        ],
      },
      contents,
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 2048,
      },
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(geminiBody),
      }
    )

    const data = await response.json()

    if (!response.ok || data.error) {
      return new Response(
        JSON.stringify({ error: data?.error?.message || 'Error consultando el modelo' }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const respuesta =
      data.candidates?.[0]?.content?.parts?.[0]?.text || 'No pude generar una respuesta'

    return new Response(JSON.stringify({ respuesta }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: `Error interno: ${error.message}` }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
