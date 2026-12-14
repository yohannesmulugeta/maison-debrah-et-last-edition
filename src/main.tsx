import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import { publicPath } from './public-routes'
import App from './App'
import './styles.css'
import './collection-cover.css'

// GitHub Pages project copies keep hash links; the main-domain build uses normal URLs.
const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter
if (Router === BrowserRouter) {
  const current = new URL(window.location.href)
  const hashRoute = /^#\/(?!\/)[^\\]*$/.test(current.hash) && current.pathname === '/'
  const legacy = hashRoute ? new URL(current.hash.slice(1), current.origin) : current
  const path = publicPath(legacy.pathname)
  if (hashRoute || path !== current.pathname) {
    history.replaceState(history.state, '', path + (legacy.search || current.search) + (hashRoute ? legacy.hash : current.hash))
  }
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
)
