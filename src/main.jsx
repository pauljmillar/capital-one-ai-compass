import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import './styles/globals.css'
import Layout from './Layout.jsx'
import Overview from './pages/Overview.jsx'
import TeamDetail from './pages/TeamDetail.jsx'
import Roi from './pages/Roi.jsx'
import Adoption from './pages/Adoption.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/team/:teamId" element={<TeamDetail />} />
          <Route path="/roi" element={<Roi />} />
          <Route path="/adoption" element={<Adoption />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
)
