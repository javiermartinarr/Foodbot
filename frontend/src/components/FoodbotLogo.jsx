// Loader editorial animado de Foodbot: aro con 4 tonos cálidos + monograma FB + expansión a FoodBot

export function FoodbotLoader() {
  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* Rueda de carga más grande con el monograma FB superpuesto dentro */}
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
        <svg
          className="w-20 h-20 foodbot-ring-spin"
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="40"
            cy="40"
            r="35"
            stroke="var(--card-border)"
            strokeWidth="3"
          />
          <circle
            cx="40"
            cy="40"
            r="35"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="54 170"
            className="foodbot-ring-arc"
          />
        </svg>

        {/* Monograma FB superpuesto dentro del aro */}
        <span className="absolute inset-0 flex items-center justify-center font-editorial font-bold text-2xl tracking-[-0.18em] pr-1">
          <span style={{ color: 'var(--accent-solid)' }}>F</span>
          <span style={{ color: 'var(--text-primary)' }}>B</span>
        </span>
      </div>

      {/* Expansión limpia F + B → FoodBot */}
      <div
        className="font-editorial font-bold text-4xl tracking-tight inline-flex items-baseline justify-center h-11"
        aria-label="Foodbot"
      >
        <span
          className="foodbot-letter-f inline-block"
          style={{ color: 'var(--accent-solid)' }}
        >
          F
        </span>
        <span
          className="foodbot-expand-ood inline-block overflow-hidden align-bottom whitespace-nowrap"
          style={{ color: 'var(--text-primary)' }}
        >
          ood
        </span>
        <span
          className="foodbot-letter-b inline-block"
          style={{ color: 'var(--text-primary)' }}
        >
          B
        </span>
        <span
          className="foodbot-expand-ot inline-block overflow-hidden align-bottom whitespace-nowrap"
          style={{ color: 'var(--text-primary)' }}
        >
          ot
        </span>
      </div>
    </div>
  )
}
