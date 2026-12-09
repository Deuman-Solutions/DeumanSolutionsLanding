import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DeumanSolutionApp } from './app/DeumanSolutionApp'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DeumanSolutionApp />
  </StrictMode>,
)

// Sentry (~89 KB comprimido) se carga cuando la página ya terminó de cargar,
// para no retrasar lo que el usuario ve primero.
function loadSentry() {
  const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
  idle(() => void import('./sentry'))
}
if (document.readyState === 'complete') loadSentry()
else window.addEventListener('load', loadSentry, { once: true })
