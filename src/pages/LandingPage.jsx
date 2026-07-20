import { useEffect, useRef } from "react";
import { Link, Navigate } from "react-router-dom";
import { gsap } from "gsap";
import { useAuth } from "../context/AuthContext";
import { IconChart, IconCompass, IconFlask, IconFlag } from "../components/Icons";
import "../styles/LandingPage.css";

//LandingPage
function LandingPage() {
  const { authStatus } = useAuth()
  const heroRef   = useRef(null)
  const pillarsRef = useRef(null)

  // GSAP Animation 
  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } })
    if (heroRef.current) {
      tl.fromTo(
        heroRef.current.querySelectorAll("h1, .tagline, .subtitle, .hero-buttons, .demo-hint"),
        { opacity: 0, 
          y: 40 
        },
        { opacity: 1, 
          y: 0, 
          duration: 0.7, 
          stagger: 0.12 
        }
      );
    }
    if (pillarsRef.current) {
      tl.fromTo(
        pillarsRef.current.querySelectorAll(".pillar"),
        { opacity: 0, 
          y: 30 
        },
        { opacity: 1, 
          y: 0, 
          duration: 0.5, 
          stagger: 0.15 
        },
        "-=0.2"
      );
    }
  }, [])
  if (authStatus === "authed") return <Navigate to="/dashboard" replace />

  return (
    <div className="landing">
      <div className="hero" ref={heroRef}>
        <img src={`${import.meta.env.BASE_URL}Icons/logo.png`} alt="Ownex Logo" className="logo-icon" />
        <h1>OWNEX</h1>
        <p className="tagline">Open Your Way and Own Your Future</p>
        <p className="subtitle">
          Financial clarity, guidance, and exploration for high-earning young professionals in South Africa.
        </p>
        <div className="hero-buttons">
          <Link to="/login" className="btn btn-primary">Start Your Journey <IconFlag /></Link>
          <Link to="/login" className="btn btn-secondary">Learn More</Link>
        </div>
        <p className="demo-hint">Demo: <strong>Lona</strong> / <strong>12345</strong></p>
      </div>

      <div className="pillars" ref={pillarsRef}>
        <div className="pillar">
          <div className="pillar-icon"><IconChart /></div>
          <h3>Clarity</h3>
          <p>A holistic Money Snapshot showing your real financial position at a glance, with 2026/2027 SARS tax calculations built in.</p>
        </div>
        <div className="pillar">
          <div className="pillar-icon"><IconCompass /></div>
          <h3>Guidance</h3>
          <p>Three curated Strategy Tracks with 5-year milestones tailored to your goals — Property, Balanced, or Global Investor.</p>
        </div>
        <div className="pillar">
          <div className="pillar-icon"><IconFlask /></div>
          <h3>Exploration</h3>
          <p>A Simulation Lab to safely model major life decisions like Rent vs Buy or Car vs Invest before you make them.</p>
        </div>
      </div>

      <div className="sa-section">
        <div className="sa-card">
          <h3>Built for South Africa</h3>
          <p>2026/2027 SARS tax brackets, Retirement Annuities (RAs), Tax-Free Savings Accounts (TFSAs), property transfer duties, and medical aid credits — integrated into every calculation.</p>
          <div className="badges">
            <span className="badge">SARS PAYE 2026/2027</span>
            <span className="badge">RA &amp; TFSA</span>
            <span className="badge">Transfer Duty</span>
            <span className="badge">Medical Credit</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;