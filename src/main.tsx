import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

/**
 * KotaU entry point.
 *
 * StrictMode is enabled as required by the web-app-builder skill
 * (strict mode guidelines). This helps catch:
 * - Unexpected side effects in rendering
 * - Deprecated lifecycle methods
 * - Legacy context API usage
 *
 * StrictMode only affects development — no performance impact in production.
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

