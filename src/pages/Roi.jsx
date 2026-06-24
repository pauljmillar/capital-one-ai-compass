import { useState, useMemo } from 'react'
import defaults from '../data/roi-defaults.json'

function NumberInput({ label, value, onChange, prefix, suffix }) {
  return (
    <div className="input-row">
      <label>{label}</label>
      <div style={{ position: 'relative' }}>
        {prefix && <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--cds-global-typography-color-300)' }}>{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ paddingLeft: prefix ? 22 : 10, paddingRight: suffix ? 40 : 10, width: '100%' }}
        />
        {suffix && <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--cds-global-typography-color-300)', fontSize: 11 }}>{suffix}</span>}
      </div>
    </div>
  )
}

function fmtMoney(n) {
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (Math.abs(n) >= 1_000) return `$${Math.round(n / 1_000)}K`
  return `$${Math.round(n).toLocaleString()}`
}

export default function Roi() {
  const [salary, setSalary] = useState(defaults.salary)
  const [hoursPerYear, setHoursPerYear] = useState(defaults.hoursPerYear)
  const [toolCost, setToolCost] = useState(defaults.toolCostPerSeatMonth)
  const [licensed, setLicensed] = useState(defaults.licensedEngineers)

  const calc = useMemo(() => {
    const hoursPerSprintPerEng = defaults.hoursSavedPerEngineerPerSprint
    const hoursPerOrgYear = hoursPerSprintPerEng * licensed * defaults.sprintsPerYear
    const hourlyRate = salary / hoursPerYear
    const valueSaved = hoursPerOrgYear * hourlyRate
    const annualCost = toolCost * 12 * licensed
    const roi = annualCost > 0 ? ((valueSaved - annualCost) / annualCost) * 100 : 0
    return { hoursPerSprintPerEng, hoursPerOrgYear, valueSaved, annualCost, roi }
  }, [salary, hoursPerYear, toolCost, licensed])

  return (
    <>
      <div className="page-header">
        <h2>AI Tool ROI Calculator</h2>
        <div className="subtitle">Quantify what AI tooling is worth in dollars and hours.</div>
      </div>

      <div className="cmp-card" style={{ marginBottom: 16 }}>
        <h3 className="card-title">Inputs</h3>
        <div className="row" style={{ marginBottom: 0 }}>
          <NumberInput label="Avg engineer salary (burdened)" value={salary} onChange={setSalary} prefix="$" suffix="/yr" />
          <NumberInput label="Working hours per year" value={hoursPerYear} onChange={setHoursPerYear} />
          <NumberInput label="AI tool cost per seat / month" value={toolCost} onChange={setToolCost} prefix="$" />
          <NumberInput label="Licensed engineers" value={licensed} onChange={setLicensed} />
        </div>
      </div>

      <div className="row">
        <div className="cmp-card" style={{ flex: 1 }}>
          <div className="cmp-label">Hours saved / engineer / sprint</div>
          <div className="cmp-big-number" style={{ marginTop: 8 }}>{calc.hoursPerSprintPerEng.toFixed(1)}<span style={{ fontSize: '1rem' }}> h</span></div>
          <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', marginTop: 6 }}>From PR cycle delta × avg PRs</div>
        </div>
        <div className="cmp-card" style={{ flex: 1 }}>
          <div className="cmp-label">Hours saved / org / year</div>
          <div className="cmp-big-number" style={{ marginTop: 8 }}>{Math.round(calc.hoursPerOrgYear).toLocaleString()}</div>
          <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', marginTop: 6 }}>{licensed} engineers × {defaults.sprintsPerYear} sprints</div>
        </div>
        <div className="cmp-card" style={{ flex: 1 }}>
          <div className="cmp-label">$ value of time saved</div>
          <div className="cmp-big-number cmp-trend-up" style={{ marginTop: 8 }}>{fmtMoney(calc.valueSaved)}</div>
          <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', marginTop: 6 }}>Tool cost: {fmtMoney(calc.annualCost)}/yr</div>
        </div>
        <div className="cmp-card" style={{ flex: 1 }}>
          <div className="cmp-label">Tool ROI</div>
          <div className="cmp-big-number cmp-trend-up" style={{ marginTop: 8 }}>{Math.round(calc.roi).toLocaleString()}<span style={{ fontSize: '1rem' }}>%</span></div>
          <div style={{ fontSize: 'var(--font-caption)', color: 'var(--cds-global-typography-color-300)', marginTop: 6 }}>(Value − cost) / cost</div>
        </div>
      </div>

      <div className="cmp-card">
        <h3 className="card-title">Usage Breakdown</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>AI Use Case</th>
              <th>Avg hrs saved / sprint / eng</th>
              <th>Adoption %</th>
              <th>Contribution to total</th>
            </tr>
          </thead>
          <tbody>
            {defaults.breakdown.map(b => (
              <tr key={b.useCase}>
                <td style={{ fontWeight: 600 }}>{b.useCase}</td>
                <td>{b.hrsPerSprint.toFixed(1)} hrs</td>
                <td>{Math.round(b.adoption * 100)}%</td>
                <td>
                  <span className="adoption-bar" style={{ width: 120 }}><span style={{ width: `${b.contribution * 100}%` }} /></span>
                  {Math.round(b.contribution * 100)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="alert alert-info" style={{ marginTop: 16, marginBottom: 0 }}>
          <span className="alert-icon">ℹ</span>
          <span>Estimates based on PR metadata and self-reported usage surveys. Not audited.</span>
        </div>
      </div>
    </>
  )
}
