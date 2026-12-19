import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Conf from './Conf.jsx'
import './index.css'

const queryParameters = new URLSearchParams(window.location.search)
  const type = queryParameters.get("page")
  const buttonsLayout = queryParameters.get("buttons")
  const game = queryParameters.get("game")

  if(type === "display" && buttonsLayout != null && game != null){
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    )
  }
  else if(type === "config") {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <Conf />
      </React.StrictMode>,
    )
  }
  else{
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <p>Must Put '?page=' 'config' or 'display' at the end of url</p>
        <br/>
        <p>Ie: http://127.0.0.1:5173/?page=display</p>
      </React.StrictMode>,
    )
  }
