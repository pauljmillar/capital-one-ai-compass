import { useMemo } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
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

function MiniChart({ data, dataKey, color, unit, format }) {
  return (
    <div style={{ height: 110 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
          <XAxis dataKey="sprint" tick={{ fontSize: 10, fill: '#6a8394' }} tickFormatter={s => `S${s}`} />
          <YAxis tick={{ fontSize: 10, fill: '#6a8394' }} width={36} tickFormatter={format} unit={unit} />
          <Tooltip formatter={(v) => format ? format(v) : v} labelFormatter={(s) => `Sprint ${s}`} />
          <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function rngFromString(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = (h * 16777619) >>> 0
  }
  return () => {
    h ^= h << 13; h >>>= 0
    h ^= h >>> 17
    h ^= h << 5; h >>>= 0
    return (h % 1000) / 1000
  }
}

function buildEngineerData(team) {
  const base = team.currentSprint.aiUsage
  const rng = rngFromString(team.id)
  const usageKeys = Object.keys(base)
  const rows = Array.from({ length: team.engineers }, (_, i) => {
    const intensity = 0.35 + rng() * 0.95
    const segments = {}
    let raw = 0
    usageKeys.forEach(k => {
      const v = Math.max(0, base[k] * (0.4 + rng() * 1.4))
      segments[k] = v
      raw += v
    })
    const total = raw * intensity
    const normalized = {}
    usageKeys.forEach(k => { normalized[k] = (segments[k] / raw) * total })
    return {
      label: `Eng ${String(i + 1).padStart(2, '0')}`,
      total,
      segments: normalized,
    }
  }).sort((a, b) => b.total - a.total)
  const max = Math.max(...rows.map(r => r.total))
  return { rows, max, usageKeys }
}

export default function TeamDetail() {
  const { teamId } = useParams()
  const team = teams.find(t => t.id === teamId)
  const engineerData = useMemo(() => team && buildEngineerData(team), [team])
  if (!team) return <Navigate to="/" replace />

  const activeEng = Math.round(team.engineers * team.currentSprint.aiAdoption)

  return (
    <>
      <div className="breadcrumb">
        <Link to="/">Overview</Link> &gt; {team.name}
      </div>
      <div className="page-header">
        <h2>{team.name}</h2>
        <div className="subtitle">
          {team.engineers} engineers · Status:{' '}
          <span className={`status-dot status-${team.status}`} />
          {team.status === 'healthy' ? 'Healthy' : team.status === 'watch' ? 'Watch' : 'At Risk'}
        </div>
      </div>

      <div className="row">
        <div className="cmp-card" style={{ flex: 1 }}>
          <div className="cmp-label">Active engineers (with AI)</div>
          <div className="cmp-big-number" style={{ marginTop: 8 }}>{activeEng}<span style={{ fontSize: '1rem', color: 'var(--cds-global-typography-color-300)' }}> / {team.engineers}</span></div>
          <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', marginTop: 6 }}>
            {Math.round(team.currentSprint.aiAdoption * 100)}% of team
          </div>
        </div>
        <div className="cmp-card" style={{ flex: 1 }}>
          <div className="cmp-label">PRs / engineer this sprint</div>
          <div className="cmp-big-number" style={{ marginTop: 8 }}>{team.currentSprint.prsPerEngineer.toFixed(1)}</div>
          <div className="cmp-trend-up" style={{ fontSize: 'var(--font-body)', marginTop: 6 }}>
            ↓ {Math.abs(team.currentSprint.prCycleTimeDelta * 100).toFixed(0)}% cycle time vs. last sprint
          </div>
        </div>
        <div className="cmp-card" style={{ flex: 1 }}>
          <div className="cmp-label">Top AI use case</div>
          <div style={{ fontSize: 'var(--font-title)', fontWeight: 600, marginTop: 8 }}>{team.topUseCase}</div>
          <div style={{ fontSize: 'var(--font-body)', color: 'var(--cds-global-typography-color-400)', marginTop: 6 }}>
            {Math.round(team.topUseCaseShare * 100)}% of AI sessions
          </div>
        </div>
      </div>

      <div className="row" style={{ alignItems: 'stretch' }}>
        <div className="cmp-card" style={{ flex: 1 }}>
          <h3 className="card-title">AI Usage by Engineer</h3>
          <div style={{ marginBottom: 12 }}>
            {engineerData.rows.map(row => (
              <div className="eng-row" key={row.label}>
                <span className="eng-label">{row.label}</span>
                <span className="eng-bar">
                  {engineerData.usageKeys.map(k => {
                    const w = (row.segments[k] / engineerData.max) * 100
                    return <span key={k} style={{ width: `${w}%`, background: USE_CASE_COLORS[k] }} />
                  })}
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 11, marginBottom: 10 }}>
            {engineerData.usageKeys.map(k => (
              <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, background: USE_CASE_COLORS[k], display: 'inline-block', borderRadius: 2 }} />
                {USE_CASE_LABELS[k]}
              </span>
            ))}
          </div>
          <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', fontStyle: 'italic', borderTop: '1px solid #eef2f7', paddingTop: 10 }}>
            Individual data shown in aggregate only. Not for performance review.
          </div>
        </div>

        <div className="cmp-card" style={{ flex: 1 }}>
          <h3 className="card-title">Sprint-over-Sprint Metrics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <div className="cmp-label">AI adoption</div>
              <MiniChart data={team.history} dataKey="aiAdoption" color="#0065AB" format={(v) => `${Math.round(v * 100)}%`} />
            </div>
            <div>
              <div className="cmp-label">PR cycle time</div>
              <MiniChart data={team.history} dataKey="prCycleTimeHours" color="#cc8800" unit="h" format={(v) => v.toFixed ? v.toFixed(1) : v} />
            </div>
            <div>
              <div className="cmp-label">Rework rate</div>
              <MiniChart data={team.history} dataKey="reworkRate" color="#dc3545" format={(v) => `${Math.round(v * 100)}%`} />
            </div>
            <div>
              <div className="cmp-label">Deploy frequency</div>
              <MiniChart data={team.history} dataKey="deployFrequency" color="#3d8b3d" format={(v) => v.toFixed ? v.toFixed(1) : v} />
            </div>
          </div>
        </div>
      </div>

      <div className="cmp-card">
        <h3 className="card-title">Notable AI Moments</h3>
        {team.notableMoments.map((m, i) => {
          const icon = m.status === 'success' ? '✓' : m.status === 'warning' ? '⚠' : 'ℹ'
          return (
            <div key={i} className={`alert alert-${m.status}`}>
              <span className="alert-icon">{icon}</span>
              <span><strong>Sprint {m.sprint} —</strong> {m.text}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}
