import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { formatZAR } from "../data/format";
import { calcTransferDuty } from "../data/finance";
import { IconHouse, IconCar, IconGlobe, IconBook, IconChevronDown, IconChevronUp, IconArrowLeft } from "../components/Icons";
import "../styles/SimulationLabPage.css";

//Payment calculations
function bondRepayment(price, deposit, annualRate, years = 20) {
  const loan = price - deposit
  const rate = annualRate / 100 / 12
  const payments = years * 12
  if (rate === 0) return loan / payments
  return loan * (rate * Math.pow(1 + rate, payments)) / (Math.pow(1 + rate, payments) - 1)
}

function futureValue(monthly, annualRate, years) {
  const rate = annualRate / 100 / 12
  const periods = years * 12
  if (rate === 0) return monthly * periods
  return monthly * (Math.pow(1 + rate, periods) - 1) / rate
}

// Projection Table
function ProjectionTable({ rows, columns }) {
  return (
    <div className="proj-table-wrapper">
      <table className="proj-table">
        <thead><tr>{columns.map(c => <th key={c.key}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {columns.map(c => (
                <td key={c.key} className={c.accent ? "accent-td" : ""}>{row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

//Explainer Block 
function Explainer({ title, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="explainer">
      <button className="explainer-toggle" onClick={() => setOpen(v => !v)}>
        <IconBook /> {title} {open ? <IconChevronUp /> : <IconChevronDown />}
      </button>
      {open && <div className="explainer-body">{children}</div>}
    </div>
  );
}


// Studio 1: Property vs Renting
function PropertyStudio() {
  const [price, setPrice] = useState(1500000)
  const [deposit, setDeposit] = useState(150000)
  const [rate, setRate] = useState(11.50)
  const [rent, setRent] = useState(12500)
  const [rentGrowth, setRentGrowth] = useState(6)

  const monthly = bondRepayment(price, deposit, rate)
  const duty = calcTransferDuty(price)
  // duty + bond reg + attorney
  const upfront = duty + 30000 + deposit 
  // conservative SA property growth 
  const propAppreciation = 0.06             

  // Year-by-year projection
  const projRows = [1,2,3,4,5].map(yr => {
    const rentTotal = Array.from({length:yr}).reduce((acc,_,i) => acc + rent * 12 * Math.pow(1 + rentGrowth/100, i), 0)
    const bondTotal = monthly * 12 * yr + upfront
    const propertyValue = price * Math.pow(1 + propAppreciation, yr)
    // rough repayment
    const equity = propertyValue - (price - deposit) * Math.pow(1 - 0.04, yr)  

    return {
      year: `Year ${yr}`,
      rentCost: formatZAR(Math.round(rentTotal)),
      buyCost: formatZAR(Math.round(bondTotal)),
      equity: formatZAR(Math.round(Math.max(0, equity))),
      propValue: formatZAR(Math.round(propertyValue)),
    }
  })

  const buy5yr   = monthly * 60 + upfront
  const rent5yr  = Array.from({length:5}).reduce((acc,_,i) => acc + rent * 12 * Math.pow(1 + rentGrowth/100, i), 0)
  const equity5yr = price * Math.pow(1 + propAppreciation, 5) - (price - deposit) * Math.pow(1 - 0.04, 5)

  return (
    <div className="studio">
      <h2><IconHouse /> Buy vs Rent</h2>
      <p className="studio-sub">Compare owning vs renting with SA transfer duties, bond registration, and escalating rent.</p>

      <div className="studio-layout">
        <div className="studio-inputs">
          <label>Property Price: <strong>{formatZAR(price)}</strong></label>
          <input type="range" min={500000} max={5000000} step={50000} value={price} onChange={e=>setPrice(+e.target.value)} aria-label="Property price" />
          <label>Deposit: <strong>{formatZAR(deposit)}</strong> ({Math.round(deposit/price*100)}%)</label>
          <input type="range" min={0} max={price*0.4} step={10000} value={deposit} onChange={e=>setDeposit(+e.target.value)} aria-label="Deposit amount" />
          <label>Bond Rate: <strong>{rate}%</strong> (Prime: 11.25%)</label>
          <input type="range" min={8} max={16} step={0.25} value={rate} onChange={e=>setRate(+e.target.value)} />
          <label>Monthly Rent: <strong>{formatZAR(rent)}</strong></label>
          <input type="range" min={4000} max={35000} step={500} value={rent} onChange={e=>setRent(+e.target.value)} aria-label="Monthly rent" />
          <label>Annual Rent Escalation: <strong>{rentGrowth}%</strong></label>
          <input type="range" min={3} max={15} step={1} value={rentGrowth} onChange={e=>setRentGrowth(+e.target.value)} />
          <div className="sa-note">Includes SARS transfer duty (2027), bond registration (~R15-25K), and conveyancing (~R15-25K). Property appreciation estimated at 6%/yr.</div>
        </div>

        <div className="studio-outputs">
          <div className="result"><span>Monthly bond repayment</span><strong>{formatZAR(Math.round(monthly))}</strong></div>
          <div className="result"><span>Transfer duty (SARS)</span><strong>{formatZAR(Math.round(duty))}</strong></div>
          <div className="result"><span>Upfront costs (total)</span><strong>{formatZAR(Math.round(upfront))}</strong></div>
          <div className="result"><span>5-year buy cost</span><strong className="accent">{formatZAR(Math.round(buy5yr))}</strong></div>
          <div className="result"><span>5-year rent cost</span><strong>{formatZAR(Math.round(rent5yr))}</strong></div>
          <div className="result"><span>Equity built in 5 years</span><strong style={{color:"var(--success)"}}>{formatZAR(Math.round(equity5yr))}</strong></div>
          <div className="verdict">
            <strong>Studio Verdict:</strong> Buying costs {formatZAR(Math.round(Math.abs(buy5yr-rent5yr)))} {buy5yr>rent5yr?"more":"less"} than renting over 5 years, but builds an estimated {formatZAR(Math.round(equity5yr))} in equity. {deposit < price*0.1 ? "Less than 10% deposit increases your rate." : ""}
          </div>
        </div>
      </div>

      <ProjectionTable rows={projRows} columns={[
        {key:"year",label:"Year"},{key:"rentCost",label:"Total Rent Paid"},
        {key:"buyCost",label:"Total Buy Cost"},{key:"equity",label:"Est. Equity"},
        {key:"propValue",label:"Property Value",accent:true},
      ]} 
      />

      <Explainer title="How this works — assumptions & methodology">
        <p><strong>Bond repayment</strong> uses the standard amortisation formula for a {formatZAR(price-deposit)} loan at {rate}% over 20 years.</p>
        <p><strong>Transfer duty</strong> uses the 2026/2027 SARS scale. Properties below R1.21M are fully exempt.</p>
        <p><strong>Rent escalation</strong> of {rentGrowth}% per year is applied annually — typical SA leases escalate 6-10%.</p>
        <p><strong>Property appreciation</strong> is estimated at 6% per annum — the long-run SA average.</p>
      </Explainer>
    </div>
  );
}



// Studio 2: Car vs Invest
function CarStudio() {
  const [carPrice, setCarPrice] = useState(550000)
  const [repayment, setRepayment] = useState(9500)
  const [runningCosts, setRunningCosts] = useState(4500)
  const [returnRate, setReturnRate] = useState(11)
  const [years, setYears] = useState(5)

  const depreciation = carPrice * (1 - Math.pow(0.85, years))  
  const netCarValue  = carPrice - depreciation
  const totalCarCost = (repayment + runningCosts) * 12 * years
  const investValue = futureValue(repayment, returnRate, years)
  const oppCost = investValue - netCarValue

  const projRows = Array.from({length: years}, (_,i) => {
    const yr = i + 1
    const carVal = carPrice * Math.pow(0.85, yr)
    const depSoFar = carPrice - carVal
    const investSoFar = futureValue(repayment, returnRate, yr)

    return {
      year: `Year ${yr}`,
      carValue: formatZAR(Math.round(carVal)),
      depreciation: `-${formatZAR(Math.round(depSoFar))}`,
      invested: formatZAR(Math.round(investSoFar)),
      gap: formatZAR(Math.round(investSoFar - carVal)),
    }
  })

  return (
    <div className="studio">
      <h2><IconCar /> Vehicle Finance vs Investing</h2>
      <p className="studio-sub">Visualise the true opportunity cost of financing a depreciating asset.</p>

      <div className="studio-layout">
        <div className="studio-inputs">
          <label>Car Price: <strong>{formatZAR(carPrice)}</strong></label>
          <input type="range" min={100000} max={1500000} step={10000} value={carPrice} onChange={e=>setCarPrice(+e.target.value)} />
          <label>Monthly Repayment: <strong>{formatZAR(repayment)}</strong></label>
          <input type="range" min={2000} max={25000} step={500} value={repayment} onChange={e=>setRepayment(+e.target.value)} />
          <label>Running Costs/month: <strong>{formatZAR(runningCosts)}</strong></label>
          <input type="range" min={1000} max={12000} step={250} value={runningCosts} onChange={e=>setRunningCosts(+e.target.value)} />
          <label>Investment Return: <strong>{returnRate}%</strong> p.a.</label>
          <input type="range" min={5} max={18} step={0.5} value={returnRate} onChange={e=>setReturnRate(+e.target.value)} />
          <label>Horizon: <strong>{years} years</strong></label>
          <input type="range" min={1} max={10} step={1} value={years} onChange={e=>setYears(+e.target.value)} />
          <div className="sa-note">Depreciation: 15%/yr (typical for SA). JSE All Share Index long-run return ~12% p.a.</div>
        </div>

        <div className="studio-outputs">
          <div className="result"><span>Total vehicle cost ({years}yr)</span><strong>{formatZAR(Math.round(totalCarCost))}</strong></div>
          <div className="result"><span>Est. depreciation ({years}yr)</span><strong style={{color:"var(--danger)"}}>−{formatZAR(Math.round(depreciation))}</strong></div>
          <div className="result"><span>Net car value at year {years}</span><strong>{formatZAR(Math.round(netCarValue))}</strong></div>
          <div className="result"><span>If invested at {returnRate}%</span><strong className="accent">{formatZAR(Math.round(investValue))}</strong></div>
          <div className="result"><span>Opportunity cost</span><strong style={{color:"var(--danger)"}}>{formatZAR(Math.round(oppCost))}</strong></div>
          <div className="verdict">
            <strong>Studio Verdict:</strong> Investing {formatZAR(repayment)}/month at {returnRate}% grows to {formatZAR(Math.round(investValue))} in {years} years vs a vehicle worth {formatZAR(Math.round(netCarValue))}.
          </div>
        </div>
      </div>

      <ProjectionTable rows={projRows} columns={[
        {key:"year",label:"Year"},{key:"carValue",label:"Car Value"},
        {key:"depreciation",label:"Total Depreciation"},
        {key:"invested",label:"If Invested",accent:true},{key:"gap",label:"Opportunity Cost"},
      ]}
      />

      <Explainer title="How this works — assumptions & methodology">
        <p><strong>Depreciation</strong> is modelled at 15% per year (compound) — typical for the South African new-car market.</p>
        <p><strong>Investment return</strong> assumes monthly contributions at a fixed annual rate. The JSE All Share has returned ~12-14% p.a. over 20 years including dividends.</p>
        <p><strong>Running costs</strong> are added to total vehicle cost but not invested, reflecting the real-world cost of ownership.</p>
      </Explainer>
    </div>
  );
}

// Studio 3: Local vs Offshore
function OffshoreStudio() {
  const [monthly, setMonthly] = useState(5000)
  const [offshorePct, setOffshorePct] = useState(40)
  const [localReturn, setLocalReturn] = useState(10)
  const [globalReturn, setGlobalReturn] = useState(12)
  const [years, setYears] = useState(5)

  const localPct = 100 - offshorePct
  const blended = ((localReturn * localPct / 100) + (globalReturn * offshorePct / 100)).toFixed(1)

  const projRows = Array.from({length: years}, (_,i) => {
    const yr = i + 1
    const localVal = futureValue(monthly * localPct / 100, localReturn, yr)
    const offshoreVal= futureValue(monthly * offshorePct / 100, globalReturn, yr)
    const total = localVal + offshoreVal

    return {
      year: `Year ${yr}`,
      local: formatZAR(Math.round(localVal)),
      offshore: formatZAR(Math.round(offshoreVal)),
      total: formatZAR(Math.round(total)),
      contributed: formatZAR(Math.round(monthly * 12 * yr)),
    }
  })

  const finalLocal = futureValue(monthly * localPct / 100, localReturn, years)
  const finalOffshore= futureValue(monthly * offshorePct / 100, globalReturn, years)
  const finalTotal = finalLocal + finalOffshore
  const totalContrib = monthly * 12 * years

  return (
    <div className="studio">
      <h2><IconGlobe /> Local vs Offshore Investing</h2>
      <p className="studio-sub">Model your JSE / global ETF split with Rand-hedge compounding projections.</p>

      <div className="studio-layout">
        <div className="studio-inputs">
          <label>Monthly Investment: <strong>{formatZAR(monthly)}</strong></label>
          <input type="range" min={500} max={50000} step={500} value={monthly} onChange={e=>setMonthly(+e.target.value)} />
          <label>Offshore Allocation: <strong>{offshorePct}%</strong> / Local: <strong>{localPct}%</strong></label>
          <input type="range" min={0} max={100} step={5} value={offshorePct} onChange={e=>setOffshorePct(+e.target.value)} />
          <label>Local Return: <strong>{localReturn}%</strong> p.a.</label>
          <input type="range" min={4} max={18} step={0.5} value={localReturn} onChange={e=>setLocalReturn(+e.target.value)} />
          <label>Offshore Return: <strong>{globalReturn}%</strong> p.a.</label>
          <input type="range" min={4} max={20} step={0.5} value={globalReturn} onChange={e=>setGlobalReturn(+e.target.value)} />
          <label>Horizon: <strong>{years} years</strong></label>
          <input type="range" min={1} max={10} step={1} value={years} onChange={e=>setYears(+e.target.value)} />
          <div className="sa-note">SA discretionary offshore allowance: R1M/year (no TCS required). TFSA limit: R36,000/year.</div>
        </div>

        <div className="studio-outputs">
          <div className="result"><span>Local portfolio ({localPct}%)</span><strong>{formatZAR(Math.round(finalLocal))}</strong></div>
          <div className="result"><span>Offshore portfolio ({offshorePct}%)</span><strong>{formatZAR(Math.round(finalOffshore))}</strong></div>
          <div className="result"><span>Total blended portfolio</span><strong className="accent">{formatZAR(Math.round(finalTotal))}</strong></div>
          <div className="result"><span>Total contributed</span><strong>{formatZAR(totalContrib)}</strong></div>
          <div className="result"><span>Total growth</span><strong style={{color:"var(--success)"}}>{formatZAR(Math.round(finalTotal-totalContrib))}</strong></div>
          <div className="result"><span>Blended annual return</span><strong>{blended}%</strong></div>
          <div className="verdict">
            <strong>Studio Verdict:</strong> A {localPct}/{offshorePct} split produces a {blended}% blended return. Max your TFSA (R36,000/yr) before allocating offshore — it grows tax-free.
          </div>
        </div>
      </div>

      <ProjectionTable rows={projRows} columns={[
        {key:"year",label:"Year"},{key:"contributed",label:"Contributed"},
        {key:"local",label:`Local (${localPct}%)`},
        {key:"offshore",label:`Offshore (${offshorePct}%)`},
        {key:"total",label:"Total Portfolio",accent:true},
      ]}
      />

      <Explainer title="How this works — assumptions & methodology">
        <p><strong>Future value</strong> uses the standard monthly compound growth formula — contributions are made at the start of each month.</p>
        <p><strong>Offshore return in ZAR</strong> is partly amplified by rand depreciation — the Rand-hedge benefit. Conversely, rand strengthening reduces returns.</p>
        <p><strong>SA allowances:</strong> Up to R1M offshore per year without SARS approval (Discretionary Allowance). Above that, apply for a TCS PIN.</p>
      </Explainer>
    </div>
  );
}


//SimulationLabPage
function SimulationLabPage() {
  const [activeStudio, setActiveStudio] = useState(null)
  const gridRef = useRef(null)

  // GSAP Animation
  useEffect(() => {
    if (!gridRef.current || activeStudio) return
    gsap.fromTo(
      gridRef.current.querySelectorAll(".studio-card"),
      { opacity: 0, 
        scale: 0.94 
      },
      { opacity: 1, 
        scale: 1, 
        duration: 0.45, 
        stagger: 0.12, 
        ease: "back.out(1.4)" 
      }
    );
  }, [activeStudio])

  const studios = [
    { id:"property", name:"Buy vs Rent", icon:<IconHouse />, desc:"Compare buying vs renting including SA transfer duties, bond registration, and equity building." },
    { id:"car", name:"Vehicle Finance vs Investing",icon:<IconCar />, desc:"See the true opportunity cost of financing a depreciating asset vs investing the repayment." },
    { id:"offshore", name:"Local vs Offshore", icon:<IconGlobe />, desc:"Model your JSE / global ETF allocation with Rand-hedge and compounding projections." },
  ]

  return (
    <div className="lab-page">
      <div className="page-header">
        <h1>Simulation Lab</h1>
        <p>Explore scenarios. Compare outcomes. Make confident decisions.</p>
      </div>

      {!activeStudio ? (
        <>
          <div className="studios-grid" ref={gridRef}>
            {studios.map(s => (
              <div key={s.id} className="studio-card" onClick={() => setActiveStudio(s.id)}>
                <div className="studio-icon">{s.icon}</div>
                <h3>{s.name}</h3>
                <p>{s.desc}</p>
                <button className="btn btn-secondary">Launch Studio →</button>
              </div>
            ))}
          </div>
          <div className="how-it-works">
            <h3>How the Simulation Lab works</h3>
            <p>Each studio lets you adjust inputs with sliders and instantly see the financial impact across a 5-year time horizon. South African context — SARS transfer duties, prime rate, TFSA limits, rand-hedge analysis — is baked in. Every studio includes a <strong>Studio Verdict</strong> and an expandable <strong>methodology explainer</strong> so you understand what the numbers mean.</p>
          </div>
        </>
      ) : (
        <>
          {activeStudio === "property" && <PropertyStudio />}
          {activeStudio === "car" && <CarStudio />}
          {activeStudio === "offshore" && <OffshoreStudio />}
          <button className="btn btn-outline back-btn" onClick={() => setActiveStudio(null)}>
            <IconArrowLeft /> Back to all studios
          </button>
        </>
      )}
    </div>
  );
}

export default SimulationLabPage;