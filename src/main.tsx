import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Carlito — a free, metric-compatible clone of Calibri (regular + bold, + italics)
import '@fontsource/carlito/latin-400.css'
import '@fontsource/carlito/latin-700.css'
import '@fontsource/carlito/latin-400-italic.css'
import '@fontsource/carlito/latin-700-italic.css'
import './styles/index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
