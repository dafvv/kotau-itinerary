import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'allo-font/allo.css'
import './index.css'
import App from './App'

/**
 * KotaU entry point.
 *
 * StrictMode is enabled to catch unexpected side effects, deprecated
 * lifecycle patterns, and legacy context usage during development.
 */
const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error(
    '[KotaU] Root element #root not found. Check your index.html.'
  )
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
)

// Force unregister any old service workers from previous PWA setups
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const registration of registrations) {
        void registration.unregister()
      }
    })
    .catch(() => {})
}
