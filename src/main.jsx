import React from 'react'
import ReactDOM from 'react-dom/client'
import Rutas from './Rutas.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import { PacienteProvider } from './PacienteContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PacienteProvider>
      <Rutas />
    </PacienteProvider>
  </React.StrictMode>
)