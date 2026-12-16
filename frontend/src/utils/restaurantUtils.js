// Utilidades compartidas de restaurantes: puntuaciones, precios, recomendaciones

export function getScoreStyles(score) {
  if (!score) {
    return {
      className: 'bg-stone-500/12 text-stone-600 dark:text-stone-300 border-stone-500/25',
      pinColor: '#9CA3AF',
    }
  }
  if (score >= 4.5) {
    return {
      className: 'bg-emerald-600/12 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300 border-emerald-600/25 dark:border-emerald-400/25',
      pinColor: '#10B981',
    }
  }
  if (score >= 4.0) {
    return {
      className: 'bg-lime-600/12 text-lime-800 dark:bg-lime-400/15 dark:text-lime-300 border-lime-600/25 dark:border-lime-400/25',
      pinColor: '#84CC16',
    }
  }
  if (score >= 3.5) {
    return {
      className: 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300 border-amber-500/30 dark:border-amber-400/25',
      pinColor: '#F59E0B',
    }
  }
  return {
    className: 'bg-orange-500/15 text-orange-800 dark:text-orange-400/15 dark:text-orange-300 border-orange-500/30 dark:border-orange-400/25',
    pinColor: '#F97316',
  }
}

export function formatPriceRange(restaurante) {
  const { precio_categoria, precio_min, precio_max } = restaurante
  if (!precio_categoria && !precio_min && !precio_max) return null

  let range = ''
  if (precio_min && precio_max) {
    range = precio_min === precio_max ? `~${precio_min}€` : `${precio_min}–${precio_max}€`
  } else if (precio_min) {
    range = `desde ${precio_min}€`
  } else if (precio_max) {
    range = `hasta ${precio_max}€`
  }

  if (precio_categoria && range) return `${precio_categoria} · ${range}`
  return precio_categoria || range
}

export function hasValidRecommendation(text) {
  if (!text) return false
  const cleaned = text.trim()
  return cleaned.length > 1 && cleaned !== '-' && cleaned !== '—' && cleaned.toLowerCase() !== 'n/a'
}

export function parseRecommendedDishes(text) {
  if (!hasValidRecommendation(text)) return []
  const cleaned = text.trim()
  // Prioriza separadores explícitos (/, |, ;, saltos de línea); si no hay, divide por comas
  const hasExplicitSep = /[\/|;\n]/.test(cleaned)
  const parts = hasExplicitSep ? cleaned.split(/[\/|;\n]+/) : cleaned.split(/,+/)
  return parts.map((p) => p.trim()).filter((p) => p.length > 0 && p !== '-')
}

export function capitalizeLabel(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}
