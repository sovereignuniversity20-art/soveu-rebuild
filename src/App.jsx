import { HashRouter, Routes, Route } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import StarField from './components/StarField'
import Grain from './components/Grain'
import Home from './Home'
import PhilosophyPage from './components/PhilosophyPage'
import TierPage from './components/TierPage'
import ScrollToTop from './components/ScrollToTop'
import SignUp from './components/auth/SignUp'
import LogIn from './components/auth/LogIn'
import { AuthProvider } from './lib/AuthContext'

/* Routing added 2026-11-23 for the new Sovereign Philosophy page — the
 * first real second page on the site. HashRouter chosen deliberately: this
 * project's deploy base path changes by context (dev server and the
 * eventual GitHub Pages build both serve from /soveu-rebuild/; the
 * claude-artifacts live-preview snapshot serves from an unpredictable
 * per-artifact path), and BrowserRouter needs that base path threaded
 * through as its own `basename` to match routes correctly — tried first,
 * confirmed broken on the dev server ("No routes matched location
 * '/soveu-rebuild/'" in the console) because the router's default
 * basename of "/" doesn't account for it. HashRouter's #/philosophy style
 * sidesteps the whole problem: it matches purely against the URL hash,
 * which is identical regardless of what path prefix the page itself is
 * served from. The one thing this reroutes: a plain in-page anchor like
 * href="#tiers" would otherwise collide with the router's own use of the
 * hash — fixed by converting Hero's "Begin your path" link to a real
 * scrollIntoView call instead (see Hero.jsx) rather than a literal anchor. */
function App() {
  return (
    <HashRouter>
      {/* AuthProvider added 2026-11-24 for accounts (build order step 4).
       * Sits inside the router (signIn/signUp redirect via useNavigate) but
       * outside everything else, since Nav's account state and any future
       * tier-gated route all need useAuth(). */}
      <AuthProvider>
        <div className="relative min-h-screen overflow-x-hidden">
          <StarField />
          <Grain />
          <div className="relative">
            <ScrollToTop />
            <Nav />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/philosophy" element={<PhilosophyPage />} />
              {/* Tier landing pages (2026-11-25): separate routes per tier,
               * chosen over a single shared slideshow-with-state route so
               * each is its own shareable/deep-linkable URL. One TierPage
               * component, driven by src/data/tierContent.js. */}
              <Route path="/tiers/origins" element={<TierPage tier="origins" />} />
              <Route path="/tiers/rooted" element={<TierPage tier="rooted" />} />
              <Route path="/tiers/vanguard" element={<TierPage tier="vanguard" />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/login" element={<LogIn />} />
            </Routes>
            <Footer />
          </div>
        </div>
      </AuthProvider>
    </HashRouter>
  )
}

export default App
