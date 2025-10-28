import React from 'react'
import ReactDOM from 'react-dom/client'
import BlockedApp from './components/BlockedApp'
import './index.css'

ReactDOM.createRoot(document.getElementById('blocked-root')!).render(
  <React.StrictMode>
    <BlockedApp />
  </React.StrictMode>,
)
