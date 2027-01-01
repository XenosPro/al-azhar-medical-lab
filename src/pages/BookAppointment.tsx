import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { demo, guest, localDate, patient } from '../lib/demo'
import './BookAppointment.css'

const services = [
  'Blood Test',
  'Urine Test',
  'Routine Laboratory Test',
  'Other',
]

const timeSlots = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
]

function BookAppointment() {
  const navigate = useNavigate()

  const userId = demo.signedIn() ? patient.id : null
  const [service, setService] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const notes = ''
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!success) return
    const timer = window.setTimeout(() => navigate(userId ? '/dashboard' : '/'), 2200)
    return () => window.clearTimeout(timer)
  }, [navigate, success, userId])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    if (success) return

    if (!service || !date || !time) {
      setError('Please complete all required fields.')
      return
    }

    demo.book(service, date, time)
    setSuccess('Demo booking added in this tab. No appointment was sent.')
  }

  const today = localDate()
  const homeLink = userId ? '/dashboard' : '/'

  return (
    <main className="booking-page">
      <div className="booking-background">
        <div className="booking-glow booking-glow-one" />
        <div className="booking-glow booking-glow-two" />
        <div className="booking-grid" />
      </div>

      <header className="booking-header">
        <Link to={homeLink} className="booking-brand">
          <span className="booking-brand-mark">
            <span />
          </span>

          <span className="booking-brand-text">
            <strong>AL-AZHAR</strong>
            <small>MEDICAL LAB</small>
          </span>
        </Link>

        <Link to={homeLink} className="booking-back">
          {userId ? '← Dashboard' : '← Home'}
        </Link>
      </header>

      <section className="booking-content">
        <div className="booking-intro">
          <p className="booking-eyebrow">
            {userId ? 'PATIENT PORTAL' : 'ONLINE BOOKING'}
          </p>

          <h1>
            Book your
            <span> laboratory visit.</span>
          </h1>

          <p>
            Choose a service, date and time for a simulated visit. Refresh to reset the demo.
          </p>

          <div className="booking-info-list">
            <div>
              <span className="booking-info-icon">✓</span>
              <div>
                <strong>Simple booking</strong>
                <small>No account needed. Choose a service and time.</small>
              </div>
            </div>

            <div>
              <span className="booking-info-icon">◷</span>
              <div>
                <strong>Flexible scheduling</strong>
                <small>Select from the available time slots.</small>
              </div>
            </div>

            <div>
              <span className="booking-info-icon">↗</span>
              <div>
                <strong>
                  {userId ? 'Easy management' : 'Simulated confirmation'}
                </strong>
                <small>
                  {userId
                    ? 'Track your request from your dashboard.'
                    : 'No phone call will be made.'}
                </small>
              </div>
            </div>
          </div>

          {!userId && (
            <p className="booking-disclaimer">
              Have an account? <Link to="/login">Sign in</Link> to track your
              appointments from your dashboard.
            </p>
          )}
        </div>

        <div className="booking-card">
          <div className="booking-card-header">
            <div>
              <p>APPOINTMENT REQUEST</p>
              <h2>Choose your visit details</h2>
            </div>

            <span className="booking-secure">
              <i />
              Demo
            </span>
          </div>

          <form onSubmit={handleSubmit} className="booking-form">
            {!userId && (
              <div className="booking-form-row">
                <div className="booking-field">
                  <label htmlFor="guestName">
                    Full name
                    <span>*</span>
                  </label>

                  <input
                    id="guestName"
                    type="text"
                    readOnly value={guest.name}
                    autoComplete="off"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="booking-field">
                  <label htmlFor="guestPhone">
                    Phone number
                    <span>*</span>
                  </label>

                  <input
                    id="guestPhone"
                    type="tel"
                    readOnly value={guest.phone}
                    autoComplete="off"
                    placeholder="Demo phone"
                    maxLength={20}
                    required
                  />
                </div>
              </div>
            )}

            <div className="booking-field">
              <label htmlFor="service">
                Laboratory service
                <span>*</span>
              </label>

              <select
                id="service"
                value={service}
                onChange={(event) => setService(event.target.value)}
                required
              >
                <option value="">Select a service</option>

                {services.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="booking-form-row">
              <div className="booking-field">
                <label htmlFor="date">
                  Preferred date
                  <span>*</span>
                </label>

                <input
                  id="date"
                  type="date"
                  min={today}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                />
              </div>

              <div className="booking-field">
                <label htmlFor="time">
                  Preferred time
                  <span>*</span>
                </label>

                <select
                  id="time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  required
                >
                  <option value="">Select a time</option>

                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="booking-field">
              <div className="booking-label-row">
                <label htmlFor="notes">Additional notes</label>
                <span>Optional</span>
              </div>

              <textarea
                id="notes"
                readOnly value={notes}
                placeholder="Notes are disabled in this demo."
                rows={4}
                maxLength={500}
              />

              <small className="booking-character-count">
                {notes.length}/500
              </small>
            </div>

            {error && (
              <div className="booking-message booking-error">
                <span>!</span>
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div className="booking-message booking-success">
                <span>✓</span>
                <p>{success}</p>
              </div>
            )}

            <button
              type="submit"
              className="booking-submit"
              disabled={Boolean(success)}
            >
              {success ? 'Demo booking added' : 'Try demo booking'}
            </button>

            <p className="booking-disclaimer">
              This demo uses fictional details. No appointment is reserved.
            </p>
          </form>
        </div>
      </section>
    </main>
  )
}

export default BookAppointment
