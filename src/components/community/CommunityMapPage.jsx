import { useNavigate } from 'react-router-dom'
import CommunityGlobe from './CommunityGlobe'

/* shareable page for newsletters and links: /community-map */
export default function CommunityMapPage() {
  const navigate = useNavigate()
  return <CommunityGlobe onClose={() => navigate('/library/map')} closeLabel="Map Room" underNav />
}
