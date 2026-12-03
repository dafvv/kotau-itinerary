import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/plus-jakarta-sans/400.css'
import '@fontsource/plus-jakarta-sans/500.css'
import '@fontsource/plus-jakarta-sans/600.css'
import '@fontsource/plus-jakarta-sans/700.css'
import '@fontsource/lora/500.css'
import '@fontsource/lora/600.css'
import '@fontsource/lora/700.css'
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
