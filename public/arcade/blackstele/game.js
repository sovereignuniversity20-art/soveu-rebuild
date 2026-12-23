/* The Black Stele Protocol: engine. Nothing advances by itself. Progress is saved only in this browser (localStorage); no names, accounts or network calls. */
(function () {
  var D = window.BS, M = D.MISSIONS, KEY = 'soveu.blackstele.v1', GATE = 6
  var app = document.getElementById('app')
  var S = load() || fresh()
  var ui = { m: null, s: 0, tmp: {} }
  function fresh() { return { done: [], frag: 0, codex: [], started: false, resume: null, ending: null, act2: false, insight: 4, hints: {} } }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (!(v && v.done)) return null; if (v.insight == null) v.insight = 4; if (!v.hints) v.hints = {}; return v } catch (e) { return null } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;') }
  function mission(n) { return M[n - 1] }
  function isDone(n) { return S.done.indexOf(n) >= 0 }
  function unlocked(n) { return n === 1 || isDone(n - 1) }
  function clear() { app.innerHTML = ''; window.scrollTo(0, 0) }

  function bar(showSave) {
    var b = el('div', 'bar')
    b.innerHTML = '<div class="stat" id="stat">' + statHtml() + '</div>'
    var btns = el('div', 'btns')
    var hub = el('button', 'sm', 'Hub'); hub.onclick = function () { saveHere(); hubScreen() }
    var cx = el('button', 'sm', 'Codex (' + S.codex.length + ')'); cx.onclick = function () { saveHere(); codexScreen() }
    btns.appendChild(hub); btns.appendChild(cx)
    if (showSave !== false) { var sv = el('button', 'sm', 'Save & Exit'); sv.onclick = function () { saveHere(); savedScreen() }; btns.appendChild(sv) }
    b.appendChild(btns); return b
  }
  function statHtml() { return 'Mission Progress: <b>' + S.done.length + ' / 11</b> &nbsp; Fragments: <b>' + S.frag + '</b> &nbsp; <span class="ins">Insight: <b>' + S.insight + '</b></span>' }
  function refreshBar() { var e = document.getElementById('stat'); if (e) e.innerHTML = statHtml() }
  function saveHere() { if (ui.m) S.resume = { m: ui.m, s: ui.s }; save() }

  function intro() {
    clear(); ui.m = null
    app.appendChild(el('h1', '', D.INTRO.title))
    app.appendChild(el('p', '', D.INTRO.tag))
    var st = el('div', 'stele'); st.innerHTML = '<h2>' + D.INTRO.stele[0] + '</h2>' + D.INTRO.stele.slice(1).map(function (t) { return '<p>' + t + '</p>' }).join('')
    app.appendChild(st)
    if (S.started) {
      var c = el('button', 'primary', 'Continue'); c.onclick = function () { if (S.resume) { go(S.resume.m, S.resume.s) } else hubScreen() }; app.appendChild(c)
      var n = el('button', 'ghost', 'Start over'); n.onclick = function () { if (confirm('Start over? Your saved progress will be erased.')) { S = fresh(); save(); intro() } }; app.appendChild(n)
    } else {
      var s = el('button', 'primary', 'Begin'); s.onclick = function () { S.started = true; save(); hubScreen() }; app.appendChild(s)
    }
    app.appendChild(el('p', 'small', 'Progress is saved on this device only. No names or accounts are used.'))
  }

  function hubScreen() {
    clear(); ui.m = null
    app.appendChild(bar(false))
    app.appendChild(el('h1', '', 'Mission Hub'))
    var pct = Math.round(S.done.length / 11 * 100)
    app.appendChild(el('div', 'card', '<div class="who">Mission Progress: ' + S.done.length + ' / 11</div><div class="meter"><i style="width:' + pct + '%"></i></div><div class="small">Stele fragments: ' + S.frag + '. Insight: ' + S.insight + '. Missions 1 to 5 are Foundations. Missions 6 to 11 are Deep Analysis. A hint costs 1 Insight. Solving a puzzle for the first time earns 1.</div>'))
    var st = el('div', 'stele'); st.innerHTML = '<h2>' + D.INTRO.stele[0] + '</h2><p>' + D.INTRO.stele[1] + '</p><p>' + D.INTRO.stele[2] + '</p><p>' + D.INTRO.stele[3] + '</p>'
    app.appendChild(st)
    var last = ''
    var ul = el('ul', 'mlist')
    M.forEach(function (m) {
      if (m.act !== last) { last = m.act; var k = el('li', 'kicker', m.act === 'Foundations' ? 'Foundations: Missions 1 to 5' : 'Deep Analysis: Missions 6 to 11'); ul.appendChild(k) }
      var lock = !unlocked(m.n) || (m.gate && S.frag < m.gate)
      var li = el('li', 'mrow' + (isDone(m.n) ? ' done' : '') + (lock ? ' locked' : ''))
      li.innerHTML = '<div><div class="t">Mission ' + m.n + ': ' + esc(m.title) + '</div><div class="s">' + (isDone(m.n) ? 'Complete' : lock ? (m.gate && unlocked(m.n) ? 'Needs ' + m.gate + ' fragments' : 'Locked') : 'Ready') + '</div></div>'
      var b = el('button', 'sm', isDone(m.n) ? 'Replay' : 'Open'); if (lock) b.disabled = true
      b.onclick = function () { go(m.n, 0) }
      li.appendChild(b); ul.appendChild(li)
    })
    app.appendChild(ul)
    if (S.ending) app.appendChild(el('div', 'card', '<div class="who">Your ending</div><p>' + esc(S.ending.line) + '</p>'))
    var back = el('button', 'ghost', 'Title screen'); back.onclick = intro; app.appendChild(back)
  }

  function codexScreen() {
    clear(); app.appendChild(bar(false)); app.appendChild(el('h1', '', 'Codex'))
    if (!S.codex.length) app.appendChild(el('p', '', 'Nothing unlocked yet. Entries appear as you solve puzzles.'))
    S.codex.forEach(function (c) { app.appendChild(el('div', 'card', '<div class="who">' + esc(c[0]) + '</div><p>' + esc(c[1]) + '</p>')) })
    var b = el('button', 'primary', ui.m ? 'Back to the mission' : 'Back to the hub'); b.onclick = function () { ui.m ? go(ui.m, ui.s) : hubScreen() }; app.appendChild(b)
  }

  function savedScreen() {
    clear(); app.appendChild(el('h1', '', 'Progress saved'))
    app.appendChild(el('div', 'card', '<p>Your progress is saved on this device. You can close this window now and return any time. Choose Continue to pick up exactly where you stopped.</p>'))
    var c = el('button', 'primary', 'Continue'); c.onclick = function () { S.resume ? go(S.resume.m, S.resume.s) : hubScreen() }; app.appendChild(c)
  }

  function go(n, s) { ui.m = n; ui.s = s || 0; ui.tmp = {}; render() }

  function advance(scr) {
    var m = mission(ui.m)
    if (scr.frag && ui.s === m.screens.length - 1) { /* fragment taken on a say screen */ S.frag += scr.frag }
    if (ui.s < m.screens.length - 1) { ui.s++; ui.tmp = {}; saveHere(); render(); return }
    if (!isDone(m.n)) S.done.push(m.n)
    S.done.sort(function (a, b) { return a - b })
    var next = M[m.n]
    if (scr.act2 && !S.act2) { S.act2 = true; ui.m = null; S.resume = { m: 6, s: 0 }; save(); act2Screen(); return }
    if (scr.hub || !next) { ui.m = null; S.resume = null; save(); hubScreen(); return }
    S.resume = { m: next.n, s: 0 }; save(); go(next.n, 0)
  }
  function act2Screen() {
    clear(); app.appendChild(bar(false)); app.appendChild(el('h1', '', D.ACT2.title))
    app.appendChild(el('div', 'card', D.ACT2.body.map(function (t) { return '<p>' + t + '</p>' }).join('')))
    var b = el('button', 'primary', D.ACT2.btn); b.onclick = function () { go(6, 0) }; app.appendChild(b)
  }

  function portrait(w) {
    var m = { 'FIELD DIRECTOR': ['FD', ''], 'SYSTEM': ['SYS', 'sys'], 'CURATOR (SIMULATED)': ['CUR', 'cur'] }[w]
    return m ? '<span class="por ' + m[1] + '" aria-hidden="true">' + m[0] + '</span>' : ''
  }
  function docs(parent) {
    var g = el('div', 'two stackm')
    g.innerHTML = '<div class="doc"><h3>Document A</h3><p>' + esc(D.DOC_A) + '</p></div><div class="doc"><h3>Document B</h3><p>' + esc(D.DOC_B) + '</p></div>'
    parent.appendChild(g)
  }

  function winPanel(scr, box, done) {
    box.querySelectorAll('.fb.bad').forEach(function (x) { x.remove() })
    var w = scr.win
    var fb = el('div', 'fb good', '<b>YOU:</b> \u201C' + esc(w.you) + '\u201D' + (scr.explain ? '<p style="margin:10px 0 0">' + esc(scr.explain) + '</p>' : '') + (w.note ? '<p class="small" style="margin:10px 0 0">' + esc(w.note) + '</p>' : ''))
    box.appendChild(fb)
    if (w.codex) {
      var have = S.codex.some(function (c) { return c[0] === w.codex[0] })
      if (!have) { S.codex.push(w.codex); if (w.frag) S.frag += w.frag; S.insight += 1; save(); refreshBar() }
      box.appendChild(el('div', 'codex', '<b>Codex unlocked: ' + esc(w.codex[0]) + '</b>' + (have ? '' : ' <span class="gain">+1 Insight</span>') + '<p style="margin:6px 0 0">' + esc(w.codex[1]) + '</p>'))
    }
    var nx = el('button', 'primary', 'Next'); nx.onclick = done; box.appendChild(nx)
  }
  function wrong(box, scr) {
    var old = box.querySelector('.fb.bad'); if (old) old.remove()
    var f = el('div', 'fb bad', esc(scr.wrong)); f.setAttribute('role', 'status'); f.className = 'fb bad'; box.appendChild(f)
  }
  function hintBtn(box, scr) {
    if (!scr.hint) return
    var key = ui.m + ':' + ui.s, d = null
    var h = el('button', 'ghost')
    function paint() {
      var bought = !!S.hints[key]
      h.disabled = !bought && S.insight < 1
      h.textContent = bought ? (d ? 'Hide the hint' : 'Show the hint') : (S.insight < 1 ? 'No Insight left. Solving new puzzles earns more.' : 'Spend 1 Insight for a hint (you have ' + S.insight + ')')
    }
    h.onclick = function () {
      if (!S.hints[key]) { if (S.insight < 1) return; S.insight -= 1; S.hints[key] = 1; save(); refreshBar() }
      if (d) { d.remove(); d = null } else { d = el('div', 'hint', esc(scr.hint)); h.after(d) }
      paint()
    }
    paint(); box.appendChild(h)
  }

  function render() {
    var m = mission(ui.m), scr = m.screens[ui.s]
    clear(); app.appendChild(bar())
    app.appendChild(el('div', 'kicker', 'Mission ' + m.n + ' of 11 \u00B7 ' + m.act))
    app.appendChild(el('h1', '', esc(m.title)))
    var box = el('div', ''); app.appendChild(box)
    var k = scr.k
    if (k === 'say') {
      var c = el('div', 'card', '<div class="who">' + portrait(scr.who) + '<span>' + esc(scr.who) + '</span></div>' + scr.text.map(function (t) { return '<p>' + esc(t) + '</p>' }).join(''))
      if (scr.docs) docs(c)
      box.appendChild(c)
      var b = el('button', 'primary', scr.btn || 'Next'); b.onclick = function () { advance(scr) }; box.appendChild(b)
      if (scr.act2 || scr.frag) { /* fragment is added in advance() */ }
      return
    }
    box.appendChild(el('div', 'card', '<div class="who">Puzzle</div><p>' + esc(scr.prompt) + '</p>'))
    if (scr.map) { var f = el('figure'); f.innerHTML = '<img src="' + scr.map + '" alt="' + esc(scr.mapAlt || '') + '"><figcaption>Schematic map: river course simplified, positions approximate.</figcaption>'; box.appendChild(f) }
    if (scr.maps) mapsView(box)
    if (scr.docs) docs(box)
    var area = el('div'); box.appendChild(area)
    var after = el('div'); box.appendChild(after)
    var solved = function () { area.querySelectorAll('button').forEach(function (b) { b.disabled = true }); winPanel(scr, after, function () { advance(scr) }) }
    if (k === 'choice') {
      var sel = null; var btns = []
      scr.options.forEach(function (o, i) { var b = el('button', 'opt', esc(o.t)); b.setAttribute('aria-pressed', 'false'); b.onclick = function () { sel = i; btns.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false') }); ck.disabled = false }; btns.push(b); area.appendChild(b) })
      var ck = el('button', 'primary', 'Check answer'); ck.disabled = true
      ck.onclick = function () { if (scr.options[sel].ok) { ck.remove(); solved() } else wrong(after, scr) }
      area.appendChild(ck); hintBtn(area, scr)
    } else if (k === 'binary') {
      var pair = el('div', 'two stackm'); var chosen = null; var cards = []
      ;[scr.a, scr.b].forEach(function (o, i) {
        var txt = o.t === 'DOC_A' ? D.DOC_A : o.t === 'DOC_B' ? D.DOC_B : o.t
        var b = el('button', 'opt', '<b style="color:var(--gold)">' + esc(o.label) + '</b><br>' + esc(txt)); b.setAttribute('aria-pressed', 'false')
        b.onclick = function () { chosen = o; cards.forEach(function (x) { x.setAttribute('aria-pressed', 'false') }); b.setAttribute('aria-pressed', 'true'); ck.disabled = false }
        cards.push(b); pair.appendChild(b)
      })
      area.appendChild(pair)
      var ck = el('button', 'primary', 'Check answer'); ck.disabled = true
      ck.onclick = function () { if (chosen.ok) { ck.remove(); solved() } else wrong(after, scr) }
      area.appendChild(ck); hintBtn(area, scr)
    } else if (k === 'sequence') {
      var order = []; var list = el('div')
      if (scr.fixedTop) list.appendChild(el('div', 'opt fixed', '<span class="num">\u2191</span>' + esc(scr.fixedTop)))
      var rows = {}
      scr.items.forEach(function (it) {
        var b = el('button', 'opt'); b.onclick = function () { var at = order.indexOf(it.id); if (at >= 0) order.splice(at, 1); else order.push(it.id); paint() }; rows[it.id] = b; list.appendChild(b)
      })
      var ck = el('button', 'primary', 'Check order'); var rs = el('button', 'ghost', 'Clear my order'); rs.onclick = function () { order = []; paint() }
      function paint() {
        scr.items.forEach(function (it) { var at = order.indexOf(it.id); rows[it.id].innerHTML = (at >= 0 ? '<span class="num">' + (at + 1) + '</span>' : '<span class="num" style="background:transparent;border:1px solid var(--gold2);color:var(--mute)">\u2022</span>') + esc(it.t); rows[it.id].setAttribute('aria-pressed', at >= 0 ? 'true' : 'false') })
        ck.disabled = order.length !== scr.items.length
      }
      ck.onclick = function () {
        var ok = order.every(function (id, i) { return id === scr.answer[i] })
        if (ok) { ck.remove(); rs.remove(); if (scr.names) after.appendChild(el('div', 'fb good', scr.answer.map(function (id) { return scr.names[id] }).join(', then ') + '.')); solved() } else wrong(after, scr)
      }
      area.appendChild(el('p', 'small', 'Tap the choices in the order you want. Tap a number again to remove it. ' + (scr.fixedTop ? 'Egypt stays on top.' : '')))
      area.appendChild(list); area.appendChild(ck); area.appendChild(rs); hintBtn(area, scr); paint()
    } else if (k === 'pick') {
      var pickd = []; var btns2 = {}
      area.appendChild(el('p', 'small', 'Choose exactly ' + scr.n + '.'))
      scr.options.forEach(function (o) {
        var b = el('button', 'opt', esc(o.t)); b.setAttribute('aria-pressed', 'false')
        b.onclick = function () { var at = pickd.indexOf(o.id); if (at >= 0) pickd.splice(at, 1); else if (pickd.length < scr.n) pickd.push(o.id); Object.keys(btns2).forEach(function (id) { btns2[id].setAttribute('aria-pressed', pickd.indexOf(id) >= 0 ? 'true' : 'false') }); ck.disabled = pickd.length !== scr.n }
        btns2[o.id] = b; area.appendChild(b)
      })
      var ck = el('button', 'primary', 'Check answer'); ck.disabled = true
      ck.onclick = function () {
        var ok = pickd.length === scr.n && pickd.every(function (id) { return scr.options.filter(function (o) { return o.id === id })[0].ok })
        if (ok) { ck.remove(); box.querySelectorAll('.ring').forEach(function (r) { r.style.display = 'block' }); solved() } else wrong(after, scr)
      }
      area.appendChild(ck); hintBtn(area, scr)
    } else if (k === 'final') {
      var gate = m.gate
      if (S.frag < gate) { area.appendChild(el('div', 'fb', 'You need ' + gate + ' fragments. Return to the hub and replay earlier missions.')); return }
      scr.options.forEach(function (o) {
        var b = el('button', 'opt', '<b style="color:var(--gold)">' + esc(o.t) + '</b><br><span class="small">' + esc(o.d) + '</span>')
        b.onclick = function () {
          S.ending = o; save()
          clear(); app.appendChild(bar()); app.appendChild(el('h1', '', 'The Living Record'))
          app.appendChild(el('div', 'card', '<div class="who">YOU CHOSE: ' + esc(o.t) + '</div><p>\u201C' + esc(o.line) + '\u201D</p>'))
          var nx = el('button', 'primary', 'Continue'); nx.onclick = function () { ui.s++; saveHere(); render() }; app.appendChild(nx)
        }
        area.appendChild(b)
      })
      area.appendChild(el('p', 'small', 'All three are valid. Your choice changes the tone of the ending.'))
    }
  }

  function mapsView(box) {
    var w = el('div', 'maps')
    w.innerHTML = '<div class="mapbox"><img src="maps/colonial.webp" alt="Colonial Record: a map showing a trade port, a colonial outpost, unclaimed territory, savannah and one winding river."><span class="lab">Colonial Record</span></div>' +
      '<div class="mapbox"><img src="maps/indigenous.webp" alt="Indigenous Knowledge: a map showing the village of M\u2019Kali, Banotu Market, a trade route, a river bend, wetlands and farming terraces."><span class="lab">Indigenous Knowledge</span>' +
      '<i class="ring" style="left:26%;top:50%;display:none"></i><i class="ring" style="left:22%;top:23%;display:none"></i><i class="ring" style="left:72%;top:76%;display:none"></i></div>'
    box.appendChild(w)
    box.appendChild(el('p', 'small', 'Both maps stay visible while you decide. They show an invented place for practice, not a real map of Kush.'))
  }

  intro()
})()
