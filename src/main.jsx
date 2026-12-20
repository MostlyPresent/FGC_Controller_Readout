import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Conf from './Conf.jsx'
import './index.css'
import { createTheme, ThemeProvider } from '@mui/material/styles'

// MUI components (buttons, dropdowns, tables) use the same font as the rest of the page
const theme = createTheme({
  typography: {
    fontFamily: 'system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
})

const queryParameters = new URLSearchParams(window.location.search)
  const type = queryParameters.get("page")
  const buttonsLayout = queryParameters.get("buttons")
  const game = queryParameters.get("game")

  if(type === "display" && buttonsLayout != null && game != null)
  {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <ThemeProvider theme={theme}><App /></ThemeProvider>
      </React.StrictMode>,
    )
  }
  else
  {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <ThemeProvider theme={theme}><Conf /></ThemeProvider>
      </React.StrictMode>,
    )
  }
