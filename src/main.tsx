import '@fontsource-variable/plus-jakarta-sans'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ensureDemoData } from './data/repository'
import './index.css'

// First visit: load a demo month so the dashboard isn't empty.
// Live queries pick the rows up as soon as they land, so no need to wait.
ensureDemoData().catch((error: unknown) => console.error('Could not seed demo data', error))

// Ask the browser not to evict our IndexedDB when disk space runs low.
// Without this, "best-effort" storage can be cleared silently.
void navigator.storage?.persist?.()

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
