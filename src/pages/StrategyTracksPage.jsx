import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useAuth } from "../context/AuthContext";
import ProgressBar from "../components/ProgressBar";
import { IconCircle, IconCircleDot, IconCircleCheck, IconWarning, IconBulb, IconHome, IconSavings, IconGlobe, IconTarget, IconArrowRight } from "../components/Icons";
import "../styles/StrategyTracksPage.css";

// Icon for tracks 
function TrackIcon({ trackId, size = 22 }) {
  if (trackId === "t1") return <IconHome   size={size} />
  if (trackId === "t2") return <IconSavings size={size} />
  return <IconGlobe size={size} />
}

// Milestone step icon 
function MilestoneStepIcon({ index, size = 14 }) {
  const icons = [IconTarget, IconSavings, IconArrowRight, IconCircleCheck]
  const Icon  = icons[index] ?? IconTarget
  return <Icon size={size} />
}

const TRACKS = [
  {
    id: "t1",
    name: "First Property Path",
    persona: "Best for: Lona Khumalo · Software Engineer",
    color: "#970E33",
    priority: "Professionals aiming to purchase their first property within five years.",
    rationale: "Property ownership in South Africa builds long-term equity while providing housing stability. Transfer duty exemptions below R1.2M, FLISP subsidies for qualifying incomes, and the psychological security of ownership make this the most common wealth-building path for young SA professionals. The key trade-off is capital illiquidity — you're swapping flexible savings for a fixed asset.",
    milestones: [
      { id: "t1-m1", year: "Year 1", text: "Build 3-month emergency fund", detail: "Liquid cash before you invest anything else. Target: 3× monthly essential expenses.", warning: null },
      { id: "t1-m2", year: "Year 2-3", text: "Save 10% property deposit", detail: "On a R1.5M property you need R150,000. Keep in a money market or 32-day notice account.", warning: "Deposit in a call account — don't invest in equities for a 2-year horizon." },
      { id: "t1-m3", year: "Year 3-4", text: "Get mortgage pre-approval", detail: "Approach 2-3 banks via a bond originator. Your DTI should be under 35% to qualify for best rates.", warning: null },
      { id: "t1-m4", year: "Year 5", text: "Purchase first property", detail: "Budget for transfer duty, attorney fees (~R40K), and a maintenance reserve (1% of value/year).", warning: null },
    ],
    tradeoffs: "Reduced lifestyle spending to prioritise savings. Slower growth in equities as capital is directed toward property. Property is illiquid — you can't sell 10% of it if you need cash.",
    nudge: "You're 30% to your deposit goal! Redirecting your annual bonus could accelerate this by 6 months.",
  },
  {
    id: "t2",
    name: "Balanced Lifestyle & Investing",
    persona: "Best for: Ethan Maxwell · Corporate Lawyer",
    color: "#851495",
    priority: "Financial growth while maintaining lifestyle flexibility.",
    rationale: "Not everyone's first goal is property — and for high earners in premium rental markets, renting while investing can be financially superior. This track maximises tax-advantaged vehicles (TFSA, RA) and builds a diversified portfolio. The compounding power of consistent JSE and global ETF contributions from your late 20s creates significant wealth by 40, often exceeding property equity.",
    milestones: [
      { id: "t2-m1", year: "Year 1", text: "Build 3-month emergency fund", detail: "Foundation before any other investment. Keep in a high-yield call account.", warning: null },
      { id: "t2-m2", year: "Year 2", text: "Max TFSA contributions", detail: "R36,000/year x 5 years = R180,000 contributed, tax-free growth. Use low-cost index ETFs.", warning: null },
      { id: "t2-m3", year: "Year 3", text: "Start RA contributions", detail: "Contribute up to 27.5% of gross for a SARS tax deduction. Choose a low-fee provider.", warning: "Don't lock all retirement savings in an RA — TFSA gives more flexibility." },
      { id: "t2-m4", year: "Year 4-5", text: "Begin offshore investing", detail: "Use R1M annual single discretionary allowance. Start with a globally diversified ETF.", warning: null },
    ],
    tradeoffs: "Slower wealth accumulation than aggressive track. Less tangible progress than buying property. Requires discipline to invest consistently instead of spending lifestyle income.",
    nudge: "Your emergency fund is ready! Time to tackle your TFSA for the year — R36,000 before February.",
  },
  {
    id: "t3",
    name: "Aggressive Global Investor",
    persona: "Best for: Yusuf Patel · Medical Consultant",
    color: "#111A97",
    priority: "High earners prioritising wealth growth and global diversification.",
    rationale: "For those with high income, low fixed obligations, and a long time horizon, aggressive global investing produces the highest expected long-term returns. South Africa represents less than 0.5% of global market cap — concentrating wealth here is a structural risk. Offshore diversification combined with Rand-hedge assets builds resilience against currency depreciation and political risk.",
    milestones: [
      { id: "t3-m1", year: "Year 1", text: "Build 3-month emergency fund", detail: "Non-negotiable foundation. Keep offshore — USD-denominated if possible.", warning: null },
      { id: "t3-m2", year: "Year 1-2", text: "Max TFSA annually", detail: "R36,000/year in a global ETF feeder fund. Starts tax-free compounding immediately.", warning: null },
      { id: "t3-m3", year: "Year 2-3", text: "Move R1M+ offshore", detail: "Use the Single Discretionary Allowance. Open an Interactive Brokers or EasyEquities USD account.", warning: "Declare offshore assets to SARS when they exceed R100,000. Keep records." },
      { id: "t3-m4", year: "Year 4-5", text: "Tax Compliance Status for R10M offshore", detail: "Apply for TCS PIN via SARS eFiling to unlock the full Foreign Investment Allowance.", warning: "Requires a clean SARS tax record — file your returns annually and on time." },
    ],
    tradeoffs: "High volatility, no property asset, currency risk. Requires significant income surplus and emotional discipline during market downturns. Less tangible than owning property.",
    nudge: "Market dip? Consider it a buying opportunity for global ETFs at lower prices.",
  },
]

// Milestone status constants
const STATUS = { PENDING: "pending", IN_PROGRESS: "in_progress", COMPLETE: "complete" }

const STATUS_LABELS = {
  [STATUS.PENDING]: { label: "Not started", color: "#cd7604bb" },
  [STATUS.IN_PROGRESS]: { label: "In progress", color: "#5419A2" },
  [STATUS.COMPLETE]: { label: "Complete ✓", color: "#489f62" },
}

function nextStatus(current) {
  if (current === STATUS.PENDING) 
    return STATUS.IN_PROGRESS
  if (current === STATUS.IN_PROGRESS) 
    return STATUS.COMPLETE
  return STATUS.PENDING
}

// Load/save milestone progress per user
function loadProgress(username) {
  try { return JSON.parse(localStorage.getItem(`ownex_milestones_${username}`) || "{}") }
  catch { return {} }
}
function saveProgress(username, data) {
  localStorage.setItem(`ownex_milestones_${username}`, JSON.stringify(data))
}

//StrategyTracksPage
function StrategyTracksPage() {
  const { user, updateUser } = useAuth()
  const [selectedId, setSelectedId] = useState(user?.trackId ?? "t1")
  const selected  = TRACKS.find(t => t.id === selectedId)
  const selectorRef = useRef(null)
  const detailRef = useRef(null)

  // Milestone progress keyed by milestone id
  const [progress, setProgress] = useState(() => loadProgress(user?.username ?? "guest"))

  useEffect(() => {
    saveProgress(user?.username ?? "guest", progress)
  }, [progress, user?.username])

    // GSAP Animations
  useEffect(() => {
    if (!selectorRef.current) return
    gsap.fromTo(
      selectorRef.current.querySelectorAll(".track-card"),
      { opacity: 0, 
        y: 24, 
        scale: 0.97 
      },
      { opacity: 1, 
        y: 0, 
        scale: 1, 
        duration: 0.5, 
        stagger: 0.12, 
        ease: "power2.out" 
      }
    );
  }, [])

  useEffect(() => {
    if (!detailRef.current) return
    gsap.fromTo(
      detailRef.current,
      { opacity: 0, 
        x: 18 
      },
      { opacity: 1, 
        x: 0, 
        duration: 0.4,
        ease: "power2.out" 
      }
    );
  }, [selectedId])

  function toggleMilestone(milestoneId) {
    setProgress(prev => ({
      ...prev,
      [milestoneId]: nextStatus(prev[milestoneId] ?? STATUS.PENDING),
    }))
  }

  function applyTrack() {
    const track = TRACKS.find(t => t.id === selectedId)
    updateUser({ trackId: selectedId, track: track.name })
  }

  function milestoneProgress(milestones) {
    const done = milestones.filter(m =>
      (progress[m.id] ?? STATUS.PENDING) === STATUS.COMPLETE
    ).length
    return Math.round((done / milestones.length) * 100)
  }

  return (
    <div className="tracks-page">
      <div className="page-header">
        <h1>Strategy Tracks</h1>
        <p>Your First Five Years — choose a path that fits your goals.</p>
      </div>

      {/* Track Selector */}
      <div className="track-selector" ref={selectorRef}>
        {TRACKS.map(track => (
          <div
            key={track.id}
            className={`track-card ${selectedId === track.id ? "selected" : ""}`}
            style={{ borderColor: selectedId === track.id ? track.color : "transparent" }}
            onClick={() => setSelectedId(track.id)}
          >
            {/* Track icon */}
            <div className="track-card-icon" style={{ color: track.color }}>
              <TrackIcon trackId={track.id} size={24} />
            </div>
            <div className="track-header" style={{ color: track.color }}>{track.name}</div>
            <div className="track-persona">{track.persona}</div>
            <div className="track-priority">{track.priority}</div>
            {user?.trackId === track.id && (
              <div className="active-track-progress">
                <ProgressBar percent={milestoneProgress(track.milestones)} color={track.color} />
                <span className="progress-label">{milestoneProgress(track.milestones)}% complete</span>
              </div>
            )}
            {user?.trackId === track.id && <span className="active-badge">Active</span>}
          </div>
        ))}
      </div>

      {/* Detailed View */}
      {selected && (
        <div className="track-detail" ref={detailRef}>
          <div className="detail-main">
            <div className="detail-header">
              <span style={{ color: selected.color }}><TrackIcon trackId={selected.id} size={26} /></span>
              <h2 style={{ color: selected.color }}>{selected.name}</h2>
              {user?.trackId === selected.id && <span className="pill active">Your Active Track</span>}
            </div>

            {/* Rationale / educational content */}
            <div className="track-rationale">
              <h3>Why this track?</h3>
              <p>{selected.rationale}</p>
            </div>

            {/* Visual timeline */}
            <div className="milestones">
              <div className="milestones-header">
                <h3>5-Year Roadmap</h3>
                <span className="milestone-hint">Click a milestone to update your progress</span>
              </div>
              <div className="milestone-timeline">
                {selected.milestones.map((m, i) => {
                  const status = progress[m.id] ?? STATUS.PENDING
                  const { label, color } = STATUS_LABELS[status]
                  const isLast = i === selected.milestones.length - 1
                  return (
                    <div className="milestone-row" key={m.id}>
                      <div className="milestone-spine">
                        <button
                          className="milestone-node"
                          style={{
                            background: color,
                            borderColor: status === STATUS.PENDING ? "rgba(255,255,255,0.2)" : color,
                          }}
                          onClick={() => toggleMilestone(m.id)}
                          role="button"
                          aria-pressed={status === STATUS.COMPLETE}
                          aria-label={`${m.text} — ${label}. Click to change status`}
                        >
                          {status === STATUS.COMPLETE   && <IconCircleCheck size={12} />}
                          {status === STATUS.IN_PROGRESS && <IconCircleDot   size={12} />}
                          {status === STATUS.PENDING     && <IconCircle      size={12} />}
                        </button>
                        {!isLast && (
                          <div className="milestone-line"
                            style={{ background: status === STATUS.PENDING ? "rgba(255,255,255,0.1)" : color }} />
                        )}
                      </div>
                      <div className="milestone-content">
                        <div className="milestone-year-tag"
                          style={{ background: `${selected.color}22`, color: selected.color }}>
                          {m.year}
                        </div>
                        {/* Step icon alongside milestone text */}
                        <div className="milestone-title-row">
                          <span className="milestone-step-icon" style={{ color: selected.color }}>
                            <MilestoneStepIcon index={i} size={13} />
                          </span>
                          <div className="milestone-text">{m.text}</div>
                        </div>
                        <div className="milestone-detail">{m.detail}</div>
                        {m.warning && (
                          <div className="milestone-warning">
                            <IconWarning size={12} /> {m.warning}
                          </div>
                        )}
                        <div className="milestone-status-badge"
                          style={{ background: `${color}22`, color: status === STATUS.PENDING ? "#bf6d02bb" : color }}>
                          {label}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="tradeoffs">
              <strong>Trade-offs to consider:</strong> {selected.tradeoffs}
            </div>
          </div>

          <div className="detail-sidebar">
            {/* Overall progress for this track */}
            <div className="card sidebar-progress-card">
              <h3>Track Progress</h3>
              <div className="track-progress-number" style={{ color: "var(--text-primary)" }}>
                {milestoneProgress(selected.milestones)}%
              </div>
              <ProgressBar percent={milestoneProgress(selected.milestones)} color={selected.color} />
              <p className="sidebar-hint">
                {selected.milestones.filter(m => (progress[m.id] ?? STATUS.PENDING) === STATUS.COMPLETE).length} of {selected.milestones.length} milestones complete
              </p>
            </div>

            {/* Nudge */}
            <div className="card">
              <h3>Track Nudge</h3>
              <div className="nudge-sample" style={{ borderLeftColor: selected.color }}>
                <span><IconBulb size={14} /></span>
                <span>{selected.nudge}</span>
              </div>
            </div>

            {user?.trackId !== selected.id && (
              <button className="btn btn-primary btn-full" onClick={applyTrack}>
                Apply This Track
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default StrategyTracksPage;