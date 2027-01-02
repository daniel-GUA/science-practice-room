'use strict';
/* class notes, animations, videos, quizzes, times tables, spelling practice, key word cards and mistakes */
const TOP = Object.fromEntries(KS2_TOPICS.map(([id, s, g, n, d], i) => [id, { id, s, g, n, d, i, t: { M: 'M', R: 'P', G: 'C', S: 'C' }[id[0]] }]));
const QUIZ = /^(learn|real|fix|words|tables)-/;
/* quizzes use the same pages as the tests, so they need a name, a subject and a colour */
function splitQuiz(id) {
  const [y, k] = id.split('-'), [t0, set] = (k || '').split('_'), T = TOP[t0], o = { y, k, quiz: 1, min: 0, total: 0, topic: T && T.id };
  if (y === 'words') return { ...o, s: 'Grammar and spelling', t: 'C', i: 'S', n: 'Spelling practice: ' + ((KS2_WORDS[k] || {}).n || 'mixed words'), back: '#spell' };
  if (y === 'tables') return { ...o, s: 'Maths', t: 'M', i: '×', n: 'Times tables', back: '#tables' };
  if (y === 'fix') return { ...o, s: { m: 'Maths', r: 'Reading', g: 'Grammar and spelling' }[k] || 'Maths', t: { m: 'M', r: 'P', g: 'C' }[k] || 'M', i: '!', n: 'My mistakes: ' + ({ m: 'maths', r: 'reading', g: 'grammar and spelling' }[k] || 'mixed'), back: '#mistakes' };
  const q = T || TOP.M1; return { ...o, s: q.s, t: q.t, i: q.id, n: q.n + (y === 'real' ? ': real questions, set ' + (set || 1) : ': quick quiz'), back: '#note/' + q.id };
}
const N_ = {};
async function note_(id) { if (N_[id]) return N_[id]; let r; try { r = await fetch('learn/' + id + '.json?v=' + KS2_V); } catch { throw new Error('offline'); } if (!r.ok) throw new Error('error ' + r.status); return N_[id] = await r.json(); }
const realList = id => (KS2_REAL[id] || '').split(';').filter(Boolean).flatMap(g => { const [p, n] = g.split(':'); return n.split(',').map(x => [p, x]); });
const SET = 10, sets = id => Math.ceil(realList(id).length / SET);
/* puts together a quiz from its id, and from x, the list saved with the attempt */
async function quizPaper(id, x) {
  const p = splitQuiz(id);
  if (p.y === 'learn') { const n = await note_(p.topic); return { id, q: n.q, tx: n.t ? [n.t] : null }; }
  if (p.y === 'tables') return { id, q: x.list.map(([a, b, d], i) => ({ n: String(i + 1), m: 1, h: `${d ? a * b + ' ÷ ' + a : a + ' × ' + b} =`, f: [{ t: 'n', a: [String(d ? b : a * b)] }], ms: String(d ? b : a * b), w: [d ? `${b} × ${a} = ${a * b}, so ${a * b} ÷ ${a} = ${b}.` : `${a} × ${b} = ${a * b}`] })) };
  if (p.y === 'words') return { id, q: x.list.map((w, i) => { const s = wordOf(w); return { n: String(i + 1), m: 1, say: w, sent: s, f: [{ t: 'w', l: 'Spelling', sp: 1, a: [w] }], ms: w }; }) };
  const src = p.y === 'fix' ? x.list : realList(p.topic).slice((((p.k.split('_')[1] || 1) - 1) * SET), (p.k.split('_')[1] || 1) * SET), P = {}, tx = [];
  await Promise.all([...new Set(src.map(s => s[0]))].map(async k => { P[k] = await paper(k); }));
  const q = src.map(([k, n]) => { const o = P[k].q.find(z => z.n === n); if (!o) return null; const c = { ...o, src: title(k) + ', question ' + n }; if (o.tx != null && P[k].tx) { const t = P[k].tx[o.tx]; let j = tx.indexOf(t); if (j < 0) j = tx.push(t) - 1; c.tx = j; } return c; }).filter(Boolean).map((o, i) => ({ ...o, n: String(i + 1) }));
  return { id, q, tx: tx.length ? tx : null };
}
const wordOf = w => { for (const k in KS2_WORDS) { const f = KS2_WORDS[k].w.find(z => z[0] === w && z[1]); if (f) return f[1]; } return ''; };
const quizBest = id => me.attempts.filter(a => a.paper === id).sort((a, b) => b.score / b.total - a.score / a.total)[0];
const startQuiz = (id, x) => { if (x) { store.del('draft-' + id); store.set('quiz-' + id, x); } if (location.hash === '#test/' + id) route(); else location.hash = '#test/' + id; };

/* ---------- the animation player ---------- */
let stopAnim = () => {}, voice = null;
const sayWords = s => s.replace(/−(?=\d)/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' take away ').replace(/=/g, ' equals ').replace(/\+/g, ' add ').replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d) minus (\d)/g, '$1 take away $2').replace(/²/g, ' squared').replace(/(\d)p\b/g, '$1 pence');
function player(box, A) {
  if (voice === null) voice = store.get('voice', true);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, S = [], cur = A.el.map(() => null);
  A.st.forEach(s => { for (const i in s.d) cur[i] = { ...(cur[i] || {}), ...s.d[i] }; S.push(cur.slice()); });
  const order = [...new Set([...(A.un || []), ...A.el.keys()])];
  box.innerHTML = `<div class="stage"><svg viewBox="0 0 640 ${A.h}" aria-hidden="true">${order.map(i => `<g data-i="${i}" style="opacity:0">${A.el[i]}</g>`).join('')}</svg></div><p class="cap" role="status"></p><div class="dotsr" aria-hidden="true">${S.map(() => '<i></i>').join('')}</div>
  <div class="row pc"><button class="pri" data-a="play">${ico('play')}<span>Play</span></button><button data-a="back" aria-label="One step back">Back</button><button data-a="next" aria-label="One step on">Next</button><button data-a="voice" aria-pressed="${voice}">${voice ? 'Voice on' : 'Voice off'}</button></div>`;
  const G = {}; box.querySelectorAll('g[data-i]').forEach(g => G[g.dataset.i] = g); const cap = box.querySelector('.cap'), dots = box.querySelectorAll('.dotsr i'), P = box.querySelector('[data-a=play]');
  let k = -1, on_ = false, tm = null, tok_ = 0; const sy = window.speechSynthesis;
  const draw = (n, jump) => {
    k = n; box.classList.toggle('jump', !!jump || calm);
    for (const i in G) { const v = S[k][i], g = G[i], e = g.firstElementChild; if (!v || !v.o) { g.style.opacity = 0; g.classList.remove('in'); if (v) g.style.transform = `translate(${v.x}px,${v.y}px)`; continue; } const was = g.classList.contains('in'); if (!was) { g.style.transition = 'opacity .45s'; } else g.style.transition = ''; g.style.transform = `translate(${v.x}px,${v.y}px)`; g.style.opacity = v.o; g.classList.add('in'); e.style.fill = v.f || v.c || ''; e.style.stroke = v.k || ''; }
    cap.textContent = A.st[k].s; dots.forEach((d, i) => d.className = i === k ? 'c' : i < k ? 'd' : ''); box.querySelector('[data-a=back]').disabled = k === 0; box.querySelector('[data-a=next]').disabled = k === S.length - 1; label();
  };
  const label = () => { P.querySelector('span').textContent = on_ ? 'Pause' : k === S.length - 1 ? 'Play again' : 'Play'; P.querySelector('svg').style.display = on_ ? 'none' : ''; };
  const wait = ms => { clearTimeout(tm); tm = setTimeout(go, ms); };
  const read = () => { const my = ++tok_, s = A.st[k].s, ms = Math.max(2400, s.split(' ').length * 400); if (!voice || !sy) { if (on_) wait(ms); return; } sy.cancel(); const u = new SpeechSynthesisUtterance(sayWords(s)), vs = sy.getVoices(), v = vs.find(x => x.lang === 'en-GB') || vs.find(x => /^en[-_]GB/.test(x.lang)) || vs.find(x => /^en/.test(x.lang)); u.lang = 'en-GB'; if (v) u.voice = v; u.rate = .9; let done = 0; const nx = () => { if (done || my !== tok_) return; done = 1; if (on_) wait(700); }; u.onend = nx; u.onerror = () => { if (my === tok_ && on_ && !done) { done = 1; wait(ms); } }; sy.speak(u); if (on_) wait(ms * 2.4); };
  const go = () => { if (!box.isConnected) return halt(); if (k >= S.length - 1) { on_ = false; label(); return; } draw(k + 1); read(); };
  const halt = () => { on_ = false; clearTimeout(tm); tok_++; if (sy) sy.cancel(); if (box.isConnected) label(); };
  box.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'voice') { voice = !voice; store.set('voice', voice); document.querySelectorAll('[data-a=voice]').forEach(x => { x.setAttribute('aria-pressed', voice); x.textContent = voice ? 'Voice on' : 'Voice off'; }); tok_++; if (sy) sy.cancel(); if (on_) read(); return; }
    if (a === 'play') { if (on_) return halt(); stopAnim(); stopAnim = halt; on_ = true; if (k === S.length - 1) { draw(0, 1); } label(); read(); return; }
    halt(); stopAnim(); stopAnim = halt; draw(Math.max(0, Math.min(S.length - 1, k + (a === 'next' ? 1 : -1))), a === 'back'); read(); };
  draw(0, 1);
}

/* ---------- learn: every topic ---------- */
const SUBJ = ['Maths', 'Reading', 'Grammar and spelling'], groups = s => [...new Set(KS2_TOPICS.filter(t => t[1] === s).map(t => t[2]))];
const known = () => store.get('known', []);
const noteTile = id => { const T = TOP[id], b = quizBest('learn-' + id), k = known().includes(id); return `<div class="el" style="${tone(T.t)}"><div class="elh"><span class="elc" aria-hidden="true">${id}</span><span class="pill ${b ? cls(pct(b.score, b.total)) : k ? 'g' : ''}">${b ? 'Quiz ' + b.score + '/' + b.total : k ? 'I know this' : 'New'}</span></div><h3>${esc(T.n)}</h3><p class="small mute">${esc(T.d)}</p><div class="ela"><a href="#note/${id}" aria-label="Learn: ${esc(T.n)}">Learn</a><a class="nl" href="#test/learn-${id}" aria-label="Quiz: ${esc(T.n)}">Quiz</a></div></div>`; };
const TOOLS = [['tables', 'clock', 'Times tables', 'Quick questions against the clock.', 'M'], ['spell', 'doc', 'Spelling practice', 'Hear a word, then type it.', 'C'], ['cards', 'card', 'Key words and facts', 'Flip a card and test yourself.', 'P'], ['mistakes', 'redo', 'My mistakes', 'Try again the ones you got wrong.', 'M']];
const tools = () => `<div class="bento">${TOOLS.map(([h, i, a, b, t]) => `<a class="tool" href="#${h}" style="${tone(t)}">${ico(i)}<b>${a}</b><span>${b}</span></a>`).join('')}</div>`;
function learn(s) {
  const f = SUBJ.includes(s && decodeURIComponent(s)) ? decodeURIComponent(s) : store.get('lsub', 'Maths'); store.set('lsub', f);
  const ids = KS2_TOPICS.filter(t => t[1] === f).map(t => t[0]), done = ids.filter(id => known().includes(id) || (quizBest('learn-' + id) || {}).score >= 4).length;
  show(head('book', 'Learn', 'Every topic in the SATs has a note, a moving picture that shows you how, a video and a short quiz.') + tools() + `<div class="tabs" role="group" aria-label="Subject" style="margin-top:28px">${SUBJ.map(x => `<button data-s="${x}" aria-pressed="${x === f}" style="${tone({ Maths: 'M', Reading: 'P' }[x] || 'C')};padding-left:17px">${x}</button>`).join('')}</div>
  <label class="find">Find a topic<input id="fi" type="search" placeholder="For example: fractions" autocomplete="off"></label><p class="mute" id="fn">${done} of ${ids.length} topics learned. A topic counts when you get 4 or more in its quiz.</p>
  <div id="fl">${groups(f).map(g => `<h2 class="sec">${esc(g)}</h2><div class="tiles">${ids.filter(id => TOP[id].g === g).map(noteTile).join('')}</div>`).join('')}</div>`, 'learn');
  on('[data-s]', 'click', e => { history.replaceState(null, '', '#learn/' + encodeURIComponent(e.target.dataset.s)); learn(e.target.dataset.s); });
  const was = $('#fl').innerHTML; $('#fi').oninput = e => { const q = e.target.value.trim().toLowerCase(); if (!q) { $('#fl').innerHTML = was; return; } const L = KS2_TOPICS.filter(t => t.slice(2).join(' ').toLowerCase().includes(q)).map(t => t[0]); $('#fl').innerHTML = L.length ? `<div class="tiles">${L.map(noteTile).join('')}</div>` : '<p>No topic has that word. Try another one.</p>'; };
}

/* ---------- one topic ---------- */
async function note(id) {
  const T = TOP[id], here = () => location.hash === '#note/' + id; let n; if (!T) { location.hash = '#learn'; return; }
  if (!N_[id]) show('<p style="padding:40px 0">Loading the notes…</p>', 'learn');
  try { n = await note_(id); } catch (e) { if (here()) fail(e, () => note(id)); return; } if (!here()) return;
  const nx = KS2_TOPICS[T.i + 1], pv = KS2_TOPICS[T.i - 1], b = quizBest('learn-' + id), k = known().includes(id), ns = sets(id), go = `<a class="btn pri" href="#test/learn-${id}">${b ? 'Do the quiz again' : 'Take the quick quiz'}</a>`;
  const toc = ['The big idea', 'Watch how it works', 'What to remember', 'Worked examples', 'Be careful', 'Key words', ...(n.v.length ? ['Video lesson'] : []), 'Now you try'];
  show(head(id, esc(T.n), esc(T.d[0].toUpperCase() + T.d.slice(1)) + '.', { tone: tone(T.t), crumb: ['#learn/' + encodeURIComponent(T.s), 'All topics'], more: `<div class="row" style="margin-top:16px">${go}<button id="kn" aria-pressed="${k}">${k ? '✓ I know this' : 'Mark as known'}</button></div>` }) + `<div class="study" style="${tone(T.t)}"><div>
  <section class="card big"><h2>The big idea</h2><p>${n.b}</p></section>
  <section class="card"><h2>Watch how it works</h2>${n.a.map((a, i) => `${n.a.length > 1 ? `<h3 style="margin:${i ? 26 : 0}px 0 10px">${esc(a.t)}</h3>` : ''}<div class="player" data-n="${i}"></div>`).join('')}</section>
  <section class="card"><h2>What to remember</h2><ul class="pts">${n.p.map(x => `<li>${x}</li>`).join('')}</ul></section>
  <section class="card"><h2>Worked examples</h2><p class="mute">Try each one on paper first, then open the steps.</p>${n.w.map(([q, s, a], i) => `<div class="we"><p class="qh"><b>${i + 1}.</b> ${q}</p><details><summary>Show me the steps</summary><ol class="steps" style="margin-top:6px">${s.map(x => `<li>${x}</li>`).join('')}</ol><p class="msg good" style="margin:0">Answer: ${a}</p></details></div>`).join('')}</section>
  <section class="card"><h2>Be careful</h2><ul class="bad">${n.x.map(x => `<li>${x}</li>`).join('')}</ul></section>
  <section class="card"><h2>Key words</h2><dl class="kw">${n.k.map(([w, m]) => `<div><dt>${w}</dt><dd>${m}</dd></div>`).join('')}</dl></section>
  ${n.v.length ? `<section class="card"><h2>Video lesson</h2>${n.v.map(([v, t, c, l]) => `<div class="vid"><button data-v="${v}">${ico('play')}<span><b>${esc(t)}</b><small>${esc(c)}, ${l.split(':')[0]} min ${l.split(':')[1]} s</small></span></button><p class="small mute">If it does not play here, <a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener noreferrer">open it on YouTube</a>.</p></div>`).join('')}</section>` : ''}
  <section class="card"><h2>Now you try</h2><p>${b ? `Your best score in the quiz is ${b.score} out of ${b.total}.` : 'Five short questions. You see straight away if you are right.'}</p><div class="row">${go}</div>${ns ? `<h3 style="margin:22px 0 8px">Real SATs questions on this topic</h3><p class="mute">${realList(id).length} questions from past papers.</p><div class="row">${[...Array(ns)].map((_, i) => { const r = quizBest(`real-${id}_${i + 1}`); return `<a class="btn" href="#test/real-${id}_${i + 1}">Set ${i + 1}${r ? ` <span class="pill ${cls(pct(r.score, r.total))}">${r.score}/${r.total}</span>` : ''}</a>`; }).join('')}</div>` : id[0] === 'R' ? '<h3 style="margin:22px 0 8px">Use it on a real paper</h3><div class="row"><a class="btn" href="#tests/Reading">Choose a reading paper</a></div>' : ''}</section>
  <div class="row" style="justify-content:space-between">${pv ? `<a class="btn" href="#note/${pv[0]}">Back: ${esc(pv[3])}</a>` : '<span></span>'}${nx ? `<a class="btn" href="#note/${nx[0]}">Next: ${esc(nx[3])}</a>` : ''}</div></div>
  <aside class="side card" aria-label="On this page"><h2 style="font-size:17px">On this page</h2><ul>${toc.map((x, i) => `<li><button data-j="${i}">${x}</button></li>`).join('')}</ul></aside></div>`, 'learn');
  document.querySelectorAll('.player').forEach(x => player(x, n.a[+x.dataset.n]));
  on('[data-j]', 'click', e => { const h = document.querySelectorAll('.study section.card')[+e.currentTarget.dataset.j]; h.scrollIntoView(); h.tabIndex = -1; h.focus({ preventScroll: true }); });
  on('[data-v]', 'click', e => { const x = e.currentTarget; stopAnim(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${x.dataset.v}?autoplay=1&rel=0`; f.title = x.querySelector('b').textContent; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; x.replaceWith(f); f.focus(); });
  $('#kn').onclick = () => { const L = known(), h = L.includes(id); store.set('known', h ? L.filter(x => x !== id) : [...L, id]); $('#kn').setAttribute('aria-pressed', !h); $('#kn').textContent = h ? 'Mark as known' : '✓ I know this'; };
}

/* ---------- times tables ---------- */
function tables() {
  const pick = store.get('tpick', [3, 4, 6, 7, 8, 9]), miss = store.get('tmiss', {}), weak = Object.entries(miss).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8), last = me.attempts.filter(a => /^tables-/.test(a.paper)).slice(-5).reverse();
  show(head('clock', 'Times tables', 'Choose your tables and how fast to go. Every answer you miss comes back more often next time.', { tone: tone('M'), crumb: ['#learn', 'Learn'] }) + `<div style="${tone('M')}"><section class="card"><h2>Which tables?</h2><div class="tpick" role="group" aria-label="Tables">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `<button data-t="${n}" aria-pressed="${pick.includes(n)}">${n}</button>`).join('')}</div>
  <h2 style="margin:24px 0 10px">How fast?</h2><div class="row">${[['6', '6 seconds each'], ['10', '10 seconds each'], ['0', 'No clock']].map(([v, l]) => `<button class="sp" data-v="${v}" aria-pressed="${store.get('tspeed', '10') === v}">${l}</button>`).join('')}</div>
  <label class="tick"><input type="checkbox" id="dv"${store.get('tdiv', false) ? ' checked' : ''}>Mix in dividing questions</label><button class="pri" id="tg">Start 25 questions</button><div id="te" role="status"></div></section>
  ${weak.length ? `<section class="card"><h2>Facts to practise</h2><div class="pick">${weak.map(([f]) => { const [a, b] = f.split('x'); return `<b>${a} × ${b} = ${a * b}</b>`; }).join('')}</div></section>` : ''}${last.length ? `<section class="card"><h2>Your last goes</h2>${attList(last, '#result/')}</section>` : ''}</div>`, 'learn', { narrow: 1 });
  on('[data-t]', 'click', e => { const n = +e.target.dataset.t, L = store.get('tpick', pick), v = L.includes(n) ? L.filter(x => x !== n) : [...L, n]; store.set('tpick', v); e.target.setAttribute('aria-pressed', v.includes(n)); });
  on('.sp', 'click', e => { store.set('tspeed', e.target.dataset.v); document.querySelectorAll('.sp').forEach(x => x.setAttribute('aria-pressed', x === e.target)); });
  $('#dv').onchange = e => store.set('tdiv', e.target.checked);
  $('#tg').onclick = () => { const L = store.get('tpick', pick); if (!L.length) { $('#te').innerHTML = '<div class="msg" style="margin-top:12px">Choose at least one table.</div>'; return; } play(L, +store.get('tspeed', '10'), store.get('tdiv', false)); };
}
function play(L, sec, div) {
  const miss = store.get('tmiss', {}), pool = []; L.forEach(a => { for (let b = 2; b <= 12; b++) { const w = 1 + Math.min(4, miss[a + 'x' + b] || 0) * 2; for (let i = 0; i < w; i++) pool.push([a, b]); } });
  const list = []; while (list.length < 25) { const [a, b] = pool[Math.floor(Math.random() * pool.length)], p = list[list.length - 1]; if (p && p[0] === a && p[1] === b) continue; list.push([a, b, div && Math.random() < .5 ? 1 : 0]); }
  const A = {}, m = {}, t0 = Date.now(); let i = 0, v = '', lock = false, due = 0, iv;
  show(`<div style="${tone('M')}" class="tt-play"><p class="mute" id="tn"></p><div class="mbar" aria-hidden="true"><i id="tb" style="width:100%"></i></div><p class="tq" id="tq" aria-live="polite"></p><p class="tv" id="tv"></p><div class="pad" role="group" aria-label="Number keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="x" aria-label="Delete">⌫</button><button data-k="0">0</button><button data-k="ok" class="pri">Enter</button></div><p><button class="link" id="tx">Stop</button></p></div>`, 'learn', { test: 1, narrow: 1 });
  const ask = () => { const [a, b, d] = list[i]; v = ''; lock = false; $('#tn').textContent = `Question ${i + 1} of 25`; $('#tq').textContent = d ? `${a * b} ÷ ${a}` : `${a} × ${b}`; $('#tv').textContent = '?'; $('#tv').className = 'tv'; due = sec ? Date.now() + sec * 1000 : 0; };
  const end = async () => { clearInterval(iv); removeEventListener('keydown', key); store.set('tmiss', miss); await saveQuiz('tables-mix', list.length, { a: A, m, list }, Math.round((Date.now() - t0) / 1000)); };
  const give = late => { if (lock || (!v && !late)) return; lock = true; const [a, b, d] = list[i], r = d ? b : a * b, ok = +v === r && v !== '', k = a + 'x' + b, n = String(i + 1); if (v) A[n] = [v]; m[n] = ok ? 1 : 0; miss[k] = Math.max(0, (miss[k] || 0) + (ok ? -1 : 2)); $('#tv').textContent = ok ? v + ' ✓' : r; $('#tv').className = 'tv ' + (ok ? 'ok' : 'no'); if (!ok) $('#tq').textContent = (d ? `${a * b} ÷ ${a}` : `${a} × ${b}`) + ' ='; setTimeout(() => { if (!$('#tq')) return; if (++i < list.length) ask(); else end(); }, ok ? 450 : 1900); };
  const press = k => { if (lock) return; if (k === 'ok') return give(); if (k === 'x') v = v.slice(0, -1); else if (v.length < 3) v += k; $('#tv').textContent = v || '?'; };
  const key = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('x'); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') press('ok'); };
  addEventListener('keydown', key); on('.pad button', 'click', e => press(e.currentTarget.dataset.k)); $('#tx').onclick = () => { clearInterval(iv); removeEventListener('keydown', key); tables(); };
  iv = setInterval(() => { const b = $('#tb'); if (!b) { clearInterval(iv); removeEventListener('keydown', key); return; } if (!sec) { b.style.width = '100%'; return; } const left = Math.max(0, due - Date.now()); if (!lock) { b.style.width = left / sec / 10 + '%'; if (!left) give(1); } }, 100);
  ask();
}
async function saveQuiz(id, total, d, sec) {
  const a = { p_id: uuid(), p_day: today_(), p_paper: id, p_score: Object.values(d.m).reduce((s, x) => s + x, 0), p_total: total, p_seconds: Math.min(86400, sec), p_to_check: 0, p_detail: { a: d.a, m: d.m, c: [], timed: false, pr: true, list: d.list } };
  store.set('queue', [...store.get('queue', []), { code, a }]); mergeQueue(); location.hash = '#result/' + a.p_id; const left = await flush(), s = $('#sv'); if (s) s.textContent = left ? 'Not sent yet. It is safe on this device and will be sent when the internet is back.' : 'Saved. Your teacher can see it.';
}

/* ---------- spelling practice ---------- */
/* how each word went last time: 1 right, 0 wrong */
function wordLog() { const L = {}; me.attempts.forEach(a => { const d = a.detail || {}; if (!/^words-/.test(a.paper) || !d.list) return; d.list.forEach((w, i) => L[w] = d.m[String(i + 1)] ? 1 : 0); }); return L; }
function spell() {
  const log = wordLog(), bad = Object.keys(log).filter(w => !log[w]), row = k => { const S = KS2_WORDS[k], ok = S.w.filter(w => log[w[0]] === 1).length; return `<details class="card wl"><summary><span><b>${esc(S.n)}</b><small>${ok} of ${S.w.length} words right</small></span></summary><div class="row"><button class="pri" data-w="${k}">Test me on 10 words</button>${TOP[k] ? `<a class="btn" href="#note/${k}">Read the rule</a>` : ''}</div><p class="small mute" style="margin:14px 0 8px">Tap a word to hear it. Look, say, cover, write, check.</p><div class="words">${S.w.map(([w]) => `<button data-say="${esc(w)}" class="${log[w] === 1 ? 'g' : log[w] === 0 ? 'r' : ''}">${esc(w)}</button>`).join('')}</div></details>`; };
  show(head('doc', 'Spelling practice', 'Turn your sound on. You hear a word, then you type it. Words you miss come back first.', { tone: tone('C'), crumb: ['#learn', 'Learn'] }) + `<div style="${tone('C')}">${bad.length ? `<section class="card"><h2>Words to try again</h2><div class="words" style="margin-bottom:14px">${bad.slice(0, 30).map(w => `<button data-say="${esc(w)}" class="r">${esc(w)}</button>`).join('')}</div><button class="pri" data-w="bad">Test me on these</button></section>` : ''}<h2 class="sec">Words every school uses</h2>${['Y56', 'Y34'].map(row).join('')}<h2 class="sec">Spelling rules</h2>${Object.keys(KS2_WORDS).filter(k => k[0] === 'S').map(row).join('')}</div>`, 'learn');
  on('[data-say]', 'click', e => { const sy = window.speechSynthesis; if (!sy) return; sy.cancel(); const u = new SpeechSynthesisUtterance(e.target.dataset.say); u.lang = 'en-GB'; const v = sy.getVoices().find(x => /^en[-_]GB/.test(x.lang)); if (v) u.voice = v; u.rate = .8; sy.speak(u); });
  on('[data-w]', 'click', e => { const k = e.target.dataset.w, sh = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), all = k === 'bad' ? bad : KS2_WORDS[k].w.map(w => w[0]), L = [...sh(all.filter(w => log[w] === 0)), ...sh(all.filter(w => log[w] == null)), ...sh(all.filter(w => log[w] === 1))].slice(0, 10); startQuiz('words-' + (k === 'bad' ? 'mix' : k), { list: sh(L) }); });
}

/* ---------- key word cards ---------- */
function cards() {
  const D = { F: 'Number facts', M: 'Maths words', G: 'Grammar words', R: 'Reading words', S: 'Spelling words' }, d = store.get('deck', 'F'), got = store.get('cards', {}), L = KS2_CARDS.filter(c => c[0] === d), left = L.filter(c => !got[c[1]]);
  const top = head('card', 'Key words and facts', 'Say the answer out loud, then flip the card. Cards you do not know stay in the pile.', { tone: tone('P'), crumb: ['#learn', 'Learn'] }) + `<div class="tabs" role="group" aria-label="Pile">${Object.entries(D).map(([k, n]) => `<button data-d="${k}" aria-pressed="${k === d}" style="${tone('P')};padding-left:17px">${n}</button>`).join('')}</div>`;
  const c = left[0], swap = f => { store.set('cards', f); cards(); };
  show(top + `<div style="${tone('P')}"><p class="mute">${L.length - left.length} of ${L.length} known</p>${c ? `<button class="flip" id="fc"><span>${c[1]}</span><small>Tap to see the answer</small></button><div class="row" id="fr" hidden><button class="pri" id="y">I knew it</button><button id="n">Show me again later</button></div>` : '<div class="card"><h2>You know every card in this pile.</h2><button class="pri" id="rs">Start the pile again</button></div>'}</div>`, 'learn', { narrow: 1 });
  on('[data-d]', 'click', e => { store.set('deck', e.target.dataset.d); cards(); });
  if (c) { $('#fc').onclick = () => { $('#fc').innerHTML = `<small>${c[1]}</small><span class="an">${c[2]}</span>`; $('#fr').hidden = false; $('#y').focus({ preventScroll: true }); }; $('#y').onclick = () => swap({ ...got, [c[1]]: 1 }); $('#n').onclick = () => { const i = KS2_CARDS.indexOf(c); KS2_CARDS.push(KS2_CARDS.splice(i, 1)[0]); cards(); }; }
  if ($('#rs')) $('#rs').onclick = () => { const g = { ...got }; L.forEach(x => delete g[x[1]]); swap(g); };
}

/* ---------- mistakes: questions she got wrong and has not put right yet ---------- */
async function wrongs() {
  const last = {}, need = me.attempts.filter(a => !/^(words|tables)-/.test(a.paper)), ids = [...new Set(need.flatMap(a => QUIZ.test(a.paper) ? [] : [a.paper]))];
  await Promise.all(ids.map(k => paper(k).catch(() => null)));
  for (const a of need) {
    const d = a.detail || {}, p = splitAny(a.paper); if (!d.m || p.y === 'learn') continue;
    const src = p.y === 'fix' ? d.list || [] : p.y === 'real' ? realList(p.topic).slice(((p.k.split('_')[1] || 1) - 1) * SET, (p.k.split('_')[1] || 1) * SET) : null;
    const each = (k, n, key) => { const m = d.m[key], ans = d.a && d.a[key]; if (m == null || (d.c || []).includes(key) || (!ans && !d.timed)) return; const P = cache[k], q = P && P.q.find(z => z.n === n); last[k + ':' + n] = { k, n, ok: m >= (q ? q.m : 1) }; };
    if (src) src.forEach(([k, n], i) => each(k, n, String(i + 1))); else Object.keys(d.m).forEach(n => each(a.paper, n, n));
  }
  return Object.values(last).filter(x => !x.ok);
}
const splitAny = id => QUIZ.test(id) ? splitQuiz(id) : split(id);
async function mistakes() {
  show('<p style="padding:40px 0">Looking through your tests…</p>', 'learn'); const W = await wrongs(); if (location.hash !== '#mistakes') return;
  const g = { m: [], r: [], g: [] }; W.forEach(x => { const k = split(x.k).k; g[k[0] === 'm' ? 'm' : k === 'r' ? 'r' : 'g'].push([x.k, x.n]); });
  const N = { m: ['Maths', 'M'], r: ['Reading', 'P'], g: ['Grammar and spelling', 'C'] };
  show(head('redo', 'My mistakes', 'Questions you got wrong come here. Get one right and it leaves the list.', { crumb: ['#learn', 'Learn'] }) + (W.length ? `<div class="bento b3">${Object.keys(g).map(k => `<section class="card" style="${tone(N[k][1])};margin:0"><h2>${N[k][0]}</h2><p class="bign">${g[k].length}</p><p class="mute">${g[k].length === 1 ? 'question' : 'questions'} to put right</p>${g[k].length ? `<button class="pri" data-g="${k}">Practise ${Math.min(10, g[k].length)} now</button>` : '<p class="msg good" style="margin:0">All clear.</p>'}</section>`).join('')}</div>` : `<div class="card"><h2>Nothing to fix yet</h2><p>When you get a question wrong in a test, it will be saved here so you can try it again.</p><a class="btn pri" href="#tests">Do a test</a></div>`), 'learn');
  on('[data-g]', 'click', e => { const k = e.target.dataset.g; startQuiz('fix-' + k, { list: g[k].slice(0, 10) }); });
}
