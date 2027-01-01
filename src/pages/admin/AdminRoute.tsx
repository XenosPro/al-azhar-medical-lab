import { Navigate, useLocation } from 'react-router-dom'
import { demo } from '../../lib/demo'

// Navigation only. All visitors can explore both roles with synthetic data.
export default function DemoRoute({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  return demo.signedIn() ? children : <Navigate to="/login" state={{ pathname }} replace />
}
