import { useNavigate } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, PieChart, Pie, Cell, Legend
} from 'recharts'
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

function StatCard({ label, big, suffix, trendLabel, trendClass, sub }) {
  return (
    <div className="cmp-card" style={{ flex: 1 }}>
      <div className="cmp-label">{label}</div>
      <div className="cmp-big-number" style={{ marginTop: 8 }}>
        {big}{suffix && <span style={{ fontSize: '1rem', marginLeft: 2 }}>{suffix}</span>}
      </div>
      <div className={trendClass} style={{ fontSize: 'var(--font-body)', marginTop: 8 }}>{trendLabel}</div>
      {sub && <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

const trendSeries = Array.from({ length: 12 }, (_, i) => {
  const sprint = 13 + i
  // synthetic series: "with AI" drops, "without AI" stays flat-ish
  const baselineNoAi = 8.0 + Math.sin(i / 2) * 0.4
  const withAi = sprint < 17
    ? 7.9 + Math.sin(i / 2) * 0.4
    : Math.max(4.1, 7.9 - (sprint - 16) * 0.5)
  return {
    sprint: `S${sprint}`,
    withAi: +withAi.toFixed(2),
    withoutAi: +baselineNoAi.toFixed(2),
  }
})

const usageBreakdown = (() => {
  // weighted average across teams
  const total = { codeCompletion: 0, testGeneration: 0, codeReview: 0, incidentTriage: 0, architectureReview: 0 }
  let engTotal = 0
  teams.forEach(t => {
    engTotal += t.engineers
    Object.keys(total).forEach(k => { total[k] += t.currentSprint.aiUsage[k] * t.engineers })
  })
  return Object.entries(total).map(([k, v]) => ({
    name: USE_CASE_LABELS[k],
    key: k,
    value: +(v / engTotal).toFixed(3),
  }))
})()

const beyondCompletion = Math.round(
  usageBreakdown.filter(s => s.key !== 'codeCompletion').reduce((a, b) => a + b.value, 0) * 100
)

export default function Overview() {
  const navigate = useNavigate()

  const totalEng = teams.reduce((a, t) => a + t.engineers, 0)
  const adoptionAvg = teams.reduce((a, t) => a + t.currentSprint.aiAdoption * t.engineers, 0) / totalEng
  const cycleAvg = teams.reduce((a, t) => a + t.currentSprint.prCycleTimeHours * t.engineers, 0) / totalEng
  const deployAvg = teams.reduce((a, t) => a + t.currentSprint.deployFrequency, 0) / teams.length
  const reworkAvg = teams.reduce((a, t) => a + t.currentSprint.reworkRate * t.engineers, 0) / totalEng

  return (
    <>
      <div className="page-header">
        <h2>Overview</h2>
        <div className="subtitle">Sprint 24 · 4 teams · {totalEng} engineers</div>
      </div>

      <div className="row">
        <StatCard
          label="AI Adoption Rate"
          big={Math.round(adoptionAvg * 100)}
          suffix="%"
          trendClass="cmp-trend-up"
          trendLabel="↑ 12 pts vs. last sprint"
          sub={`Across ${teams.length} teams · ${totalEng} engineers`}
        />
        <StatCard
          label="Avg PR Cycle Time"
          big={cycleAvg.toFixed(1)}
          suffix="h"
          trendClass="cmp-trend-up"
          trendLabel="↓ 18% vs. last sprint"
          sub="Open → merge"
        />
        <StatCard
          label="Deployment Frequency"
          big={deployAvg.toFixed(1)}
          suffix="/wk"
          trendClass="cmp-trend-up"
          trendLabel="↑ 9% vs. last sprint"
          sub="Per team, per week"
        />
        <StatCard
          label="Rework Rate"
          big={(reworkAvg * 100).toFixed(0)}
          suffix="%"
          trendClass="cmp-trend-down"
          trendLabel="↑ 1.4 pts vs. last sprint"
          sub="PRs w/ 'fix-' or revert"
        />
      </div>

      <div className="row" style={{ alignItems: 'stretch' }}>
        <div className="cmp-card" style={{ flex: 6 }}>
          <h3 className="card-title">PR Cycle Time: Before vs. After AI Tooling</h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendSeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="sprint" tick={{ fontSize: 11, fill: '#6a8394' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6a8394' }} unit="h" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine x="S17" stroke="#cc8800" strokeDasharray="4 4" label={{ value: 'AI rollout', position: 'top', fontSize: 11, fill: '#cc8800' }} />
                <Line type="monotone" dataKey="withAi" name="With AI assist" stroke="#0065AB" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="withoutAi" name="Without AI assist" stroke="#6a8394" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cmp-card" style={{ flex: 4 }}>
          <h3 className="card-title">AI Usage Breakdown</h3>
          <div style={{ height: 240, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={usageBreakdown} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="85%" paddingAngle={1}>
                  {usageBreakdown.map((s) => <Cell key={s.key} fill={USE_CASE_COLORS[s.key]} />)}
                </Pie>
                <Tooltip formatter={(v) => `${Math.round(v * 100)}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              textAlign: 'center', pointerEvents: 'none'
            }}>
              <div style={{ fontSize: 11, color: 'var(--cds-global-typography-color-300)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Beyond completion</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--cds-global-color-blue-700)' }}>{beyondCompletion}%</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 8, fontSize: 11 }}>
            {usageBreakdown.map(s => (
              <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, background: USE_CASE_COLORS[s.key], display: 'inline-block', borderRadius: 2 }} />
                <span style={{ color: 'var(--cds-global-typography-color-400)' }}>{s.name}</span>
                <span style={{ marginLeft: 'auto', fontWeight: 600 }}>{Math.round(s.value * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="cmp-card">
        <h3 className="card-title">Team Health</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Team</th>
              <th>Engineers</th>
              <th>AI Adoption</th>
              <th>PR Cycle Time</th>
              <th>Deploy Freq</th>
              <th>Rework Rate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {teams.map(t => {
              const pct = Math.round(t.currentSprint.aiAdoption * 100)
              const cycleDelta = t.currentSprint.prCycleTimeDelta
              const cycleArrow = cycleDelta < 0 ? '↓' : cycleDelta > 0 ? '↑' : '·'
              const cycleClass = cycleDelta < 0 ? 'cmp-trend-up' : cycleDelta > 0 ? 'cmp-trend-down' : 'cmp-trend-flat'
              const statusLabel = t.status === 'healthy' ? 'Healthy' : t.status === 'watch' ? 'Watch' : 'At Risk'
              return (
                <tr key={t.id} className="clickable" onClick={() => navigate(`/team/${t.id}`)}>
                  <td style={{ fontWeight: 600 }}>{t.name}</td>
                  <td>{t.engineers}</td>
                  <td>
                    <span className="adoption-bar"><span style={{ width: `${pct}%` }} /></span>
                    {pct}%
                  </td>
                  <td>
                    {t.currentSprint.prCycleTimeHours.toFixed(1)}h{' '}
                    <span className={cycleClass} style={{ fontSize: 'var(--font-caption)' }}>
                      {cycleArrow} {Math.abs(cycleDelta * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td>{t.currentSprint.deployFrequency.toFixed(1)}/wk</td>
                  <td>{Math.round(t.currentSprint.reworkRate * 100)}%</td>
                  <td>
                    <span className={`status-dot status-${t.status}`} />
                    {statusLabel}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
