import { useState, useLayoutEffect } from 'react'
import { Sun, Moon } from 'lucide-react'

function DarkModeToggle() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      const saved = localStorage.getItem('darkMode')
      if (saved !== null) return JSON.parse(saved)
    } catch (e) {
      console.warn('Error reading darkMode:', e)
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useLayoutEffect(() => {
    const html = document.documentElement
    if (darkMode) {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }
    try {
      localStorage.setItem('darkMode', JSON.stringify(darkMode))
    } catch (e) {
      console.warn('Error saving darkMode:', e)
    }
  }, [darkMode])

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="relative flex items-center w-14 h-8 rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 cursor-pointer"
      style={{
        backgroundColor: darkMode ? '#2C2925' : '#F3EDE4',
        border: '1.5px solid var(--accent-soft-border)'
      }}
      aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
    >
      <span
        className="absolute w-6 h-6 rounded-full shadow-sm transition-all duration-300 flex items-center justify-center"
        style={{
          backgroundColor: darkMode ? '#181715' : '#FFFFFF',
          color: darkMode ? '#E68A2E' : '#D97706',
          left: darkMode ? 'calc(100% - 27px)' : '3px'
        }}
      >
        {darkMode ? <Moon className="w-3.5 h-3.5" strokeWidth={2} /> : <Sun className="w-3.5 h-3.5" strokeWidth={2} />}
      </span>
    </button>
  )
}

export default DarkModeToggle
