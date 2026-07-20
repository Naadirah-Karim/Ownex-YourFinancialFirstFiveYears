import { useState, useEffect, useRef } from "react";
import { useNavigate, Navigate, Link } from "react-router-dom";
import { gsap } from "gsap";
import { useAuth } from "../context/AuthContext";
import { IconEye, IconEyeOff } from "../components/Icons";
import "../styles/LoginPage.css";

//LoginPage
function LoginPage() {
  const { login, authStatus } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const cardRef = useRef(null)

  // GSAP Animation
  useEffect(() => {
    if (!cardRef.current) return
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, 
        y: -40, 
        scale: 0.96 
      },
      { opacity: 1, 
        y: 0, 
        scale: 1, 
        duration: 0.6, 
        ease: "back.out(1.4)" 
      }
    );
  }, [])

  if (authStatus === "authed") return <Navigate to="/dashboard" replace />

  function handleLogin(e) {
    e.preventDefault()
    setError("")
    setLoading(true)
    setTimeout(() => {
      const result = login(username, password)
      if (result.success) {
        navigate("/dashboard", { replace: true })
      } else {
        setError(result.error)
        setLoading(false)
      }
    }, 400)
  }

  return (
    <div className="login-page">
      <div className="login-card" ref={cardRef}>
        <div className="login-header">
          <Link to="/" className="login-logo">OWNEX</Link>
          <p className="login-subtitle">Login in to your financial studio</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="field">
            <label>Username</label>
            <input
              type="text"
              placeholder="Lona, Yusuf, or Ethan"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <div className="demo-section">
          <p className="demo-title">Demo Accounts (password: 12345)</p>
          {["Lona", "Ethan", "Yusuf"].map(name => (
            <button
              key={name}
              className="demo-btn"
              onClick={() => { setUsername(name); setPassword("12345"); setError("") }}
            >
              <span>{name}</span>
              <span className="demo-role">
                {name === "Lona" ? "Software Engineer" : name === "Ethan" ? "Corporate Lawyer" : "Medical Consultant"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
