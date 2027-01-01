
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { demo, patientNames, type Appointment } from '../../lib/demo'
import './AdminDashboard.css'

function AdminDashboard() {
  const [appointments, setAppointments] = useState(demo.all)

  function loadAppointments() {
    setAppointments(demo.all())
  }

  function updateStatus(id: string, status: Appointment['status']) {
    demo.update(id, status)
    loadAppointments()
  }

  const pendingCount = appointments.filter(
    (appointment) => appointment.status === 'pending',
  ).length

  const confirmedCount = appointments.filter(
    (appointment) => appointment.status === 'confirmed',
  ).length

  const cancelledCount = appointments.filter(
    (appointment) => appointment.status === 'cancelled',
  ).length

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <span className="admin-label">
            AL-AZHAR MEDICAL LAB
          </span>

          <h1>Admin Dashboard</h1>

          <p>Manage fictional appointments. Refresh the page to reset.</p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/"
            className="admin-refresh"
            style={{ textDecoration: 'none' }}
          >
            ← Back to Home
          </Link>

          <button
            type="button"
            className="admin-refresh"
            onClick={loadAppointments}
          >
            Refresh
          </button>
        </div>
      </header>

      <section className="admin-stats">
        <div className="admin-stat">
          <span>Total</span>
          <strong>{appointments.length}</strong>
        </div>

        <div className="admin-stat">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>

        <div className="admin-stat">
          <span>Confirmed</span>
          <strong>{confirmedCount}</strong>
        </div>

        <div className="admin-stat">
          <span>Cancelled</span>
          <strong>{cancelledCount}</strong>
        </div>
      </section>

      <section className="admin-table-card">
        <div className="admin-table-header">
          <div>
            <span className="admin-label">
              APPOINTMENTS
            </span>

            <h2>Appointment requests</h2>
          </div>

          <span className="appointment-count">
            {appointments.length} records
          </span>
        </div>

        {appointments.length === 0 ? (
          <div className="empty-state">
            <strong>No appointments yet</strong>

            <p>
              New appointment requests will appear here.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => {
                  const isGuest = !appointment.user_id
                  const patientName = appointment.user_id
                    ? patientNames[appointment.user_id] ?? 'Registered patient'
                    : appointment.guest_name ?? 'Demo Guest'

                  return (
                    <tr key={appointment.id}>
                      <td>
                        <div className="patient-cell">
                          <strong>{patientName}</strong>

                          {appointment.guest_phone && (
                            <small>
                              {appointment.guest_phone}
                            </small>
                          )}
                        </div>
                      </td>

                      <td>{appointment.service}</td>

                      <td>
                        {new Date(
                          `${appointment.appointment_date}T00:00:00`,
                        ).toLocaleDateString('en-GB')}
                      </td>

                      <td>
                        {appointment.appointment_time.slice(0, 5)}
                      </td>

                      <td>
                        <span
                          className={`appointment-type ${
                            isGuest ? 'guest' : 'registered'
                          }`}
                        >
                          {isGuest ? 'Guest' : 'Patient'}
                        </span>
                      </td>

                      <td>
                        <select
                          className={`status-select status-${appointment.status}`}
                          value={appointment.status}
                          onChange={(event) =>
                            updateStatus(
                              appointment.id,
                              event.target.value as Appointment['status'],
                            )
                          }
                        >
                          <option value="pending">
                            Pending
                          </option>

                          <option value="confirmed">
                            Confirmed
                          </option>

                          <option value="completed">Completed</option>
                          <option value="cancelled">
                            Cancelled
                          </option>
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default AdminDashboard
