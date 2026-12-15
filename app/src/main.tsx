import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fuentes.css'
import App from './App.tsx'
import { adelantar } from './adelanto'

// If we publish a new version while the page is open, the old chunks no longer exist:
// it reloads once to bring the new version instead of staying blank.
window.addEventListener('vite:preloadError', (e) => {
  if (sessionStorage.getItem('umbral-recargada')) return
  sessionStorage.setItem('umbral-recargada', '1')
  e.preventDefault()
  location.reload()
})
window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('umbral-recargada'), 10_000))

// The first screen's data starts loading now, in parallel with that screen's code.
adelantar()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
