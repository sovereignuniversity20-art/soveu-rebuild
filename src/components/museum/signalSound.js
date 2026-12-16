/* Three short sounds made for SoveU to suggest radio signals. Not recordings.
 * buildSignal(ctx, id, dest) starts a sound and returns a stop() function.
 * Works with a live AudioContext or an OfflineAudioContext (used to test it). */

export function buildSignal(ctx, id, dest, level = 0.5) {
  const sr = ctx.sampleRate
  const t0 = ctx.currentTime
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, t0)
  master.gain.exponentialRampToValueAtTime(level, t0 + 0.25)
  master.connect(dest)
  const nodes = []

  const noiseBuf = ctx.createBuffer(1, sr * 2, sr)
  const nd = noiseBuf.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  const noise = () => {
    const s = ctx.createBufferSource()
    s.buffer = noiseBuf
    s.loop = true
    nodes.push(s)
    return s
  }

  if (id === 'maser') {
    // a shimmering, slowly sweeping whistle of filtered static
    const n = noise()
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1100
    bp.Q.value = 9
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.frequency.value = 0.3
    lfoGain.gain.value = 600
    lfo.connect(lfoGain)
    lfoGain.connect(bp.frequency)
    const makeup = ctx.createGain()
    makeup.gain.value = 5
    n.connect(bp)
    bp.connect(makeup)
    makeup.connect(master)
    const hum = ctx.createOscillator()
    const hg = ctx.createGain()
    hum.frequency.value = 164
    hg.gain.value = 0.08
    hum.connect(hg)
    hg.connect(master)
    n.start()
    lfo.start()
    hum.start()
    nodes.push(lfo, hum)
  } else if (id === 'pulsar') {
    // a click train, one tick every 89 ms, over faint static
    const period = Math.round(0.089 * sr)
    const buf = ctx.createBuffer(1, period, sr)
    const d = buf.getChannelData(0)
    for (let i = 0; i < Math.min(period, Math.round(0.02 * sr)); i++) {
      const t = i / sr
      d[i] = Math.sin(2 * Math.PI * 640 * t) * Math.exp(-t * 260)
    }
    const clicks = ctx.createBufferSource()
    clicks.buffer = buf
    clicks.loop = true
    const cg = ctx.createGain()
    cg.gain.value = 1.7
    clicks.connect(cg)
    cg.connect(master)
    clicks.start()
    nodes.push(clicks)
    const hiss = noise()
    const hf = ctx.createBiquadFilter()
    hf.type = 'highpass'
    hf.frequency.value = 2500
    const hg = ctx.createGain()
    hg.gain.value = 0.06
    hiss.connect(hf)
    hf.connect(hg)
    hg.connect(master)
    hiss.start()
  } else {
    // two tones that start apart and slowly come into step, like linked telescopes
    const mk = (f, pan) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(f, t0)
      g.gain.value = 0.55
      o.connect(g)
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner()
        p.pan.value = pan
        g.connect(p)
        p.connect(master)
      } else g.connect(master)
      o.start()
      nodes.push(o)
      return o
    }
    const a = mk(320, -0.7)
    const b = mk(332, 0.7)
    a.frequency.linearRampToValueAtTime(326, t0 + 8)
    b.frequency.linearRampToValueAtTime(326.4, t0 + 8)
  }

  return () => {
    const t = ctx.currentTime
    try {
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(master.gain.value, t)
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)
    } catch {}
    setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop()
        } catch {}
      })
      try {
        master.disconnect()
      } catch {}
    }, 200)
  }
}

/* Live playback helper. Call start() straight from a click so the browser allows sound. */
export function createPlayer() {
  let ctx = null
  let stopFn = null
  return {
    start(id) {
      if (stopFn) stopFn()
      stopFn = null
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return false
      if (!ctx) ctx = new AC()
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback'
      } catch {}
      ctx.resume?.()
      stopFn = buildSignal(ctx, id, ctx.destination)
      return true
    },
    stop() {
      if (stopFn) stopFn()
      stopFn = null
    },
  }
}
