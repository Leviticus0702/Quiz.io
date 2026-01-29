import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.scss'
import App from './App.jsx'
import { ThemeProvider } from './hooks/useTheme'
import { BrowserRouter } from 'react-router-dom'
import { CursorProvider } from './contexts/CursorContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <CursorProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </CursorProvider>
    </ThemeProvider>
  </StrictMode>,
)
