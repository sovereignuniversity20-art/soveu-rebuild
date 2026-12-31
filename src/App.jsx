import { lazy, Suspense, useEffect, useState } from 'react'
import SkyEclipseTest from './components/museum/SkyEclipseTest'
import EclipseWatch from './components/museum/EclipseWatch'
import MuseumHall from './components/museum/MuseumHall'
import MuseumGallery from './components/museum/MuseumGallery'
import KushExhibit from './components/museum/KushExhibit'
import KushGallery from './components/museum/KushGallery'
import LibraryHall from './components/library/LibraryHall'
import LibraryRoom from './components/library/LibraryRoom'
const CommunityMapPage = lazy(() => import('./components/community/CommunityMapPage'))
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import StarField from './components/StarField'
import Grain from './components/Grain'
import Home from './Home'
import PhilosophyPage from './components/PhilosophyPage'
import PathsPage from './components/PathsPage'
import TierPage from './components/TierPage'
import ScrollToTop from './components/ScrollToTop'
import SignUp from './components/auth/SignUp'
import LogIn from './components/auth/LogIn'
import ForgotPassword from './components/auth/ForgotPassword'
import ResetPassword from './components/auth/ResetPassword'
import AuthTransitionOverlay from './components/auth/AuthTransitionOverlay'
import BackToTop from './components/BackToTop'
import Hub from './components/Hub'
import AdminAnnouncements from './components/admin/AdminAnnouncements'
import AdminModeration from './components/admin/AdminModeration'
import ScholarHall from './components/scholarhall/ScholarHall'
import ClassroomDoors from './components/classroom/ClassroomDoors'
import ClassDetail from './components/classroom/ClassDetail'
import ModulePage from './components/classroom/ModulePage'
import ArcadePage from './components/arcade/ArcadePage'
import PortfolioPage from './components/portfolio/PortfolioPage'
// Arrival (2026-12-10): parallax proof of the walk-in front page, unlisted.
const ArrivalScene = lazy(() => import('./components/arrival/ArrivalScene'))

// Dev-only draft previews (2026-11-30): Vite replaces import.meta.env.DEV
// with `false` in production builds, so this lazy import and the drafts it
// pulls in are dropped from the production bundle entirely.
const DraftModulePreview = import.meta.env.DEV ? lazy(() => import('./components/classroom/DraftModulePreview')) : null
// Dev-only parental consent draft (2026-12-03), same pattern: for Hero and
// her attorney to click through; not wired to Supabase, not in production.
const ConsentPrototype = import.meta.env.DEV ? lazy(() => import('./components/consent/ConsentPrototype')) : null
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
  const { user, loading, playAuthTransition } = useAuth()
  // Stay black while sign-in is being checked or the portal blast is about
  // to play (2026-12-11, Hero: "fix so that explosion happens first and no
  // peek of parallax scene"). Coming back from Google sign-in lands here, and
  // the visitor gate used to flash for a moment before the blast started.
  const [pending, setPending] = useState(() => typeof window !== 'undefined' && !!sessionStorage.getItem('soveu_auth_transition_pending'))
  // Safety net: if a sign-in was started but never finished (someone backed
  // out of Google sign-in), drop the stale marker after a few seconds so the
  // home page doesn't stay black.
  useEffect(() => {
    if (!pending || user) return
    const id = setTimeout(() => {
      sessionStorage.removeItem('soveu_auth_transition_pending')
      setPending(false)
    }, 3500)
    return () => clearTimeout(id)
  }, [pending, user])
  if (loading || (pending && !user) || playAuthTransition) return <div className="min-h-[100svh] bg-black" aria-busy="true" />
  if (user) return <Hub />
  return <Home />
}

/* Switched from HashRouter to BrowserRouter 2026-11-27 for the Cloudflare
 * Pages migration. HashRouter's #/philosophy-style URLs were never actually
 * indexable -- crawlers generally don't treat a hash fragment as a distinct
 * page, which made every route but "/" invisible to search. That's no
 * longer a problem now that `base` is a fixed '/' (vite.config.js) instead
 * of a context-dependent repo subpath, and the host serves a real
 * SPA-fallback rewrite (see wrangler.jsonc's assets.not_found_handling) so
 * a direct hit on /philosophy or /tiers/rooted resolves to index.html
 * instead of 404ing.
 * Hero.jsx's "Begin your path" link already uses a real scrollIntoView
 * call rather than an href="#tiers" anchor (done when HashRouter was first
 * adopted, to avoid colliding with the router's own hash usage), so no
 * change needed there -- it keeps working the same under BrowserRouter. */
function App() {
  return (
    <BrowserRouter>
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
          {/* Fixed, floating, scroll-triggered -- lives globally (2026-11-28,
           * see BackToTop.jsx's own comment) rather than per-page, so it
           * covers Philosophy (Hero's explicit second ask) and everywhere
           * else without a separate import on each page. */}
          <BackToTop />
          <div className="relative min-h-screen overflow-x-clip">
            <StarField />
            <Grain />
            <div className="relative">
              <ScrollToTop />
              <Nav />
              <Routes>
                <Route path="/" element={<HomeOrHub />} />
                <Route path="/philosophy" element={<PhilosophyPage />} />
                <Route path="/paths" element={<PathsPage />} />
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
                {/* Admin: the campus Announcements board (2026-12-12). */}
                <Route path="/admin/announcements" element={<AdminAnnouncements />} />
                <Route path="/admin/moderation" element={<AdminModeration />} />
                {/* Classroom (build order step 6, ported 2026-11-27 from the
                 * parked mockup artifact). Doors -> a class's module list ->
                 * a single module's reading surface. */}
                <Route path="/classroom" element={<ClassroomDoors />} />
                <Route path="/classroom/:slug" element={<ClassDetail />} />
                <Route path="/classroom/:slug/module/:orderIndex" element={<ModulePage />} />
                {/* Arcade (build order step 8, 2026-11-29). Fully open --
                 * no tier gate, per Hero's call during planning. */}
                <Route path="/arcade" element={<ArcadePage />} />
                {/* Library atrium (2026-12-17). First slice: three rooms, all "Coming soon". Nothing links here yet. */}
                <Route
                  path="/community-map"
                  element={
                    <Suspense fallback={null}>
                      <CommunityMapPage />
                    </Suspense>
                  }
                />
                <Route path="/library" element={<LibraryHall />} />
                <Route path="/library/:room" element={<LibraryRoom />} />
                <Route path="/museum" element={<MuseumHall />} />
                <Route path="/museum/cosmos" element={<MuseumGallery />} />
                <Route path="/museum/cosmos/eclipse-watch" element={<EclipseWatch />} />
                <Route path="/museum/scholar-hall" element={<ScholarHall />} />
                <Route path="/museum/kush" element={<KushGallery />} />
                <Route path="/museum/kush/story" element={<KushExhibit />} />
                <Route path="/museum/sky" element={<SkyEclipseTest />} />
                <Route path="/museum/sky-test" element={<SkyEclipseTest />} />
                {/* Renamed "My Portfolio" (2026-12-11, Hero); /vault still works for old links. */}
                <Route path="/portfolio" element={<PortfolioPage />} />
                <Route path="/vault" element={<PortfolioPage />} />
                <Route
                  path="/arrival"
                  element={
                    <Suspense fallback={null}>
                      <ArrivalScene />
                    </Suspense>
                  }
                />
                {ConsentPrototype && (
                  <Route
                    path="/preview-consent"
                    element={
                      <Suspense fallback={null}>
                        <ConsentPrototype />
                      </Suspense>
                    }
                  />
                )}
                {DraftModulePreview && (
                  <Route
                    path="/preview/:draftKey"
                    element={
                      <Suspense fallback={null}>
                        <DraftModulePreview />
                      </Suspense>
                    }
                  />
                )}
              </Routes>
              <Footer />
            </div>
          </div>
        </AuthProvider>
      </BlackFadeProvider>
    </BrowserRouter>
  )
}

export default App
