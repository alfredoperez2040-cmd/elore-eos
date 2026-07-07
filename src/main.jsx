import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CRMProvider } from './context/CRMContext'
import { SOPsProvider } from './context/SOPsContext'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CRMProvider>
      <SOPsProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </SOPsProvider>
    </CRMProvider>
  </React.StrictMode>,
)
