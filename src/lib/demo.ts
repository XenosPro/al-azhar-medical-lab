// This module is the entire demo store. No credentials, database or browser persistence.
// A full reload clears the session and restores the sample appointments.
export const patient = { id: 'sample', name: 'Demo Patient', email: 'patient@example.invalid' }
export const guest = { name: 'Demo Guest', phone: '0000 00 00 00' }
export const samplePassword = 'demo-only'
export const patientNames: Record<string, string> = {
  [patient.id]: patient.name,
  other: 'Sample Patient B',
}

export type Appointment = {
  id: string
  user_id: string | null
  guest_name: string | null
  guest_phone: string | null
  service: string
  appointment_date: string
  appointment_time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string | null
}

export function localDate(offset = 0) {
  const day = new Date()
  day.setDate(day.getDate() + offset)
  return [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0')].join('-')
}

let signedIn = false
let sequence = 0
function booking(user_id: string | null, service: string, date: string, time: string,
  status: Appointment['status']): Appointment {
  return {
    id: 'sample-' + ++sequence, user_id, service, status,
    appointment_date: date, appointment_time: time,
    guest_name: user_id ? null : guest.name,
    guest_phone: user_id ? null : guest.phone,
    notes: null,
  }
}

let rows = [
  booking(patient.id, 'Blood Test', localDate(1), '09:00', 'pending'),
  booking(patient.id, 'Routine Laboratory Test', localDate(4), '11:30', 'confirmed'),
  booking(null, 'Urine Test', localDate(2), '10:00', 'pending'),
  booking('other', 'Blood Test', localDate(-1), '08:30', 'cancelled'),
  booking(patient.id, 'Blood Test', localDate(-7), '08:00', 'completed'),
]

export const demo = {
  signedIn: () => signedIn,
  enter() { signedIn = true },
  exit() { signedIn = false },
  book(service: string, date: string, time: string) {
    rows = [booking(signedIn ? patient.id : null, service, date, time, 'pending'), ...rows]
  },
  all: () => rows,
  mine: () => rows.filter(row => row.user_id === patient.id)
    .sort((a, b) => (a.appointment_date + a.appointment_time)
      .localeCompare(b.appointment_date + b.appointment_time)),
  update(id: string, status: Appointment['status']) {
    rows = rows.map(row => row.id === id ? { ...row, status } : row)
  },
}
