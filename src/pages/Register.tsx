import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { demo, patient, samplePassword } from '../lib/demo'
import './Register.css'

function Register() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function handleRegister(event: FormEvent) {
    event.preventDefault()
    demo.enter()
    navigate('/dashboard', { replace: true })
  }

  return (
    <main className="register-page">
      <div className="register-background">
        <div className="register-glow register-glow-one" />
        <div className="register-glow register-glow-two" />
        <div className="register-grid" />
      </div>

      <div className="register-shell">
        <div className="register-side">
          <Link to="/" className="register-brand">
            <span className="register-brand-mark">+</span>

            <span className="register-brand-name">
              <strong>AL-AZHAR</strong>
              <small>MEDICAL LAB</small>
            </span>
          </Link>

          <div className="register-side-content">
            <span className="register-kicker">PATIENT PORTAL</span>

            <h1>
              Better access
              <br />
              <span>to your care.</span>
            </h1>

            <p>
              Preview the patient portal using a fictional profile
              and sample laboratory visits.
            </p>

            <div className="register-feature-list">
              <div>
                <span>01</span>
                <p>Create your personal patient account</p>
              </div>

              <div>
                <span>02</span>
                <p>Request appointments online</p>
              </div>

              <div>
                <span>03</span>
                <p>Keep your laboratory visits organized</p>
              </div>
            </div>
          </div>

          <div className="register-side-footer">
            <span>Cherchell, Algeria</span>
            <span>•</span>
            <span>Al-Azhar Medical Lab</span>
          </div>
        </div>

        <div className="register-panel">
          <div className="register-card">
            <div className="register-mobile-brand">
              <Link to="/" className="register-brand">
                <span className="register-brand-mark">+</span>

                <span className="register-brand-name">
                  <strong>AL-AZHAR</strong>
                  <small>MEDICAL LAB</small>
                </span>
              </Link>
            </div>

            <div className="register-heading">
              <span className="register-section-label">
                CREATE ACCOUNT
              </span>

              <h2>Welcome.</h2>

              <p>
                Preview registration with sample details. No account will be created.
              </p>
            </div>

            <form onSubmit={handleRegister} className="register-form">
              <div className="register-field">
                <label htmlFor="full-name">Full name</label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">◎</span>

                  <input
                    id="full-name"
                    type="text"
                    readOnly
                    value={patient.name}
                    placeholder="Your full name"
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-email">Email address</label>

                <div className="register-input-wrap">
                  <span className="register-input-icon">@</span>

                  <input
                    id="register-email"
                    type="email"
                    readOnly
                    value={patient.email}
                    placeholder="you@example.com"
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <div className="register-label-row">
                  <label htmlFor="register-password">Password</label>

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                <div className="register-input-wrap">
                  <span className="register-input-icon">•••</span>

                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    readOnly
                    value={samplePassword}
                    placeholder="At least 6 characters"
                    autoComplete="off"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <div className="register-label-row">
                  <label htmlFor="confirm-password">
                    Confirm password
                  </label>

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                <div className="register-input-wrap">
                  <span className="register-input-icon">•••</span>

                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    readOnly
                    value={samplePassword}
                    placeholder="Enter your password again"
                    autoComplete="off"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="register-submit"
              >
                Enter demo
                <span>→</span>
              </button>
            </form>

            <div className="register-divider">
              <span>ALREADY REGISTERED?</span>
            </div>

            <Link to="/login" className="register-login">
              Sign in to your account
              <span>→</span>
            </Link>

            <Link to="/" className="register-back">
              ← Back to website
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Register
