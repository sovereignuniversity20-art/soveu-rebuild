import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import SkyDeck from './SkyDeck'

/* The whole Cosmos exhibit as one horizontal slideshow (route /museum/sky).
 * Scholars only, like the gallery that opens it. */
export default function SkyEclipseTest() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  if (loading) return <main className="h-[100svh] bg-[#03040a]" />
  if (!user) return <Navigate to="/museum" replace />
  return <SkyDeck mode="story" standalone onClose={() => navigate('/museum/cosmos')} />
}
