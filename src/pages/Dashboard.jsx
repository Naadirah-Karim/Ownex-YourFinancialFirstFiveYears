import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { formatZAR } from "../data/format";
import { calculateTakeHome, debtToIncome, savingsRate, getMarginalBracket } from "../data/finance";
import ProgressBar from "../components/ProgressBar";
import { IconHome, IconCar, IconLifestyle, IconDebt, IconSavings, IconTarget, IconBulb, IconWarning, IconClose, IconLab, IconEdit, IconTrack, IconLearn, IconFlag } from "../components/Icons";
import "../styles/Dashboard.css";

// Monthly MTC from beneficiary count (2026/2027 SARS rates)
function calcMTC(n) {
  if (n <= 0) return 0
  if (n === 1) return 376
  if (n === 2) return 752
  return 752 + 254 * (n - 2)
}

// Nudge icons
function NudgeIcon({ type }) {
  if (type === "positive")    return <IconTarget className="nudge-icon" />
  if (type === "warning")     return <IconWarning className="nudge-icon" />
  return <IconBulb className="nudge-icon" />
}

// Dismissable Nudge
function Nudge({ type, children, id, dismissed, onDismiss }) {
  if (dismissed) return null
  return (
    <div className={`nudge nudge-${type}`}>
      <span className="nudge-icon"><NudgeIcon type={type} /></span>
      <span className="nudge-body">{children}</span>
      <button className="nudge-dismiss" onClick={() => onDismiss(id)} aria-label="Dismiss nudge">
        <IconClose />
      </button>
    </div>
  );
}

// Spend Category icons
function SpendIcon({ label }) {
  if (label === "Housing")   return <IconHome />
  if (label === "Mobility")  return <IconCar />
  if (label === "Lifestyle") return <IconLifestyle />
  if (label === "Debt")      return <IconDebt />
  return <IconSavings />
}

//Spend Category Row
function SpendRow({ label, amount, total, color, benchmark, benchmarkLabel }) {
  const pct = total > 0 ? Math.round((amount / total) * 100) : 0
  const over = benchmark && pct > benchmark
  return (
    <div className="spend-row">
      <div className="spend-row-left">
        <span className="spend-icon"><SpendIcon label={label} /></span>
        <span className="spend-label">{label}</span>
      </div>
      <div className="spend-row-right">
        <span className="spend-amount">{formatZAR(amount)}</span>
        <span className="spend-pct" style={{ color: over ? "var(--warning)" : "var(--text-muted)" }}>
          {pct}%{over ? " ↑" : ""}
        </span>
      </div>
      <div className="spend-bar-wrapper">
        <div className="spend-bar-fill" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
        {benchmark && (
          <div className="spend-benchmark-marker" style={{ left: `${benchmark}%` }}
            title={`Benchmark: ${benchmark}% (${benchmarkLabel})`} />
        )}
      </div>
    </div>
  );
}

//Narrative helper
function buildNarrative(f, takeHome) {
  const lifestylePct = takeHome > 0 ? Math.round(((f.lifestyle  || 0) / takeHome) * 100) : 0
  const housingPct   = takeHome > 0 ? Math.round(((f.housing    || 0) / takeHome) * 100) : 0
  const savingsPct   = takeHome > 0 ? Math.round(((f.savingsGoals || 0) / takeHome) * 100) : 0
  if (lifestylePct > 30) return `You're allocating ${lifestylePct}% of take-home to lifestyle — above the 30% benchmark. Consider trimming to accelerate savings.`
  if (housingPct > 35)   return `Housing at ${housingPct}% of take-home is high. The 30% rule suggests keeping it lower to leave room for wealth-building.`
  if (savingsPct >= 20)  return `Excellent — you're saving ${savingsPct}% of take-home, putting you ahead of most South Africans in your income band.`
  if (savingsPct < 10)   return `Your savings rate of ${savingsPct}% is below the 10% minimum. Even small increases now compound significantly over 5 years.`
  return `Your budget looks balanced. Saving ${savingsPct}% and keeping lifestyle at ${lifestylePct}% is typical for your income band.`
}

//Moneyshot- Dashboard
function Dashboard() {
  const { user } = useAuth()
  const firstName = user?.displayName?.split(" ")[0] ?? "there"
  const f = user?.finances ?? {}

  const grossMonthly     = f.grossMonthly        ?? 45000
  const pensionPct       = f.pensionPct          ?? 7.5
  const medBeneficiaries = f.medicalBeneficiaries ?? 1
  const housing          = f.housing             ?? 8000
  const mobility         = f.mobility            ?? 3000
  const lifestyle        = f.lifestyle           ?? 4000
  const debtRepayments   = f.debtRepayments      ?? 0
  const savingsGoals     = f.savingsGoals        ?? 5000
  const emergencyBalance = f.emergencyFundBalance ?? 0
  const emergencyTarget  = f.emergencyFundTarget  ?? 3
  const depositSaved     = f.depositSaved        ?? 0
  const depositTarget    = f.depositTarget       ?? 150000
  const tfsaBalance      = f.tfsaBalance         ?? 0

  const { takeHome, monthlyTax, effectiveRate, pensionDeduction } =
    calculateTakeHome(grossMonthly, pensionPct, medBeneficiaries)

  const totalSpend   = housing + mobility + lifestyle + debtRepayments + savingsGoals
  const disposable   = Math.max(0, takeHome - totalSpend)
  const allocatedPct = takeHome > 0 ? Math.min(100, Math.round((totalSpend / takeHome) * 100)) : 0
  const dti          = debtToIncome(debtRepayments, grossMonthly)
  const sr           = savingsRate(savingsGoals, takeHome)
  const bracket      = getMarginalBracket(grossMonthly * 12)

  const monthlyEssentials = housing + mobility + lifestyle * 0.6
  const emergencyMonths   = monthlyEssentials > 0
    ? Math.round((emergencyBalance / monthlyEssentials) * 10) / 10 : 0

  const TFSA_LIMIT    = 36000
  const tfsaRemaining = Math.max(0, TFSA_LIMIT - tfsaBalance)
  const narrative     = buildNarrative(f, takeHome)

  // Donut segments
  const seg = (v) => takeHome > 0 ? (v / takeHome) * 360 : 0
  const d1 = seg(housing); const d2 = d1 + seg(mobility)
  const d3 = d2 + seg(lifestyle); const d4 = d3 + seg(debtRepayments)
  const d5 = d4 + seg(savingsGoals)

  // Nudges
  const [dismissed, setDismissed] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ownex_dismissed_nudges") || "[]") }
    catch { return [] }
  })
  const dismissNudge = (id) => {
    const next = [...dismissed, id]
    setDismissed(next)
    localStorage.setItem("ownex_dismissed_nudges", JSON.stringify(next))
  }
  const isDismissed = id => dismissed.includes(id)

  const nudges = []
  if (emergencyMonths >= emergencyTarget)
    nudges.push({ id:"em-ok",      type:"positive",    text:`Emergency fund covers ${emergencyMonths} months — Year 1 milestone achieved!` })
  else if (emergencyBalance === 0)
    nudges.push({ id:"em-zero",    type:"warning",     text:`No emergency fund yet. Build ${emergencyTarget} months of expenses (${formatZAR(monthlyEssentials * emergencyTarget)}) before investing.` })
  else
    nudges.push({ id:"em-partial", type:"opportunity", text:`Emergency fund covers ${emergencyMonths} months — target is ${emergencyTarget}. Keep building before increasing investments.` })

  if (tfsaRemaining > 0)
    nudges.push({ id:"tfsa",       type:"opportunity", text:`${formatZAR(tfsaRemaining)} of your 2027 TFSA allowance is unused. Top it up before February for tax-free growth.` })
  else
    nudges.push({ id:"tfsa-full",  type:"positive",    text:`TFSA fully maxed for the year (${formatZAR(TFSA_LIMIT)}) — outstanding!` })

  if (dti > 40)
    nudges.push({ id:"dti-high",   type:"warning",     text:`Debt-to-income is ${dti}% — above the 40% threshold banks use for bond approvals. Prioritise paying down debt.` })

  if (sr < 10)
    nudges.push({ id:"sr-low",     type:"opportunity", text:`Savings rate is ${sr}% — below the 20% benchmark. Run a simulation to see how small increases compound.`, link:true })
  else if (sr >= 20)
    nudges.push({ id:"sr-good",    type:"positive",    text:`Savings rate of ${sr}% — above the 20% benchmark. You're building wealth faster than most.` })

  if (depositTarget > 0 && depositSaved < depositTarget) {
    const pct = Math.round((depositSaved / depositTarget) * 100)
    nudges.push({ id:"deposit", type: pct >= 50 ? "positive" : "opportunity",
      text:`Property deposit ${pct}% saved (${formatZAR(depositSaved)} / ${formatZAR(depositTarget)}). ${pct < 30 ? "Consistent contributions are the fastest path." : "Great progress!"}` })
  }

//GSAP Animations
const metricsRef = useRef(null)
  useEffect(() => {
    if (!metricsRef.current) return
    gsap.fromTo(
      metricsRef.current.querySelectorAll(".card"),
      { opacity: 0, 
        y: 28 
      },
      { opacity: 1, 
        y: 0, 
        duration: 0.55, 
        stagger: 0.1, 
        ease: "power2.out" 
      }
    )
  }, [])

  return (
    <div className="dashboard">

      {/* Welcome */}
      <div className="welcome-card">
        <div className="welcome-left">
          <h2>Welcome back, {firstName}.</h2>
          <p className="track-badge">On your <strong>{user?.track ?? "First Property Path"}</strong> · Year 1</p>
          <p className="welcome-narrative">{narrative}</p>
        </div>
        <div className="freedom-number">
          <div className="freedom-label">Disposable This Month</div>
          <div className="freedom-value" style={{ color: disposable < 0 ? "var(--danger)" : "var(--text-primary)" }}>
            {formatZAR(disposable)}
          </div>
          <div className="freedom-sub">after tax, spend &amp; goals</div>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="metrics-grid" ref={metricsRef}>
        <div className="card">
          <div className="card-title">
            Income &amp; Tax
            <span className="tooltip" title="Gross minus SARS PAYE (2026/2027 brackets), pension, and medical aid credit">
              <IconFlag />
            </span>
          </div>
          <div className="metric-large">{formatZAR(grossMonthly)}</div>
          <div className="metric-sub">Gross monthly</div>
          <hr className="divider" />
          <div className="metric-row"><span>Take-Home</span><span className="accent">{formatZAR(takeHome)}</span></div>
          
          <ProgressBar percent={(takeHome / grossMonthly) * 100} color="var(--violet)" />
          <div className="metric-footnote-grid">
            <span>PAYE: -{formatZAR(monthlyTax)}</span>
            <span>Pension: -{formatZAR(pensionDeduction)}</span>
            <span>Eff. rate: {effectiveRate}%</span>
            <span>Bracket: {bracket.rate}%</span>
          </div>
        </div>

        {/* Donut – categorised spend */}
        <div className="card">
          <div className="card-title">Monthly Spend Breakdown</div>
          <div className="donut-placeholder" style={{
            background: `conic-gradient(
              #be1844 0deg ${d1}deg,
              #6320ba ${d1}deg ${d2}deg,
              #a415b7 ${d2}deg ${d3}deg,
              #1520bb ${d3}deg ${d4}deg,
              #21af68 ${d4}deg ${d5}deg,
              rgba(255,255,255,0.05) ${d5}deg 360deg)`
          }}>
            <div className="donut-center">
              <span className="donut-percent">{allocatedPct}%</span>
              <span className="donut-label">of take-home</span>
            </div>
          </div>
          <div className="legend">
            <div className="legend-item"><span className="dot" style={{ background:"#be1844" }} />Housing: {formatZAR(housing)}</div>
            <div className="legend-item"><span className="dot" style={{ background:"#6320ba" }} />Mobility: {formatZAR(mobility)}</div>
            <div className="legend-item"><span className="dot" style={{ background:"#a415b7" }} />Lifestyle: {formatZAR(lifestyle)}</div>
            <div className="legend-item"><span className="dot" style={{ background:"#1520bb" }} />Debt: {formatZAR(debtRepayments)}</div>
            <div className="legend-item"><span className="dot" style={{ background:"#21af68" }} />Savings: {formatZAR(savingsGoals)}</div>
          </div>
        </div>

        {/* Key Ratios */}
        <div className="card">
          <div className="card-title">Financial Health</div>
          <div className="health-metrics">
            <div className="health-metric">
              <div className="health-metric-value" style={{ color: sr>=20?"var(--success)":sr>=10?"var(--violet)":"var(--warning)" }}>{sr}%</div>
              <div className="health-metric-label">Savings Rate</div>
              <div className="health-metric-benchmark">Target: 20%+</div>
            </div>
            <div className="health-metric">
              <div className="health-metric-value" style={{ color: dti>40?"var(--danger)":dti>25?"var(--warning)":"var(--success)" }}>{dti}%</div>
              <div className="health-metric-label">Debt-to-Income</div>
              <div className="health-metric-benchmark">SA limit: 40%</div>
            </div>
            <div className="health-metric">
              <div className="health-metric-value" style={{ color: emergencyMonths>=emergencyTarget?"var(--success)":"var(--warning)" }}>{emergencyMonths}</div>
              <div className="health-metric-label">Emergency Months</div>
              <div className="health-metric-benchmark">Target: {emergencyTarget} mo</div>
            </div>
          </div>
          <hr className="divider" />
          <div className="metric-row">
            <span>Disposable income</span>
            <span style={{ color: disposable<0?"var(--danger)":"var(--violet)", fontWeight:600 }}>{formatZAR(disposable)}</span>
          </div>
        </div>
      </div>

      {/* Spend breakdown */}
      <div className="card spend-breakdown-card">
        <div className="card-title">
          Spend Categories vs Take-Home ({formatZAR(takeHome)})
          <Link to="/profile" className="edit-link"><IconEdit /> Edit</Link>
        </div>
        <SpendRow label="Housing" amount={housing} total={takeHome} color="#be1844" benchmark={30} benchmarkLabel="rule of 30" />
        <SpendRow label="Mobility" amount={mobility} total={takeHome} color="#6320ba" benchmark={15} benchmarkLabel="typical" />
        <SpendRow label="Lifestyle" amount={lifestyle} total={takeHome} color="#a415b7" benchmark={30} benchmarkLabel="rule of 30" />
        <SpendRow label="Debt" amount={debtRepayments} total={takeHome} color="#1520bb" benchmark={10} benchmarkLabel="healthy" />
        <SpendRow label="Savings" amount={savingsGoals}   total={takeHome} color="#21af68" benchmark={20} benchmarkLabel="target" />
      </div>

      {/* Goals + SARS */}
      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Goal Progress</h3>
          {depositTarget > 0 && (
            <div className="goal-item">
              <div className="goal-header">
                <span>Property Deposit</span>
                <span className="accent">{Math.round((depositSaved/depositTarget)*100)}%</span>
              </div>
              <ProgressBar percent={(depositSaved/depositTarget)*100} color="#be1844" />
              <div className="goal-amount">{formatZAR(depositSaved)} / {formatZAR(depositTarget)}</div>
            </div>
          )}
          <div className="goal-item">
            <div className="goal-header">
              <span>TFSA {new Date().getFullYear()}</span>
              <span className="accent">{Math.round((tfsaBalance/TFSA_LIMIT)*100)}%</span>
            </div>
            <ProgressBar percent={(tfsaBalance/TFSA_LIMIT)*100} color="var(--pink)" />
            <div className="goal-amount">{formatZAR(tfsaBalance)} / {formatZAR(TFSA_LIMIT)} annual limit</div>
          </div>
          <div className="goal-item">
            <div className="goal-header">
              <span>Emergency Fund</span>
              <span style={{ color: emergencyMonths>=emergencyTarget?"var(--success)":"var(--warning)", fontWeight:600 }}>
                {emergencyMonths}/{emergencyTarget} mo
              </span>
            </div>
            <ProgressBar percent={(emergencyMonths/emergencyTarget)*100} color={emergencyMonths>=emergencyTarget?"var(--success)":"#c09037"} />
            <div className="goal-amount">{formatZAR(emergencyBalance)} saved · target {emergencyTarget} months</div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">SARS Profile — 2026/2027 Tax Year</h3>
          <div className="tax-list">
            <div className="tax-item"><span>Marginal tax bracket</span><span className="accent">{bracket.rate}%</span></div>
            <div className="tax-item"><span>Effective rate</span><span>{effectiveRate}%</span></div>
            <div className="tax-item"><span>PAYE per month</span><span>-{formatZAR(monthlyTax)}</span></div>
            <div className="tax-item"><span>TFSA annual limit</span><span>{formatZAR(TFSA_LIMIT)}</span></div>
            <div className="tax-item"><span>RA max deduction</span><span>27.5% · {formatZAR(Math.round(grossMonthly*12*0.275/12))}/mo</span></div>
            <div className="tax-item"><span>Medical credit</span><span>{formatZAR(calcMTC(medBeneficiaries))}/mo</span></div>
          </div>
        </div>
      </div>

      {/* Nudges */}
      <div className="nudges-card">
        <h3 className="card-title">Nudges &amp; Insights</h3>
        {nudges.map(n => (
          <Nudge key={n.id} id={n.id} type={n.type} dismissed={isDismissed(n.id)} onDismiss={dismissNudge}>
            {n.text}
            {n.link && <Link to="/lab" className="nudge-link"> Try Simulation Lab</Link>}
          </Nudge>
        ))}
        {nudges.every(n => isDismissed(n.id)) && (
          <p className="all-clear">All nudges dismissed. <Link to="/profile" className="nudge-link">Update your numbers</Link></p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/lab"     className="btn btn-outline"><IconLab />  Simulation Lab</Link>
        <Link to="/profile" className="btn btn-outline"><IconEdit /> Update Finances</Link>
        <Link to="/tracks"  className="btn btn-outline"><IconTrack /> My Track</Link>
        <Link to="/learn"   className="btn btn-outline"><IconLearn /> Learn Hub</Link>
      </div>
    </div>
  );
}

export default Dashboard;
