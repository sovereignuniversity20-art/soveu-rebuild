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
import ForgotPassword from './components/auth/ForgotPassword'
import ResetPassword from './components/auth/ResetPassword'
import AuthTransitionOverlay from './components/auth/AuthTransitionOverlay'
import Hub from './components/Hub'
import ClassroomDoors from './components/classroom/ClassroomDoors'
import ClassDetail from './components/classroom/ClassDetail'
import ModulePage from './components/classroom/ModulePage'
import { AuthProvider, useAuth } from './lib/AuthContext'
import { BlackFadeProvider } from './lib/BlackFadeContext'

/* "/" renders Hub when signed in, Home (the marketing page) otherwise --
 * added 2026-11-27 per Hero's direct request ("make 'Hub' the homepage when
 * logged in, keep the current homepage for visitors"). This reverses the
 * earlier "no logged-in/out branching on '/'" recommendation from the
 * original Hub build -- Hero's instruction here is explicit and supersedes
 * that. While the initial session check is still running (`loading`), this
 * renders Home rather than flashing a blank screen or guessing -- a visitor
 * or a returning signed-in user both see something immediately, and a
 * signed-in user's view corrects itself a beat later once `loading`
 * resolves, same as Nav's own account-state section already does. */
function HomeOrHub() {
  const { user, loading } = useAuth()
  if (!loading && user) return <Hub />
  return <Home />
}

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
      <BlackFadeProvider>
        <AuthProvider>
          {/* Rendered outside <Routes> on purpose: this overlay triggers its
           * own navigation (to /hub) partway through its sequence, so it has
           * to survive whatever route it's covering mid-transition. See
           * AuthTransitionOverlay.jsx. */}
          <AuthTransitionOverlay />
          <div className="relative min-h-screen overflow-x-hidden">
            <StarField />
            <Grain />
            <div className="relative">
              <ScrollToTop />
              <Nav />
              <Routes>
                <Route path="/" element={<HomeOrHub />} />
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
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                {/* Post-login hub (2026-11-27): Library/Arcade/Bookstore/
                 * Classroom tiles -- see Hub.jsx for which are real yet. */}
                <Route path="/hub" element={<Hub />} />
                {/* Classroom (build order step 6, ported 2026-11-27 from the
                 * parked mockup artifact). Doors -> a class's module list ->
                 * a single module's reading surface. */}
                <Route path="/classroom" element={<ClassroomDoors />} />
                <Route path="/classroom/:slug" element={<ClassDetail />} />
                <Route path="/classroom/:slug/module/:orderIndex" element={<ModulePage />} />
              </Routes>
              <Footer />
            </div>
          </div>
        </AuthProvider>
      </BlackFadeProvider>
    </HashRouter>
  )
}

export default App
