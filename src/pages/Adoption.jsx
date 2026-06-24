import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, ReferenceLine,
} from 'recharts'
import adoption from '../data/adoption.json'
import teams from '../data/teams.json'

const USE_CASE_COLORS = {
  codeCompletion: '#6a8394',
  testGeneration: 'hsl(198, 100%, 34%)',
  codeReview: '#1ea7a7',
  incidentTriage: '#cc8800',
  architectureReview: '#3d8b3d',
}
const USE_CASE_LABELS = {
  codeCompletion: 'Code completion',
  testGeneration: 'Test generation',
  codeReview: 'Code review assist',
  incidentTriage: 'Incident triage',
  architectureReview: 'Architecture / design',
}

const TEAM_COLORS = {
  alpha: 'hsl(198, 100%, 34%)',
  beta: '#1ea7a7',
  gamma: '#cc8800',
  delta: '#3d8b3d',
}

const teamBars = (() => {
  const sprints = teams[0].history.map(h => h.sprint)
  return sprints.map((s, i) => {
    const row = { sprint: `S${s}` }
    teams.forEach(t => { row[t.id] = +(t.history[i].aiAdoption * 100).toFixed(0) })
    return row
  })
})()

export default function Adoption() {
  return (
    <>
      <div className="page-header">
        <h2>Adoption Curve</h2>
        <div className="subtitle">Where adoption is growing — and where resistance is concentrated.</div>
      </div>

      <div className="cmp-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">Adoption Over Time</h3>
        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={adoption.orgWide} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
              <XAxis dataKey="sprint" tick={{ fontSize: 11, fill: '#6a8394' }} tickFormatter={(s) => `S${s}`} />
              <YAxis tick={{ fontSize: 11, fill: '#6a8394' }} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
              <Tooltip formatter={(v) => `${Math.round(v * 100)}%`} labelFormatter={(s) => `Sprint ${s}`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {adoption.annotations.map(a => (
                <ReferenceLine key={a.sprint} x={a.sprint} stroke="#cc8800" strokeDasharray="4 4"
                  label={{ value: a.label, position: 'top', fontSize: 11, fill: '#cc8800' }} />
              ))}
              {Object.keys(USE_CASE_COLORS).map(k => (
                <Area key={k} type="monotone" stackId="1" dataKey={k} name={USE_CASE_LABELS[k]}
                  stroke={USE_CASE_COLORS[k]} fill={USE_CASE_COLORS[k]} fillOpacity={0.75} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="row">
        <div className="cmp-card" style={{ flex: 1 }}>
          <h3 className="card-title">Adoption by Team</h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamBars} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="sprint" tick={{ fontSize: 11, fill: '#6a8394' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6a8394' }} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {teams.map(t => (
                  <Bar key={t.id} dataKey={t.id} name={t.name} fill={TEAM_COLORS[t.id]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cmp-card" style={{ flex: 1 }}>
          <h3 className="card-title">Adoption Blockers</h3>
          <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', marginBottom: 16 }}>
            Source: Q4 engineering pulse survey (n=58)
          </div>
          {adoption.blockers.map(b => (
            <div key={b.label} className="blocker-row">
              <div className="blocker-label">
                <span>{b.label}</span>
                <span style={{ fontWeight: 600 }}>{Math.round(b.pct * 100)}%</span>
              </div>
              <div className="blocker-track">
                <div className="blocker-fill" style={{ width: `${b.pct * 100}%` }} />
              </div>
            </div>
          ))}
          <div className="alert alert-info" style={{ marginTop: 18, marginBottom: 0 }}>
            <span className="alert-icon">ℹ</span>
            <span><strong>Director takeaway:</strong> 73% of resistance is solvable — stack-fit + workflow integration. Not a buy-in problem.</span>
          </div>
        </div>
      </div>
    </>
  )
}
