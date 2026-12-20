import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Conf from './Conf.jsx'
import './index.css'

const queryParameters = new URLSearchParams(window.location.search)
  const type = queryParameters.get("page")
  const buttonsLayout = queryParameters.get("buttons")
  const game = queryParameters.get("game")

  if(type === "display" && buttonsLayout != null && game != null)
  {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    )
  }
  else
  {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <Conf />
      </React.StrictMode>,
    )
  }
