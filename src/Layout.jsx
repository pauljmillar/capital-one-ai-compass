import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 4,
            background: '#fff', color: 'var(--cds-global-color-blue-700)',
            display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 14
          }}>C1</div>
          <h1>Engineering AI Productivity Compass</h1>
        </div>
        <div className="header-controls">
          <select defaultValue="all">
            <option value="all">All Teams</option>
            <option value="alpha">Team Alpha</option>
            <option value="beta">Team Beta</option>
            <option value="gamma">Team Gamma</option>
            <option value="delta">Team Delta</option>
          </select>
          <select defaultValue="6m">
            <option value="1s">Last sprint</option>
            <option value="3m">Last 3 months</option>
            <option value="6m">Last 6 months</option>
            <option value="1y">Last year</option>
          </select>
          <button type="button">Export</button>
        </div>
      </header>
      <div className="app-body">
        <nav className="app-sidenav">
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/team/alpha">Teams</NavLink>
          <NavLink to="/roi">AI ROI</NavLink>
          <NavLink to="/adoption">Adoption</NavLink>
        </nav>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
