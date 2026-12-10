import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { BlogProvider } from './context/BlogContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <BlogProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BlogProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
