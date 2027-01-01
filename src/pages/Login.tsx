import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { demo, patient, samplePassword } from '../lib/demo'
import './Login.css'

function Login() {
  const navigate = useNavigate()

  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  function handleLogin(event: FormEvent) {
    event.preventDefault()
    demo.enter()
    navigate(location.state?.pathname ?? '/dashboard', { replace: true })
  }

  return (
    <main className="login-page">
      <div className="login-background">
        <div className="login-glow login-glow-one" />
        <div className="login-glow login-glow-two" />
        <div className="login-grid" />
      </div>

      <div className="login-shell">
        <div className="login-side">
          <Link to="/" className="login-brand">
            <span className="login-brand-mark">+</span>

            <span className="login-brand-name">
              <strong>AL-AZHAR</strong>
              <small>MEDICAL LAB</small>
            </span>
          </Link>

          <div className="login-side-content">
            <span className="login-kicker">PATIENT PORTAL</span>

            <h1>
              Your healthcare,
              <br />
              <span>in one place.</span>
            </h1>

            <p>
              Manage your appointments and stay connected with
              Al-Azhar Medical Lab through a sample patient account.
            </p>

            <div className="login-feature-list">
              <div>
                <span>01</span>
                <p>Manage your appointments</p>
              </div>

              <div>
                <span>02</span>
                <p>Request laboratory visits online</p>
              </div>

              <div>
                <span>03</span>
                <p>Access your patient account</p>
              </div>
            </div>
          </div>

          <div className="login-side-footer">
            <span>Cherchell, Algeria</span>
            <span>•</span>
            <span>Al-Azhar Medical Lab</span>
          </div>
        </div>

        <div className="login-panel">
          <div className="login-card">
            <div className="mobile-brand">
              <Link to="/" className="login-brand">
                <span className="login-brand-mark">+</span>

                <span className="login-brand-name">
                  <strong>AL-AZHAR</strong>
                  <small>MEDICAL LAB</small>
                </span>
              </Link>
            </div>

            <div className="login-heading">
              <span className="login-section-label">PATIENT SIGN IN</span>

              <h2>Welcome back.</h2>

              <p>
                Sample account only. Explore both dashboards without signing in.
              </p>
            </div>

            <form onSubmit={handleLogin} className="login-form">
              <div className="login-field">
                <label htmlFor="email">Email address</label>

                <div className="login-input-wrap">
                  <span className="login-input-icon">@</span>

                  <input
                    id="email"
                    type="email"
                    readOnly
                    value={patient.email}
                    placeholder="you@example.com"
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <div className="login-label-row">
                  <label htmlFor="password">Password</label>

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                <div className="login-input-wrap">
                  <span className="login-input-icon">•••</span>

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    readOnly
                    value={samplePassword}
                    placeholder="Enter your password"
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="login-submit"
              >
                Enter demo
                <span>→</span>
              </button>
            </form>

            <div className="login-divider">
              <span>NEW PATIENT?</span>
            </div>

            <Link to="/register" className="login-register">
              Create a patient account
              <span>→</span>
            </Link>

            <Link to="/" className="login-back">
              ← Back to website
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Login
