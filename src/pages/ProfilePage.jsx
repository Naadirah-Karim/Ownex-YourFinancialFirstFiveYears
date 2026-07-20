import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { useAuth } from "../context/AuthContext";
import { formatZAR } from "../data/format";
import { calculateTakeHome, debtToIncome, savingsRate } from "../data/finance";
import { IconHome, IconCar, IconLifestyle, IconDebt, IconSavings, IconWarning } from "../components/Icons";
import "../styles/ProfilePage.css";

const TRACKS = [
  { id: "t1", name: "First Property Path", color: "#970E33" },
  { id: "t2", name: "Balanced Lifestyle & Investing", color: "#851495" },
  { id: "t3", name: "Aggressive Global Investor", color: "#111A97" },
]

function NumericField({ label, hint, value, onChange, prefix = "R", min = 0, max, step = 500 }) {
  return (
    <div className="field">
      <label>{label}{hint && <span className="field-hint"> — {hint}</span>}</label>
      <div className="input-prefix-wrapper">
        {prefix && <span className="input-prefix">{prefix}</span>}
        <input
          type="number" min={min} max={max} step={step}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{ paddingLeft: prefix ? "28px" : undefined }}//
        />
      </div>
    </div>
  );
}

//ProfilePage
function ProfilePage() {
  const { user, logout, updateUser, updateFinances } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState("personal")
  const sectionRef = useRef(null)

  // GSAP Animation
  useEffect(() => {
    if (!sectionRef.current) return
    gsap.fromTo(
      sectionRef.current.querySelectorAll(".profile-section, .save-row"),
      { opacity: 0, 
        y: 20 
      },
      { opacity: 1, 
        y: 0, 
        duration: 0.4, 
        stagger: 0.1, 
        ease: "power2.out" 
      }
    );
  }, [tab])
  const [displayName, setDisplayName]   = useState(user?.displayName ?? "")
  const [email, setEmail]               = useState(user?.email ?? "")
  const [role, setRole]                 = useState(user?.role ?? "")
  const [selectedTrack, setSelectedTrack] = useState(user?.trackId ?? "t1")
  const [saved, setSaved]               = useState(false)

  const f = user?.finances ?? {}
  const [grossMonthly, setGrossMonthly] = useState(f.grossMonthly ?? 45000)
  const [pensionPct, setPensionPct] = useState(f.pensionPct ?? 7.5)
  const [medicalBeneficiaries,setMedicalBeneficiaries]= useState(f.medicalBeneficiaries ?? 1)
  // Categorised spend
  const [housing, setHousing] = useState(f.housing ?? 8000)
  const [mobility, setMobility]  = useState(f.mobility ?? 3000)
  const [lifestyle, setLifestyle] = useState(f.lifestyle ?? 4000)
  const [debtRepayments, setDebtRepayments] = useState(f.debtRepayments ?? 0)
  const [savingsGoals, setSavingsGoals] = useState(f.savingsGoals ?? 5000)
  // Balances
  const [emergencyFundBalance,setEmergencyFundBalance]= useState(f.emergencyFundBalance ?? 0)
  const [emergencyFundTarget, setEmergencyFundTarget] = useState(f.emergencyFundTarget ?? 3)
  const [depositSaved, setDepositSaved] = useState(f.depositSaved ?? 0)
  const [depositTarget, setDepositTarget] = useState(f.depositTarget ?? 150000)
  const [tfsaBalance, setTfsaBalance] = useState(f.tfsaBalance ?? 0)

  const { takeHome, monthlyTax, effectiveRate, pensionDeduction } = calculateTakeHome(grossMonthly, pensionPct, medicalBeneficiaries)

  const totalSpend = housing + mobility + lifestyle + debtRepayments + savingsGoals
  const disposable = Math.max(0, takeHome - totalSpend)
  const dti = grossMonthly > 0 ? Math.round((debtRepayments / grossMonthly) * 100 * 10) / 10 : 0
  const sr = savingsRate(savingsGoals, takeHome)

  function flash() { setSaved(true); setTimeout(() => setSaved(false), 2200) }

  function handleSavePersonal(e) {
    e.preventDefault()
    updateUser({ displayName, email, role })
    flash()
  }

  function handleSaveFinances(e) {
    e.preventDefault()
    updateFinances({
      grossMonthly, pensionPct, medicalBeneficiaries,
      housing, mobility, lifestyle, debtRepayments, savingsGoals,
      emergencyFundBalance, emergencyFundTarget,
      depositSaved, depositTarget, tfsaBalance,
    })
    flash()
  }

  function handleSaveTrack() {
    const track = TRACKS.find(t => t.id === selectedTrack)
    updateUser({ trackId: selectedTrack, track: track.name })
    flash()
  }

  return (
    <div className="profile-page" ref={sectionRef}>
      <div className="profile-header">
        <div className="avatar-large">{user?.initials ?? "ME"}</div>
        <div>
          <h2>{user?.displayName}</h2>
          <p>{user?.role}</p>
          <span className="track-badge-pill" style={{ background: TRACKS.find(t=>t.id===user?.trackId)?.color + "22", color: TRACKS.find(t=>t.id===user?.trackId)?.color }}>
            {user?.track}
          </span>
        </div>
      </div>

      <div className="tabs">
        {["personal","finances","track","security"].map(t => (
          <button key={t} className={`tab ${tab===t?"active":""}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase()+t.slice(1)}
          </button>
        ))}
      </div>

      {/* Personal */}
      {tab === "personal" && (
        <div className="profile-section">
          <h3>Personal Information</h3>
          <form onSubmit={handleSavePersonal}>
            <div className="field"><label>Display Name</label><input value={displayName} onChange={e=>setDisplayName(e.target.value)} /></div>
            <div className="field"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} /></div>
            <div className="field"><label>Job Title / Role</label><input value={role} onChange={e=>setRole(e.target.value)} /></div>
            <div className="save-row">
              <button type="submit" className="btn btn-primary">Save Changes</button>
              {saved && <span className="saved-msg">✓ Saved</span>}
            </div>
          </form>
        </div>
      )}

      {/* Finances */}
      {tab === "finances" && (
        <form onSubmit={handleSaveFinances}>
          {/* Income */}
          <div className="profile-section">
            <h3>Income & Tax Deductions</h3>
            <p className="section-hint">These drive all Dashboard calculations. Changes apply immediately on Save.</p>
            <NumericField label="Gross Monthly Income" hint="before tax & deductions"
              value={grossMonthly} onChange={setGrossMonthly} min={5000} max={500000} step={1000} />
            <div className="field">
              <label>Pension / Provident <span className="field-hint"> — % of gross (max 27.5%)</span></label>
              <div className="input-prefix-wrapper">
                <input type="number" min={0} max={27.5} step={0.5} value={pensionPct} onChange={e=>setPensionPct(Number(e.target.value))} />
                <span className="input-suffix">%</span>
              </div>
            </div>
            <div className="field">
              <label>Medical Aid Beneficiaries <span className="field-hint"> — including yourself</span></label>
              <input type="number" min={0} max={10} step={1} value={medicalBeneficiaries} onChange={e=>setMedicalBeneficiaries(Number(e.target.value))} />
            </div>
            <div className="takehome-preview">
              <div className="takehome-row"><span>Estimated Take-Home</span><strong className="accent">{formatZAR(takeHome)}</strong></div>
              <div className="takehome-row muted"><span>Monthly PAYE</span><span>-{formatZAR(monthlyTax)}</span></div>
              <div className="takehome-row muted"><span>Pension deduction</span><span>-{formatZAR(pensionDeduction)}</span></div>
              <div className="takehome-row muted"><span>Effective tax rate</span><span>{effectiveRate}%</span></div>
            </div>
          </div>

          {/* Categorised Spend */}
          <div className="profile-section">
            <h3>Monthly Spend Categories</h3>
            <p className="section-hint">Break your expenses into these five categories for your Dashboard snapshot.</p>
            <div className="category-grid">
              <div className="category-card" style={{ borderColor:"#970E33" }}>
                <div className="category-icon"><IconHome /></div>
                <NumericField label="Housing" hint="rent, bond, rates, levies" value={housing} onChange={setHousing} />
                <div className="category-pct" style={{ color:"#970E33" }}>
                  {takeHome > 0 ? Math.round((housing/takeHome)*100) : 0}% of take-home
                  <span className="benchmark-tag"> · 30% benchmark</span>
                </div>
              </div>
              <div className="category-card" style={{ borderColor:"#5419A2" }}>
                <div className="category-icon"><IconCar /></div>
                <NumericField label="Mobility" hint="car repayment, fuel, uber, insurance" value={mobility} onChange={setMobility} />
                <div className="category-pct" style={{ color:"#5419A2" }}>
                  {takeHome > 0 ? Math.round((mobility/takeHome)*100) : 0}% of take-home
                  <span className="benchmark-tag"> · 15% benchmark</span>
                </div>
              </div>
              <div className="category-card" style={{ borderColor:"#851495" }}>
                <div className="category-icon"><IconLifestyle /></div>
                <NumericField label="Lifestyle" hint="groceries, eating out, subscriptions, clothing" value={lifestyle} onChange={setLifestyle} />
                <div className="category-pct" style={{ color:"#851495" }}>
                  {takeHome > 0 ? Math.round((lifestyle/takeHome)*100) : 0}% of take-home
                  <span className="benchmark-tag"> · 30% benchmark</span>
                </div>
              </div>
              <div className="category-card" style={{ borderColor:"#111A97" }}>
                <div className="category-icon"><IconDebt /></div>
                <NumericField label="Debt Repayments" hint="student loans, credit cards, personal loans" value={debtRepayments} onChange={setDebtRepayments} />
                <div className="category-pct" style={{ color: dti > 40 ? "var(--danger)" : "#111A97" }}>
                  DTI: {dti}%
                  {dti > 40 && <span style={{color:"var(--danger)"}}> over 40% limit</span>}
                </div>
              </div>
              <div className="category-card" style={{ borderColor:"#1a7a4a" }}>
                <div className="category-icon"><IconSavings /></div>
                <NumericField label="Savings & Goals" hint="TFSA, RA top-up, deposit saving, emergency" value={savingsGoals} onChange={setSavingsGoals} />
                <div className="category-pct" style={{ color: sr >= 20 ? "var(--success)" : "#1a7a4a" }}>
                  {sr}% savings rate
                  {sr >= 20 && <span style={{color:"var(--success)"}}> ✓ target met</span>}
                </div>
              </div>
            </div>

            <div className="takehome-preview">
              <div className="takehome-row"><span>Total monthly spend</span><strong>{formatZAR(totalSpend)}</strong></div>
              <div className="takehome-row"><span>Disposable income</span>
                <strong style={{ color: disposable < 0 ? "var(--danger)" : "var(--rose)" }}>{formatZAR(disposable)}</strong>
              </div>
              {disposable < 0 && <div className="over-budget-warning">⚠️ You're over budget by {formatZAR(Math.abs(disposable))} — reduce a category or increase income.</div>}
            </div>
          </div>

          {/* Balances */}
          <div className="profile-section">
            <h3>Goals & Balances</h3>
            <NumericField label="Emergency Fund Balance" hint="current liquid cash" value={emergencyFundBalance} onChange={setEmergencyFundBalance} min={0} step={1000} />
            <div className="field">
              <label>Emergency Fund Target <span className="field-hint"> — months of expenses</span></label>
              <input type="number" min={1} max={12} step={1} value={emergencyFundTarget} onChange={e=>setEmergencyFundTarget(Number(e.target.value))} />
            </div>
            <NumericField label="Property Deposit Saved" value={depositSaved} onChange={setDepositSaved} min={0} step={1000} />
            <NumericField label="Property Deposit Target" value={depositTarget} onChange={setDepositTarget} min={0} step={10000} />
            <NumericField label="TFSA Balance (current year)" hint="annual limit R36,000" value={tfsaBalance} onChange={setTfsaBalance} min={0} max={500000} step={1000} />
          </div>

          <div className="save-row">
            <button type="submit" className="btn btn-primary">Save Financial Profile</button>
            {saved && <span className="saved-msg">✓ Dashboard updated</span>}
          </div>
        </form>
      )}

      {/* Track */}
      {tab === "track" && (
        <div className="profile-section">
          <h3>Strategy Track</h3>
          <p className="section-hint">Your track shapes Dashboard nudges, milestone targets, and educational content.</p>
          <div className="track-options">
            {TRACKS.map(track => (
              <div
                key={track.id}
                className={`track-option ${selectedTrack === track.id ? "selected" : ""}`}
                style={{ borderColor: selectedTrack === track.id ? track.color : "transparent" }}
                onClick={() => setSelectedTrack(track.id)}
              >
                <div className="track-radio">
                  {selectedTrack === track.id && <div className="track-radio-dot" style={{ background: track.color }} />}
                </div>
                <div>
                  <div style={{ color: track.color, fontFamily:"var(--font-ui)", fontWeight:600 }}>{track.name}</div>
                  {user?.trackId === track.id && <span className="current-badge">Current</span>}
                </div>
              </div>
            ))}
          </div>
          {user?.trackId !== selectedTrack && (
            <button className="btn btn-primary" onClick={handleSaveTrack}>Apply Track</button>
          )}
          {saved && <span className="saved-msg" style={{ marginLeft:12 }}>✓ Track updated</span>}
        </div>
      )}

      {/* Security */}
      {tab === "security" && (
        <div className="profile-section">
          <h3>Security</h3>
          <div className="security-row">
            <div>
              <div className="label">Session Status</div>
              <div className="desc">Logged in as {user?.displayName}</div>
            </div>
            <span className="status-active">Active</span>
          </div>
          <hr className="divider" />
          <button className="btn btn-danger" onClick={() => { logout(); navigate("/") }}>
            Log Out of Ownex
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;