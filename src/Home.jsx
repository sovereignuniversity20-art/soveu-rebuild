import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import ArrivalScene from './components/arrival/ArrivalScene'

export default function Home() {
  // Supports Nav.jsx's "Paths" menu item being clicked from somewhere other
  // than "/" (2026-11-27): a same-page click just calls scrollIntoView
  // directly (same pattern as Hero.jsx's own "Begin your path" button), but
  // that only works once Home is already mounted. From another page, Nav
  // instead navigates here with `state: { scrollToTiers: true }` and this
  // effect finishes the job once this component actually exists in the DOM
  // to scroll within. Runs after ScrollToTop's own reset-to-top effect
  // (both are plain useEffects committed in the same pass; this one's
  // behavior: 'smooth' scroll naturally starts after that instant jump).
  const location = useLocation()
  useEffect(() => {
    if (location.state?.scrollToTiers) {
      document.getElementById('tiers')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.state])

  // Arrival became the home page on 2026-12-10 (Hero: "Make arrival the
  // live homepage"). It keeps every section the old home page had (the
  // story, Approaches to Learning, the paths and the call to action) below
  // the gate. Hero.jsx is no longer used here but is kept in the repo.
  return <ArrivalScene />
}
