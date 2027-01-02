'use strict';
const URL_ = 'https://fhhzhrrnaaeesilxxrum.supabase.co', KEY = 'sb_publishable_vOVjHhFkmt3_9pshYV7wFA_Dp_xbFYp';
const EXAM = '2027-05-10', $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('ks2-' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('ks2-' + k, JSON.stringify(v)); } catch {} }, del: k => { try { localStorage.removeItem('ks2-' + k); } catch {} } };
let me = null, code = store.get('code', ''), run = null, tick = null, notice = '', tok = store.get('tok', null);
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const dnum = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5);
const nice = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const pct = (a, b) => b ? Math.round(a / b * 100) : 0, cls = p => p >= 70 ? 'g' : p >= 50 ? 'y' : 'r', today_ = () => new Date(Date.now() + 36e5).toISOString().slice(0, 10);
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

/* ---------- papers ---------- */
const KIND = {
  m1: { s: 'Maths', t: 'M', n: 'Maths 1: arithmetic', i: 'M1', min: 30, total: 40 }, m2: { s: 'Maths', t: 'M', n: 'Maths 2: reasoning', i: 'M2', min: 40, total: 35 }, m3: { s: 'Maths', t: 'M', n: 'Maths 3: reasoning', i: 'M3', min: 40, total: 35 },
  r: { s: 'Reading', t: 'P', n: 'Reading', i: 'R', min: 60, total: 50 }, g: { s: 'Grammar and spelling', t: 'C', n: 'Grammar and punctuation', i: 'G', min: 45, total: 50 }, s: { s: 'Grammar and spelling', t: 'C', n: 'Spelling', i: 'S', min: 15, total: 20 }
};
const GROUP = { Maths: ['m1', 'm2', 'm3'], Reading: ['r'], 'Grammar and spelling': ['g', 's'] };
const split = id => { if (QUIZ.test(id)) return splitQuiz(id); const [y, k] = id.split('-'); return { y, k, ...KIND[k] }; }, title = id => { const p = split(id); return p.quiz ? p.n : p.y + ' ' + p.n; };
const tone = t => `--c:var(--${t});--t:var(--${t}t)`;
const cache = {};
async function paper(id, x) { if (QUIZ.test(id)) return quizPaper(id, x); if (cache[id]) return cache[id]; let r; try { r = await fetch('papers/' + id + '.json?v=' + KS2_V); } catch { throw new Error('offline'); } if (!r.ok) throw new Error('error ' + r.status); const P = await r.json(); if (P.lock) { const ok = await unlock(P); if (!ok) return P; } return cache[id] = P; }
/* the stories are locked. Only a signed-in student or teacher gets the key */
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function unlock(P) {
  try {
    const teach = /^#(mark|teacher)/.test(location.hash), key = await (teach ? tapi('/rest/v1/rpc/ks2_story_key', {}) : api('/rest/v1/rpc/ks2_story_key', { p_code: code })), L = await (await fetch('papers/' + P.id + '.lock.json?v=' + KS2_V)).json();
    const k = await crypto.subtle.importKey('raw', bytes(key), 'AES-GCM', false, ['decrypt']), t = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(L.iv) }, k, bytes(L.d)))); t.forEach((x, i) => P.tx[i] = x); return true;
  } catch { return false; }
}
/* the standard score, 80 to 120, from the marks for the whole subject in one year */
function scaled(att) {
  const last = {}, out = []; att.forEach(a => { if (!isPr(a)) last[a.paper] = a; });
  KS2_YEARS.forEach(y => Object.entries(GROUP).forEach(([g, ks]) => { const L = ks.map(k => last[y + '-' + k]); if (L.some(x => !x)) return; const raw = L.reduce((s, x) => s + x.score, 0), t = (KS2_SCALE[y] || {})[g]; if (t) out.push({ y, g, raw, total: L.reduce((s, x) => s + x.total, 0), wait: L.reduce((s, x) => s + x.to_check, 0), sc: t[raw] || null, t: KIND[ks[0]].t }); }));
  return out;
}

/* ---------- server ---------- */
async function api(path, body, token, method, extra) {
  let r;
  try { r = await fetch(URL_ + path, { method: method || (body ? 'POST' : 'GET'), headers: { apikey: KEY, ...(token ? { Authorization: 'Bearer ' + token } : {}), 'Content-Type': 'application/json', ...extra }, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw new Error('offline'); }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch {}
  if (!r.ok) { const e = new Error((j && (j.message || j.msg || j.error_description)) || 'error ' + r.status); e.status = r.status; throw e; }
  return j;
}
const why = e => ({ offline: 'No internet connection. Check it and try again.', bad_code: 'That code is not right. Check it with your teacher.' }[e.message] || 'Something went wrong. Please try again.');
/* finished tests are kept on this device first, then sent, so a bad network never loses them */
async function flush() {
  const q = store.get('queue', []), keep = [];
  for (const x of q) { if (x.code !== code) { keep.push(x); continue; } try { await api('/rest/v1/rpc/ks2_add_attempt', { p_code: x.code, ...x.a }); } catch { keep.push(x); } }
  const now = store.get('queue', []).filter(x => !q.some(z => z.a.p_id === x.a.p_id)); store.set('queue', [...keep, ...now]);
  return keep.filter(x => x.code === code).length;
}
function mergeQueue() { store.get('queue', []).filter(x => x.code === code).forEach(({ a }) => { if (!me.attempts.some(z => z.id === a.p_id)) me.attempts.push({ id: a.p_id, day: a.p_day, paper: a.p_paper, score: a.p_score, total: a.p_total, seconds: a.p_seconds, to_check: a.p_to_check, detail: a.p_detail, note: '' }); }); }
async function load() { await flush(); me = await api('/rest/v1/rpc/ks2_me', { p_code: code }); store.set('me', me); mergeQueue(); }

/* ---------- layout ---------- */
const ICON = { doc: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5', clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 3', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', user: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4 21c1-5 4-6 8-6s7 1 8 6', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', play: 'M7 4l13 8l-13 8z', book: 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1c3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', card: 'M4 7h12v13H4zM8 7V4h12v13h-4', redo: 'M5 12a7 7 0 1 0 2-5M5 4v4h4' };
const ico = n => `<svg viewBox="0 0 24 24" width="22" height="22" fill="${n === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const ring = (f, t, c = 'var(--G)') => `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--card)" stroke-width="13"/>${f > 0 ? `<circle cx="60" cy="60" r="50" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${(Math.min(1, f) * 314.2).toFixed(1)} 400" transform="rotate(-90 60 60)"/>` : ''}<text x="60" y="69" text-anchor="middle">${t}</text></svg>`;
const band = (l, r) => `<div class="band"><div class="wrap in"><div>${l}</div>${r}</div><svg class="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C240 10 480 10 720 40S1200 80 1440 30V80H0Z"/></svg></div>`;
const head = (i, h, p, o = {}) => `<div class="head" style="${o.tone || ''}"><div class="hi" aria-hidden="true">${ICON[i] ? ico(i) : i}</div><div>${o.crumb ? `<a class="crumb" href="${o.crumb[0]}">${o.crumb[1]}</a>` : ''}<h1>${h}</h1>${p ? `<p>${p}</p>` : ''}${o.more || ''}</div></div>`;
const PAGES = [['home', 'Home'], ['learn', 'Learn'], ['tests', 'Full tests'], ...(window.KS2_PLAN ? [['plan', 'Class plan']] : []), ['scores', 'My scores']];
function bar(on) {
  $('#bar').innerHTML = `<div class="wrap"><a class="brand" href="#${on === 'teacher' ? 'teacher' : 'home'}"><span class="dots" aria-hidden="true"><i style="background:var(--M)"></i><i style="background:var(--P)"></i><i style="background:var(--C)"></i></span>Practice room<span class="tag">${on === 'teacher' ? 'Teacher' : 'KS2 SATs'}</span></a>` + (me && on !== 'teacher' ? '<nav aria-label="Main">' + PAGES.map(p => `<a href="#${p[0]}"${p[0] === on ? ' aria-current="page"' : ''}>${p[1]}</a>`).join('') + '</nav>' : '') + '</div>';
}
const show = (h, on, o = {}) => { document.body.classList.toggle('test', !!o.test); bar(on); app.innerHTML = (o.band || '') + (o.top || '') + `<div class="wrap${o.narrow ? ' narrow' : ''}">` + (notice ? `<div class="msg" role="status">${esc(notice)}</div>` : '') + h + '</div>'; notice = ''; };
const on = (sel, ev, f) => document.querySelectorAll(sel).forEach(x => x.addEventListener(ev, f));
const fail = (e, again) => { show(`<div class="msg bad" style="margin-top:24px">${esc(why(e))}</div><button id="ry">Try again</button>`, ''); $('#ry').onclick = again; };

/* ---------- pages ---------- */
function login(err) {
  show('', '', { band: band('<p class="k">Maths, reading, grammar and spelling</p><h1>Practise with the real tests.</h1><p class="lead">Full KS2 SATs papers from past years, with a timer, marking and a score your teacher can see.</p>',
    `<div class="panel"><h2 style="font-size:24px;margin-bottom:8px">Sign in</h2><p class="mute">Type the 12-character code your teacher gave you. You only do this once on each computer or tablet.</p>${err ? `<div class="msg bad" role="alert">${esc(err)}</div>` : ''}<form id="lf"><label>Your code<input id="lc" class="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" required></label><button class="btn">Sign in</button></form></div>`) });
  $('#lf').onsubmit = async e => { e.preventDefault(); const b = $('#lf button'); b.disabled = true; code = $('#lc').value.trim(); try { await load(); store.set('code', code); location.hash = '#home'; route(); } catch (x) { code = ''; login(why(x)); } };
}
const isPr = a => !!(a.pr || (a.detail && a.detail.pr));
const best = id => me.attempts.filter(a => a.paper === id && !isPr(a)).sort((a, b) => b.score - a.score)[0];
const rowOf = id => { const p = split(id), b = best(id), d = store.get('draft-' + id, null); return `<li style="${tone(p.t)}"><span class="elc" aria-hidden="true">${p.i}</span><span class="nm"><b>${p.n}</b><span class="small mute">${p.min} minutes, ${p.total} marks</span></span>${b ? `<a class="pill ${cls(pct(b.score, b.total))}" href="#result/${b.id}">${b.score}/${b.total}${b.to_check ? ', being marked' : ''}</a>` : ''}<a class="btn${b || d ? '' : ' pri'}" href="#test/${id}" aria-label="${d ? 'Carry on' : b ? 'Try again' : 'Start'}: ${title(id)}">${d ? 'Carry on' : b ? 'Try again' : 'Start'}</a></li>`; };
const noteLinks = L => `<div class="nts">${L.map(id => `<a href="#note/${id}" style="${tone(TOP[id].t)}"><b>${id}</b>${esc(TOP[id].n)}</a>`).join('')}</div>`;
const nextUp = () => KS2_PAPERS.find(id => store.get('draft-' + id, null)) || KS2_PAPERS.find(id => !best(id)) || KS2_PAPERS[0];
function home() {
  const left = Math.max(0, dnum(EXAM) - dnum(me.today)), done = new Set(me.attempts.filter(a => !isPr(a)).map(a => a.paper)).size, n = nextUp(), marks = me.attempts.reduce((s, a) => s + a.score, 0), last = me.attempts.slice(-4).reverse(), wk = (window.KS2_PLAN || []).find(w => w.d >= me.today);
  show(`<h2 class="sec">Learn and practise<a class="btn" style="margin-left:auto" href="#learn">All topics</a></h2>${wk && wk.n.length ? `<div class="card"><h3>Get ready for class on ${nice(wk.d)}: ${esc(wk.t)}</h3><p class="mute" style="margin:4px 0 12px">Read these notes and watch the moving pictures first.</p>${noteLinks(wk.n)}</div>` : ''}${tools()}<h2 class="sec">Do this test next</h2><div class="card"><ul class="pl">${rowOf(n)}</ul></div>${last.length ? `<h2 class="sec">Your last tests<a class="btn" style="margin-left:auto" href="#scores">All my scores</a></h2><div class="card">${attList(last, '#result/')}</div>` : ''}
  <h2 class="sec">SATs week, May 2027</h2><div class="card"><div class="scroll"><table><thead><tr><th scope="col">Day</th><th scope="col">Tests</th></tr></thead><tbody><tr><td>Monday 10 May</td><td>Grammar and punctuation, then spelling</td></tr><tr><td>Tuesday 11 May</td><td>Reading</td></tr><tr><td>Wednesday 12 May</td><td>Maths 1 (arithmetic) and Maths 2 (reasoning)</td></tr><tr><td>Thursday 13 May</td><td>Maths 3 (reasoning)</td></tr></tbody></table></div></div>`, 'home',
    { band: band(`<p class="k">${nice(me.today)}</p><h1>Hello, ${esc(me.name.split(' ')[0])}.</h1><p class="lead">Pick a test, find a quiet place, and do your best. You can see your marks as soon as you finish.</p><div class="row" style="margin-top:26px"><a class="btn" href="#test/${n}">${store.get('draft-' + n, null) ? 'Carry on' : 'Start'}: ${title(n)}</a><a class="btn alt" href="#tests">See all tests</a></div>`,
      `<section class="panel" aria-label="So far"><div class="ringrow">${ring(done / KS2_PAPERS.length, done + '/' + KS2_PAPERS.length)}<div><h2>Tests done</h2><p class="mute" style="margin:6px 0 0">${done ? 'Keep going, one at a time.' : 'Your first one is waiting.'}</p></div></div><div class="trio" style="grid-template-columns:1fr 1fr"><div><b>${left}</b>days to SATs week</div><div><b>${marks}</b>marks scored</div></div></section>`) });
}
function tests(g) {
  const f = g && GROUP[decodeURIComponent(g)] ? decodeURIComponent(g) : 'All';
  show(head('doc', 'Full tests', 'Every question from the real papers, typed out so you can answer on screen. Do a full test with the clock, or practise one question at a time.') + `<div class="tabs" role="group" aria-label="Subject">${['All', ...Object.keys(GROUP)].map(x => `<button data-g="${x}" aria-pressed="${x === f}" style="${x === 'All' ? '' : tone(KIND[GROUP[x][0]].t)};padding-left:17px">${x}</button>`).join('')}</div>` +
    KS2_YEARS.map(y => { const L = KS2_PAPERS.filter(id => split(id).y === y && (f === 'All' || split(id).s === f)); return L.length ? `<section class="card yr"><h2>${y}<span class="pill">${L.filter(best).length} of ${L.length} done</span></h2><ul class="pl">${L.map(rowOf).join('')}</ul></section>` : ''; }).join(''), 'tests');
  on('[data-g]', 'click', e => { history.replaceState(null, '', '#tests/' + encodeURIComponent(e.target.dataset.g)); tests(e.target.dataset.g); });
}
const attList = (L, h) => '<ul class="list">' + L.map(a => { const p = split(a.paper); return `<li style="${tone(p.t)}"><span class="row" style="flex-wrap:nowrap"><span class="elc" aria-hidden="true">${p.i}</span><span><a href="${h}${a.id}"><b>${title(a.paper)}</b></a><br><span class="small mute">${isPr(a) ? 'Practice, ' : ''}${nice(a.day)}, ${Math.max(1, Math.round(a.seconds / 60))} min${a.to_check ? `, ${plural(a.to_check, 'answer')} to check` : ''}</span></span></span><span class="pill ${cls(pct(a.score, a.total))}">${a.score}/${a.total}</span></li>`; }).join('') + '</ul>';
/* used by the student's scores page and the teacher's page */
function report(att, h) {
  const sc = scaled(att), by = {}; att.forEach(a => { const s = split(a.paper).s; by[s] = by[s] || { r: 0, n: 0, t: split(a.paper).t }; by[s].r += a.score; by[s].n += a.total; });
  if (!att.length) return '<div class="card"><p style="margin:0">No finished tests yet.</p></div>';
  return `<section class="card"><h2>By subject</h2><div class="bars">${Object.entries(by).map(([s, x]) => `<div class="l" style="${tone(x.t)}"><b>${s}</b><div class="mbar" aria-hidden="true"><i style="width:${pct(x.r, x.n)}%"></i></div><span class="pill ${cls(pct(x.r, x.n))}">${pct(x.r, x.n)}%</span></div>`).join('')}</div></section>
  ${sc.length ? `<section class="card"><h2>SATs scores</h2><p class="small mute">When every paper for a subject in one year is done, the marks turn into a SATs score from 80 to 120. 100 is the expected standard and 110 is a high score.</p><ul class="list">${sc.map(x => `<li><span><b>${x.y} ${x.g}</b><br><span class="small mute">${x.raw} out of ${x.total} marks${x.wait ? `, ${plural(x.wait, 'answer')} still to check` : ''}</span></span><span class="pill ${x.sc >= 100 ? 'g' : 'y'}">${x.sc || 'Below 80'}</span></li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>Every test</h2>${attList(att.slice().reverse(), h)}</section>`;
}
const scores = () => show(head('chart', 'My scores', 'Tap a test to see every question and the right answers.') + report(me.attempts, '#result/'), 'scores');

/* ---------- taking a test ---------- */
const saveDraft = () => run && store.set('draft-' + run.id, { x: run.x, a: run.a, flag: run.flag, i: run.i, used: used(), timed: run.timed, pr: run.pr, f: run.f });
const used = () => run.used + (run.t0 ? Math.floor((Date.now() - run.t0) / 1000) : 0);
const answered = (q, v) => (v || []).some((x, j) => q.f[j] && !KS2.empty(q.f[j], x));
async function start(id) {
  if (run && run.id === id) return question();
  const p = split(id), d = store.get('draft-' + id, null), x = (d && d.x) || store.get('quiz-' + id, null); let P;
  show('<p style="padding:40px 0">Loading the test…</p>', 'tests');
  if (/^(fix|words|tables)-/.test(id) && !x) { location.hash = p.back; return; }
  try { P = await paper(id, x); } catch (e) { return fail(e, () => start(id)); }
  if (location.hash !== '#test/' + id) return;
  const begin = (o, D) => { run = { id, P, x, a: D ? D.a : {}, flag: D ? D.flag : {}, i: D ? D.i : 0, used: D ? D.used : 0, timed: o.timed, pr: o.pr, f: (D && D.f) || {}, open: {}, t0: Date.now() }; saveDraft(); question(); };
  if (p.quiz) return begin({ timed: false, pr: 1 }, d);
  const tips = { Maths: ['Have paper and a pencil ready for working out. No calculator.', 'For questions worth 2 or 3 marks, type your working too. It can win you a mark even if the answer is wrong.'], Reading: [P.tx && P.tx.every(Boolean) ? 'Read each story first. It stays on the screen with its questions, and you can scroll it.' : 'The stories did not load. Check the internet, or use the official booklet below.', 'The marks next to each question tell you how much to write.', 'Your teacher marks the answers you write in your own words.'], 'Grammar and spelling': p.k === 's' ? ['Turn your sound on. You will hear each word, then a sentence, then the word again.', 'You can play each one as many times as you need.', 'If there is no sound, ask a grown-up to read the words. Your teacher has the list.'] : ['Read each question carefully. Some ask for more than one answer.', 'Capital letters and punctuation count.'] }[p.s];
  show(head(p.i, title(id), `${p.min} minutes, ${p.total} marks, ${P.q.length} questions.`, { tone: tone(p.t), crumb: ['#tests', 'All tests'] }) + `<div class="card"><h2>Before you start</h2><ul class="pts">${tips.map(x => `<li>${x}</li>`).join('')}<li>You can skip a question and come back to it.</li></ul>${P.book && !(P.tx && P.tx.every(Boolean)) ? `<p style="margin:16px 0 0"><a class="btn" href="${esc(P.book)}" target="ks2booklet" rel="noopener">Open the official reading booklet</a></p>` : ''}</div>
  ${d ? `<div class="card"><h2>You have already started this ${d.pr ? 'practice' : 'test'}</h2><p>${P.q.filter(q => answered(q, d.a[q.n])).length} of ${P.q.length} questions answered, ${Math.round(d.used / 60)} minutes used.</p><div class="row"><button class="pri" id="go">Carry on</button><button id="re">Start again from the beginning</button></div></div>` : `<div class="modes"><button class="mode" id="go"><b>Full test</b><span>${p.min} minutes on the clock, like the real thing. You see your marks at the end.</span></button><button class="mode" id="pt"><b>Practice</b><span>No clock. Each question is marked straight away${p.s === 'Maths' ? ', and you see the working step by step' : ', and you see why'}.</span></button></div><p><button class="link" id="nt">Do the full test without the timer</button></p>`}`, 'tests', { narrow: 1 });
  $('#go').onclick = () => begin(d || { timed: true }, d); if ($('#nt')) { $('#nt').onclick = () => begin({ timed: false }); $('#pt').onclick = () => begin({ timed: false, pr: 1 }); } if ($('#re')) $('#re').onclick = () => { store.del('draft-' + id); start(id); };
}
const L8 = 'ABCDEFGHIJ', plain = h => esc(String(h).replace(/<svg[^>]*aria-label="([^"]*)"[\s\S]*?<\/svg>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
/* ro: 0 while answering, 1 when showing a finished answer. Then right and wrong answers get a colour */
const good = (q, f, v, ro) => !ro || KS2.hand(f) || KS2.empty(f, v) || q.v || f.spare ? '' : KS2.right(f, v) ? ' ok' : f.hand ? '' : ' no';
function inline(q, f, v, i, ro) {
  if (f.t === 'lm') { const c = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','), u = f.y % 10, x = v || [], row = (k, l, s) => `<tr${s ? ` class="${s}"` : ''}><th scope="row">${l}</th><td><input class="in lm" data-f="${i}" data-l="${k}" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="${l || 'Total'}" value="${esc(x[k] || '')}"${ro ? ' readonly' : ''}></td></tr>`; return `<table class="lmt"><tbody><tr><td></td><td class="big">${f.x}</td></tr><tr class="ln"><td>×</td><td class="big">${f.y}</td></tr>${row(0, c(f.x) + ' × ' + u)}${row(1, c(f.x) + ' × ' + (f.y - u))}${row(2, 'Add the two rows', 'ln')}</tbody></table>`; }
  const big = f.w || f.t === 's', lab = esc(f.l || (q.f.length > 1 ? 'Answer ' + (i + 1) : 'Your answer'));
  return `<input class="in il${big ? ' lg' : ''}${good(q, f, v, ro)}" data-f="${i}" aria-label="${lab}" maxlength="300" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(v || '')}"${ro ? ' readonly' : ''}>`;
}
const MARKS = [',', '.', ';', ':', '?', '!', '(', ')', ' – ', '-', '“', '”', '’'];
function field(q, f, v, i, ro) {
  const dis = ro ? ' disabled' : '', g = good(q, f, v, ro), A = ro && !KS2.hand(f) ? k => (v || []).includes(k) ? f.a.includes(k) ? ' ok' : ' no' : '' : () => '';
  if (f.t === 'c') return `<div class="opts${f.o.every(o => plain(o).length < 16) ? ' sq' : ''}" role="group" aria-label="Choices">${f.o.map((o, k) => `<button class="opt${A(k)}" data-f="${i}" data-k="${k}" aria-pressed="${(v || []).includes(k)}"${dis}><b>${L8[k]}</b><span>${o}</span></button>`).join('')}</div>${!ro && f.a.length > 1 ? '<p class="small mute" style="margin:0">You may need to tick more than one.</p>' : ''}`;
  if (f.t === 't') return `${f.c.length > 4 && !ro ? '<p class="small mute hint" style="margin:0">Slide the table sideways to see every choice.</p>' : ''}<div class="scroll"><table class="tt${f.c.length > 3 ? ' many' : ''}"><thead><tr><th scope="col"></th>${f.c.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${f.r.map((r, k) => { const pre = (f.pre || []).includes(k), x = pre ? f.a[k] : (v || [])[k]; return `<tr><td>${r}</td>${f.c.map((c, j) => `<td><button data-f="${i}" data-r="${k}" data-j="${j}" aria-pressed="${x === j}" class="${ro && !pre && x === j ? j === f.a[k] ? 'ok' : 'no' : ''}" aria-label="${plain(r)}: ${plain(c)}"${ro || pre ? ' disabled' : ''}>${x === j ? '✓' : ''}</button></td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
  if (f.t === 'k') return `<p class="taps">${f.s.map((w, k) => f.on && !f.on.includes(k) || !/\w/.test(w) ? `<span>${esc(w)}</span>` : `<button class="tap${A(k)}" data-f="${i}" data-k="${k}" aria-pressed="${(v || []).includes(k)}"${dis}>${esc(w)}</button>`).join(' ')}</p>${ro ? '' : `<p class="small mute" style="margin:0">Tap the word or words. Tap again to undo.</p>`}`;
  if (f.t === 'z') return `<div class="shade"><p class="fl" style="margin:0 0 6px">${esc(f.l)}</p><svg viewBox="-3 -3 ${f.w + 6} ${f.h + 6}" style="width:${f.w + 6}px" role="group" aria-label="${esc(f.l)}">${f.sh.map((P, k) => `<polygon class="tap z" data-f="${i}" data-k="${k}" aria-pressed="${(v || []).includes(k)}" points="${P.join(' ')}"${ro ? '' : ` role="button" tabindex="0" aria-label="Section ${k + 1}"`}/>`).join('')}</svg></div>`;
  if (f.t === 'i') return `<div><label>Put the punctuation into this sentence<textarea class="in wide${g}" data-f="${i}" id="ta${i}" maxlength="600" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" style="min-height:110px"${ro ? ' readonly' : ''}>${esc(v || f.s)}</textarea></label>${ro ? '' : `<div class="keys" role="group" aria-label="Punctuation marks">${MARKS.map(m => `<button data-ins="${m}" data-f="${i}" aria-label="Insert ${({ ',': 'comma', '.': 'full stop', ';': 'semi-colon', ':': 'colon', '?': 'question mark', '!': 'exclamation mark', '(': 'opening bracket', ')': 'closing bracket', ' – ': 'dash', '-': 'hyphen', '“': 'opening inverted commas', '”': 'closing inverted commas', '’': 'apostrophe' })[m]}">${m.trim()}</button>`).join('')}</div><p class="small mute" style="margin:8px 0 0">Tap the place in the sentence, then tap a mark or type it. <button class="link" data-rst="${i}" style="padding:0;min-height:0">Put it back how it was</button></p>`}</div>`;
  if (f.t === 'g' && !f.pts) return `<div class="gridbox" data-g="${i}">${gridSvg(f, v || [], ro && !KS2.mark(q, [v]).m)}</div>${ro ? '' : `<div class="row"><button data-clr="${i}">Clear</button><span class="small mute">Tap a point to add it. Tap it again to take it away.</span></div>`}`;
  if (f.t === 'g' || f.t === 'p') return ro ? '' : `<div class="row"><button data-clr="${i}">Clear</button><span class="small mute">Tap on the picture.</span></div>`;
  if (f.t === 'd') return '';
  if (f.t === 's') return `<label>${esc(f.l || 'Your answer')}${f.opt && !ro ? ' <span class="mute" style="font-weight:400">(can win a mark)</span>' : ''}<textarea class="in wide" data-f="${i}" maxlength="1500" style="min-height:${f.h || 92}px"${ro ? ' readonly' : ''}>${esc(v || '')}</textarea></label>`;
  return `<label>${esc(f.l || 'Your answer')}${inline(q, f, v, i, ro)}</label>`;
}
/* points on a grid, joined up in order round the middle */
const hull = P => { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; return P.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)); };
function gridSvg(f, v, fix) {
  const C = 30, x0 = f.x0 || 0, y0 = f.y0 || 0, m = f.axes ? 30 : 8, W = f.w * C + m * 2, H = f.h * C + m * 2, X = x => m + (x - x0) * C, Y = y => H - m - (y - y0) * C, poly = (P, c) => `<polygon class="${c}" points="${P.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`; let b = '';
  for (let i = 0; i <= f.w; i++) { b += `<path class="gl" d="M${X(x0 + i)} ${Y(y0)}V${Y(y0 + f.h)}"/>`; if (f.axes) b += `<text x="${X(x0 + i)}" y="${Y(0) + 17}">${x0 + i < 0 ? '−' + -(x0 + i) : x0 + i}</text>`; }
  for (let i = 0; i <= f.h; i++) { b += `<path class="gl" d="M${X(x0)} ${Y(y0 + i)}H${X(x0 + f.w)}"/>`; if (f.axes && y0 + i) b += `<text x="${X(0) - 12}" y="${Y(y0 + i) + 5}">${y0 + i}</text>`; }
  if (f.axes) b += `<path class="ax" d="M${X(x0)} ${Y(0)}H${X(x0 + f.w)}M${X(0)} ${Y(y0)}V${Y(y0 + f.h)}"/>`;
  if (f.mirror) b += `<path class="ax" stroke-dasharray="7 5" d="M${X(f.mirror)} ${Y(y0)}V${Y(y0 + f.h)}"/>`;
  const two = (P, c) => f.split ? [P.slice(0, f.split), P.slice(f.split)].map(x => x.length > 1 ? poly(x, c) : '').join('') : poly(f.keep ? P : hull(P), c);
  if (f.shape) b += f.split ? two(f.shape, 'sh') : poly(f.shape, 'sh'); const cr = p => `<path class="cr" d="M${X(p[0]) - 6} ${Y(p[1]) - 6}l12 12m0-12l-12 12"/>`;
  (f.marks || []).forEach(p => b += cr(p) + `<text x="${X(p[0]) - 14}" y="${Y(p[1]) - 6}"><tspan font-weight="700">${p[2]}</tspan></text>`); if ((f.marks || []).length === 2) b += `<path class="ax" d="M${X(f.marks[0][0])} ${Y(f.marks[0][1])}L${X(f.marks[1][0])} ${Y(f.marks[1][1])}"/>`;
  if (fix) b += f.a[0].length > 2 ? two(f.a[0], 'fx') : f.a.map(a => `<circle class="fx" cx="${X(a[0][0])}" cy="${Y(a[0][1])}" r="8"/>`).join('');
  if (v.length > 2) b += two(v, 'me'); b += v.map(p => f.cross ? cr(p).replace('"cr"', '"cr mine"') : `<circle class="pt" cx="${X(p[0])}" cy="${Y(p[1])}" r="6.5"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="max-width:${Math.min(W, 560)}px" role="img" aria-label="Square grid. Tap the points.">${b}</svg>`;
}
/* marks made on top of a picture. Places are measured from 0 to 1000 each way */
function overlay(q, f, v, fix) {
  if (!v) v = []; const W = q.iw, H = q.ih, x = n => n / 1000 * W, y = n => n / 1000 * H, r = Math.max(W, H) * .012; let b = '';
  if (f.pts) { const P = a => a.map(i => f.pts[i]).map(p => [x(p[0]), y(p[1])]), pg = (a, c) => `<polygon class="${c}" points="${hull(P(a)).map(String).join(' ')}"/>`; b = f.pts.map(p => `<circle class="dot" cx="${x(p[0])}" cy="${y(p[1])}" r="${r * .7}"/>`).join(''); if (fix) { const o = f.a[0].map(i => f.pts[i]); b += `<polygon class="fx" points="${o.map(p => x(p[0]) + ',' + y(p[1])).join(' ')}"/>`; } if (v.length > 2) b += `<polygon class="me" points="${(f.keep ? P(v) : arrowOrder(P(v))).map(String).join(' ')}"/>`; b += P(v).map(p => `<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="${r * 1.2}"/>`).join(''); }
  else { const draw = (p, c) => f.tri ? `<path class="${c} nf" d="M${f.tri.map(t => x(t[0]) + ' ' + y(t[1])).join(`L${x(p[0])} ${y(p[1])}L`)}"/>` : f.bar ? `<rect class="${c}" x="${x(f.bar[0])}" y="${y(p[1])}" width="${x(f.bar[2] - f.bar[0])}" height="${Math.max(0, y(f.bar[1] - p[1]))}"/>` : f.ring ? `<circle class="${c} nf" cx="${x(p[0])}" cy="${y(p[1])}" r="${r * 7 * f.ring}"/>` : `<path class="${c} nf" d="M${x(p[0])} ${H}V${H * .62}m${-r * 1.4} ${r * 1.6}l${r * 1.4} ${-r * 1.6}l${r * 1.4} ${r * 1.6}"/>`, o = f.ok[0]; if (fix) b += draw([(o[0] + o[2]) / 2, (o[1] + o[3]) / 2], 'fx'); if (v.length) b += draw(v, 'me'); }
  return `<svg class="ov" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${b}</svg>`;
}
/* the arrow shape is not a simple outline, so join its four corners top, point, bottom, notch */
const arrowOrder = P => { if (P.length !== 4) return hull(P); const s = P.slice().sort((a, b) => a[1] - b[1]), m = [s[1], s[2]].sort((a, b) => a[0] - b[0]); return [s[0], m[0], s[3], m[1]]; };
function pics(q, v, ro) {
  if (!q.img) return ''; const k = q.f.findIndex(f => f.t === 'p' || f.pts || f.t === 'd'), f = q.f[k], im = `<img src="img/${q.img}?v=${KS2_V}" width="${q.iw}" height="${q.ih}" alt="${esc(q.alt)}" style="max-width:${Math.min(620, Math.max(300, Math.round(q.iw / 1.25)))}px">`;
  return `<div class="qi">${!f ? im : `<div class="draw" style="max-width:${Math.min(620, Math.max(300, Math.round(q.iw / 1.25)))}px">${im}${f.t === 'd' ? `<canvas id="cv-${esc(q.n)}"></canvas>` : `<div class="ovw"${ro ? '' : ` data-p="${k}"`}>${overlay(q, f, (v || [])[k], ro && !KS2.right(f, (v || [])[k]))}</div>`}</div>`}</div>`;
}
/* the question and its boxes. Boxes that belong inside the question go there, the rest go below */
function body(q, v, ro) {
  const used = new Set(), h = (q.h || '').replace(/<span data-in="(\d)"><\/span>/g, (_, k) => { used.add(+k); return inline(q, q.f[k], (v || [])[k], +k, ro); });
  const low = q.f.map((f, k) => used.has(k) || (ro && KS2.hand(f) && KS2.empty(f, (v || [])[k])) ? '' : f.t === 'lm' ? inline(q, f, (v || [])[k], k, ro) : field(q, f, (v || [])[k], k, ro)).join('');
  return `<div class="qh">${h}</div>${pics(q, v, ro)}${q.f.some(f => f.t === 'd') && !ro ? '<div class="row" style="margin-bottom:16px"><span class="mute">Draw on the picture with your finger or mouse. Write the letters too.</span><button id="un">Undo</button><button id="cl">Clear</button></div>' : ''}<div class="fl">${low}</div>`;
}
const blanked = q => esc(q.sent || '').replace(new RegExp('\\b' + q.say + '\\b', 'i'), '________');
const steps = q => q.w && q.w.length ? q.w.length > 1 ? `<ol class="steps">${q.w.map(x => `<li>${x}</li>`).join('')}</ol>` : `<div class="scheme">${q.w[0]}</div>` : '';
const answer = q => q.say ? `<p style="margin:0 0 6px"><b>Right spelling</b></p><div class="scheme" style="font-size:20px">${esc(q.say)}</div>` : `<p style="margin:0 0 6px"><b>Right answer</b></p><div class="scheme">${q.ms}</div>`;
/* drawings are lists of strokes, each a flat list of x, y from 0 to 1000 */
function paint(cv, S) { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'); c.lineWidth = 2.6 * d; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1450c8'; S.forEach(s => { c.beginPath(); for (let i = 0; i < s.length; i += 2) c[i ? 'lineTo' : 'moveTo'](s[i] / 1000 * cv.width, s[i + 1] / 1000 * cv.height); if (s.length === 2) c.lineTo(s[0] / 1000 * cv.width + .1, s[1] / 1000 * cv.height); c.stroke(); }); }
function sketch(q, v, save) {
  const cv = document.getElementById('cv-' + q.n); if (!cv) return; const S = (v || []).map(s => s.slice()), im = cv.parentNode.querySelector('img'), re = () => paint(cv, S); im.complete ? re() : im.onload = re;
  if (!save) return;
  let cur = null; const at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); S.push(cur = at(e)); re(); };
  cv.onpointermove = e => { if (!cur || S.flat().length > 6000) return; const [x, y] = at(e), n = cur.length; if (Math.hypot(x - cur[n - 2], y - cur[n - 1]) > 5) { cur.push(x, y); re(); } };
  cv.onpointerup = cv.onpointercancel = () => { if (cur) { cur = null; save(S.map(s => s.slice())); } };
  return { undo: () => { S.pop(); re(); save(S.map(s => s.slice())); }, clear: () => { S.length = 0; re(); save([]); } };
}
let voiceOn = 0;
function speak(q, st) {
  const sy = window.speechSynthesis; if (!sy) { st.textContent = 'This browser cannot read aloud. Ask a grown-up to read the word.'; return; }
  sy.cancel(); const my = ++voiceOn, vs = sy.getVoices(), v = vs.find(x => x.lang === 'en-GB') || vs.find(x => /^en[-_]GB/.test(x.lang)) || vs.find(x => /^en/.test(x.lang));
  const say = [`Spelling ${q.n}.`, `The word is ${q.say}.`, ...(q.sent ? [q.sent] : []), `The word is ${q.say}.`]; st.textContent = 'Playing…';
  say.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; if (v) u.voice = v; u.rate = .82; if (i === say.length - 1) u.onend = () => { if (my === voiceOn) st.textContent = ''; }; u.onerror = e => { if (my === voiceOn && e.error !== 'canceled' && e.error !== 'interrupted') st.textContent = 'The sound did not play. Tap again, or ask a grown-up to read the word.'; }; sy.speak(u); });
}
function question() {
  const { P, i } = run, q = P.q[i], p = split(run.id), a = run.a[q.n] || [], last = i === P.q.length - 1, D = q.f.findIndex(f => f.t === 'd'), sp = !!q.say, done = run.pr && run.open[q.n], tx = q.tx != null && P.tx[q.tx];
  clearInterval(tick);
  const fb = () => { const r = done, hand = r.c; return `<div class="card fb" id="fb" tabindex="-1"><div class="msg ${hand ? '' : r.m === q.m ? 'good' : r.m ? '' : 'bad'}">${hand ? (r.m ? `${r.m} of ${plural(q.m, 'mark')} so far. ` : '') + 'Compare your words with the mark scheme below. Your teacher will mark it.' : r.m === q.m ? `Correct. ${plural(q.m, 'mark')}.` : r.m ? `Nearly. ${r.m} of ${q.m} marks.` : 'Not right yet. Look at the steps below.'}</div>${r.m === q.m ? '' : answer(q)}${q.w ? `<p style="margin:0 0 6px"><b>${p.s === 'Maths' ? 'How to work it out' : 'Why'}</b></p>${steps(q)}` : ''}${r.m === q.m ? '' : '<button id="ag">Try it again</button>'}</div>`; };
  const main = `<h1 class="q" id="qh" tabindex="-1" style="font-size:19px;margin-bottom:12px">Question ${esc(q.n)} <span class="pill">${plural(q.m, 'mark')}</span></h1>${q.src ? `<p class="mute">From ${esc(q.src)}</p>` : q.sec ? `<p class="mute">${q.sec}${tx ? '' : '. Use the reading booklet.'}</p>` : ''}
  ${sp ? `<div class="card"><p><button class="pri" id="say">${ico('play')} Play the word</button> <span id="sst" role="status" class="mute"></span></p><p class="q" style="margin:0">${blanked(q)}</p></div><div class="fl">${field(q, q.f[0], a[0], 0, done ? 1 : 0)}</div>` : body(q, a, done ? 1 : 0)}
  ${done ? fb() : ''}
  <div class="row"><button id="prev"${i ? '' : ' disabled'}>Back</button>${run.pr && !done ? '<button class="pri" id="chk">Check my answer</button>' : ''}<button class="${run.pr && !done ? '' : 'pri'}" id="next">${last ? 'Finish' : run.pr && !done ? 'Skip' : 'Next'}</button><button id="fg" aria-pressed="${!!run.flag[q.n]}">${run.flag[q.n] ? 'Remove the marker' : 'Mark to check later'}</button></div><div id="ask"></div>
  <details class="card" style="margin-top:22px"><summary>All questions</summary><div class="grid">${P.q.map((x, k) => `<button data-go="${k}" class="${run.pr && run.f[x.n] ? run.f[x.n].c ? 'y' : run.f[x.n].m === x.m ? 'g' : 'r' : answered(x, run.a[x.n]) ? 'a' : ''}${k === i ? ' c' : ''}${run.flag[x.n] ? ' f' : ''}" aria-label="Question ${esc(x.n)}">${esc(x.n)}</button>`).join('')}</div><p class="small mute" style="margin:12px 0 0">Coloured boxes are answered. A yellow line means you want to check it.</p></details>
  <p><button class="link" id="stop">Stop for now and save</button><button class="link" id="fin">${run.pr ? 'Finish and save my practice' : 'Finish and get my marks'}</button></p>`;
  show(`<div style="${tone(p.t)};padding-top:18px"${tx ? ' class="two-up"' : ''}>${tx ? `<section class="card text" id="tx" tabindex="0" aria-label="Reading text">${tx}</section><div>${main}</div>` : main}</div>`, 'tests',
    { test: 1, narrow: !tx, top: `<div class="tbar"><div class="wrap${tx ? '' : ' narrow'}"><b>${title(run.id)}</b><span class="row" style="flex-wrap:nowrap">${P.book && !tx ? `<a class="btn" href="${esc(P.book)}" target="ks2booklet" rel="noopener">Booklet</a>` : ''}${run.pr ? '<span class="pill">Practice</span>' : ''}<b id="clock"></b></span></div></div>` });
  if (tx) { if (run.tn !== q.tx) { run.tn = q.tx; run.ty = 0; scrollTo(0, 0); } $('#tx').scrollTop = run.ty || 0; $('#tx').onscroll = () => { if (run) run.ty = $('#tx') ? $('#tx').scrollTop : 0; }; }
  const val = k => (run.a[q.n] || [])[k], set = (k, v) => { const x = run.a[q.n] = (run.a[q.n] || []).slice(); while (x.length < q.f.length) x.push(null); x[k] = v; saveDraft(); };
  if (!done) {
    on('.in', 'input', e => { const t = e.target, k = +t.dataset.f; if (t.dataset.l) { const v = [0, 1, 2].map(z => (val(k) || [])[z] || ''); v[+t.dataset.l] = t.value; set(k, v); } else set(k, t.value); });
    on('.in', 'keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const L = [...document.querySelectorAll('input.in')], n = L[L.indexOf(e.target) + 1]; if (n) n.focus(); else ($('#chk') || $('#next')).click(); } });
    on('.opt,.tap', 'click', e => { const b = e.currentTarget, k = +b.dataset.f, j = +b.dataset.k, f = q.f[k]; let v = (val(k) || []).slice(); v = v.includes(j) ? v.filter(x => x !== j) : f.a.length === 1 ? [j] : [...v, j]; set(k, v); document.querySelectorAll(`.opt[data-f="${k}"],.tap[data-f="${k}"]`).forEach(x => x.setAttribute('aria-pressed', v.includes(+x.dataset.k))); });
    on('polygon.z', 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.dispatchEvent(new MouseEvent('click')); } });
    on('.tt button', 'click', e => { const b = e.currentTarget, k = +b.dataset.f, r = +b.dataset.r, j = +b.dataset.j, v = q.f[k].r.map((_, z) => (val(k) || [])[z] ?? -1); v[r] = v[r] === j ? -1 : j; set(k, v); b.closest('tr').querySelectorAll('button').forEach((x, z) => { x.setAttribute('aria-pressed', v[r] === z); x.textContent = v[r] === z ? '✓' : ''; }); });
    on('[data-ins]', 'mousedown', e => e.preventDefault());
    on('[data-ins]', 'click', e => { const t = $('#ta' + e.currentTarget.dataset.f), m = e.currentTarget.dataset.ins, s = t.selectionStart, z = t.selectionEnd; let pre = t.value.slice(0, s), post = t.value.slice(z), x = m; if (/^[,.;:?!)’”]$/.test(m) && / $/.test(pre) && !/^ /.test(post)) { pre = pre.slice(0, -1); post = ' ' + post; } if (m === ' – ') { pre = pre.replace(/ $/, ''); post = post.replace(/^ /, ''); } if (m === '-') { pre = pre.replace(/ $/, ''); post = post.replace(/^ /, ''); } if ((m === '(' || m === '“') && /^ /.test(post)) { pre += ' '; post = post.slice(1); } t.value = pre + x + post; t.focus(); t.setSelectionRange(pre.length + x.length, pre.length + x.length); set(+t.dataset.f, t.value); });
    on('[data-rst]', 'click', e => { const k = +e.currentTarget.dataset.rst; $('#ta' + k).value = q.f[k].s; set(k, null); });
    const box = document.querySelector('[data-g]'), pb = document.querySelector('[data-p]');
    const at = (e, el) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    const flip = (k, x, max) => { let v = (val(k) || []).slice(); const s = String(x); v = v.some(z => String(z) === s) ? v.filter(z => String(z) !== s) : [...v, x].slice(-max); set(k, v); return v; };
    if (box) { const k = +box.dataset.g, f = q.f[k], m = f.axes ? 30 : 8, W = f.w * 30 + m * 2, H = f.h * 30 + m * 2, c = (n, lo, s) => Math.max(lo, Math.min(lo + s, n)); box.onclick = e => { const [x, y] = at(e, box.querySelector('svg')); box.innerHTML = gridSvg(f, flip(k, [c(Math.round((x * W - m) / 30) + (f.x0 || 0), f.x0 || 0, f.w), c(Math.round((H - m - y * H) / 30) + (f.y0 || 0), f.y0 || 0, f.h)], f.max)); }; }
    if (pb) { const k = +pb.dataset.p, f = q.f[k]; pb.onclick = e => { const [x, y] = at(e, pb).map(n => Math.round(n * 1000)); let v; if (f.pts) { const d = f.pts.map(p => Math.hypot((p[0] - x) * q.iw, (p[1] - y) * q.ih)), n = d.indexOf(Math.min(...d)); v = flip(k, n, f.max); } else { v = [x, f.bar ? Math.min(y, f.bar[1]) : y]; set(k, v); } pb.innerHTML = overlay(q, f, v); }; }
    on('[data-clr]', 'click', e => { const k = +e.currentTarget.dataset.clr; set(k, null); if (box) box.innerHTML = gridSvg(q.f[k], []); if (pb) pb.innerHTML = overlay(q, q.f[k], []); });
  }
  if (D >= 0) { const s = sketch(q, a[D], done ? null : v => set(D, v)); if (s) { $('#un').onclick = s.undo; $('#cl').onclick = s.clear; } }
  if (sp) $('#say').onclick = () => speak(q, $('#sst'));
  const go = k => { if (window.speechSynthesis) speechSynthesis.cancel(); run.i = k; run.ok = 0; saveDraft(); question(); scrollTo(0, 0); $('#qh').focus({ preventScroll: true }); };
  const ask = () => { const n = P.q.filter(x => !answered(x, run.a[x.n])).length; $('#ask').innerHTML = `<div class="msg" role="alert" style="margin-top:14px">${n ? `You have ${plural(n, 'question')} with no answer. ` : 'You have answered everything. '}<span class="row" style="margin-top:10px"><button class="pri" id="sure">${run.pr ? 'Finish and save it' : 'Finish and mark it'}</button><button id="nope">Keep working</button></span></div>`; $('#sure').onclick = finish; $('#nope').onclick = () => $('#ask').innerHTML = ''; $('#ask').scrollIntoView({ block: 'center' }); $('#sure').focus({ preventScroll: true }); };
  on('[data-go]', 'click', e => go(+e.target.dataset.go));
  /* the first try is the one that counts, so the score in practice is honest */
  if ($('#chk')) $('#chk').onclick = () => { if (!answered(q, run.a[q.n])) { $('#ask').innerHTML = '<div class="msg" role="alert" style="margin-top:14px">Write an answer first, or skip it.</div>'; return; } const r = KS2.mark(q, run.a[q.n], run.a); run.open[q.n] = r; if (!run.f[q.n]) run.f[q.n] = { a: run.a[q.n], ...r }; saveDraft(); question(); $('#fb').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' }); };
  if ($('#ag')) $('#ag').onclick = () => { delete run.open[q.n]; delete run.a[q.n]; saveDraft(); question(); scrollTo(0, 0); };
  $('#prev').onclick = () => go(i - 1); $('#next').onclick = () => last ? ask() : go(i + 1); $('#fin').onclick = ask;
  $('#fg').onclick = () => { run.flag[q.n] = !run.flag[q.n]; saveDraft(); question(); };
  $('#stop').onclick = () => { leave(); notice = 'Saved on this device. You can carry on later.'; location.hash = p.back || '#tests'; };
  const clock = () => { const el = $('#clock'); if (!el || !run) return; const left = p.min * 60 - used(); if (!run.timed) { el.textContent = ''; return; } el.textContent = left > 0 ? mmss(left) : 'Time is up'; el.classList.toggle('low', left < 300); if (left <= 0 && !run.up) { run.up = 1; $('#ask').innerHTML = '<div class="msg" role="alert" style="margin-top:14px">Time is up. In the real test you would stop here. <span class="row" style="margin-top:10px"><button class="pri" id="sure">Finish and mark it</button><button id="nope">Carry on anyway</button></span></div>'; $('#sure').onclick = finish; $('#nope').onclick = () => { $('#ask').innerHTML = ''; }; $('#ask').scrollIntoView({ block: 'center' }); } };
  clock(); tick = setInterval(() => { clock(); if (run && used() % 15 === 0) saveDraft(); }, 1000);
}
function leave() { clearInterval(tick); if (window.speechSynthesis) speechSynthesis.cancel(); if (run) { saveDraft(); run = null; } }
async function finish() {
  clearInterval(tick); const r = run, sec = used(); run = null; store.del('draft-' + r.id); if (window.speechSynthesis) speechSynthesis.cancel();
  const A = {}, m = {}, c = []; r.P.q.forEach(q => { const f = r.pr && r.f[q.n]; if (f || r.a[q.n]) A[q.n] = f ? f.a : r.a[q.n]; }); r.P.q.forEach(q => { const x = KS2.mark(q, A[q.n], A); m[q.n] = x.m; if (x.c) c.push(q.n); });
  const a = { p_id: uuid(), p_day: today_(), p_paper: r.id, p_score: Object.values(m).reduce((s, x) => s + x, 0), p_total: r.P.q.reduce((s, q) => s + q.m, 0), p_seconds: Math.min(86400, sec), p_to_check: c.length, p_detail: { a: A, m, c, timed: !!r.timed, pr: !!r.pr, ...(r.x || {}) } }; store.del('quiz-' + r.id);
  store.set('queue', [...store.get('queue', []), { code, a }]); mergeQueue();
  location.hash = '#result/' + a.p_id; const left = await flush(); const s = $('#sv'); if (s) s.textContent = left ? 'Not sent yet. Your test is safe on this device and will be sent when the internet is back.' : 'Saved. Your teacher can see it.';
}
/* one marked question, for the student (o.edit false) or the teacher (o.edit true) */
function marked(P, q, a, o) {
  const d = a.detail, v = d.a[q.n] || [], m = d.m[q.n] || 0, wait = d.c.includes(q.n), blank = !answered(q, v), sp = split(a.paper).s === 'Maths';
  return `<div class="card" id="q-${esc(q.n)}"><h3 style="display:flex;justify-content:space-between;gap:10px;margin-bottom:12px">Question ${esc(q.n)}<span class="pill ${wait ? 'y' : m === q.m ? 'g' : m ? 'y' : 'r'}">${wait ? (o.edit ? 'Check this' : 'Teacher will check') : m + ' of ' + plural(q.m, 'mark')}</span></h3>
  ${q.say ? `${q.sent ? `<p>${esc(q.sent)}</p>` : ''}${q.src ? `<p class="small mute">From ${esc(q.src)}</p>` : ''}${blank ? '' : field(q, q.f[0], v[0], 0, 1)}` : body(q, v, 1)}${blank ? '<p class="mute">No answer.</p>' : ''}
  ${m === q.m && !o.edit ? '' : answer(q)}${q.w ? `<details${m === q.m || o.edit ? '' : ' open'}><summary>${sp ? 'How to work it out' : 'Why'}</summary>${steps(q)}</details>` : ''}
  ${o.edit ? `<div class="mk" role="group" aria-label="Marks for question ${esc(q.n)}"><span style="align-self:center">Marks:</span>${[...Array(q.m + 1)].map((_, k) => `<button data-q="${esc(q.n)}" data-m="${k}" aria-pressed="${!wait && m === k}">${k}</button>`).join('')}</div>` : ''}</div>`;
}
const sketches = (P, a) => P.q.forEach(q => { const k = q.f.findIndex(f => f.t === 'd'); if (k >= 0) sketch(q, (a.detail.a[q.n] || [])[k]); });
async function result(id) {
  const a = me.attempts.find(x => x.id === id); if (!a) { location.hash = '#scores'; return; }
  let P; try { P = await paper(a.paper, a.detail); } catch (e) { return fail(e, () => result(id)); } if (location.hash !== '#result/' + id) return;
  const p = pct(a.score, a.total), d = a.detail, queued = store.get('queue', []).some(x => x.a.p_id === id), T = split(a.paper);
  show(`<div class="card score">${ring(a.score / a.total, p + '%', `var(--${p >= 70 ? 'ok' : p >= 50 ? 'gold' : 'no'})`)}<div><h1>${a.score} out of ${a.total}</h1><p>${title(a.paper)}, ${Math.max(1, Math.round(a.seconds / 60))} minutes${d.pr ? ', practice' : d.timed ? '' : ', no timer'}.</p>${a.to_check ? `<p>Your teacher will check ${plural(a.to_check, 'answer')}, so your score may go up.</p>` : a.checked_at ? '<p>Checked by your teacher.</p>' : ''}<p id="sv" class="mute" role="status">${queued ? 'Saving…' : 'Saved. Your teacher can see it.'}</p></div></div>
  ${a.note ? `<div class="card"><h2>Note from your teacher</h2><p style="white-space:pre-wrap;margin:0">${esc(a.note)}</p></div>` : ''}<div class="row" style="margin-bottom:16px">${T.quiz ? `<a class="btn pri" href="${T.back}">${T.topic ? 'Back to the notes' : 'Go again'}</a><a class="btn" href="#learn">All topics</a>` : '<a class="btn pri" href="#tests">All tests</a><a class="btn" href="#mistakes">My mistakes</a>'}<a class="btn" href="#scores">My scores</a></div>
  <div class="card"><h2>Every question</h2><div class="grid">${P.q.map(q => `<button data-j="${esc(q.n)}" class="${d.c.includes(q.n) ? 'y' : d.m[q.n] === q.m ? 'g' : d.m[q.n] ? 'y' : 'r'}" aria-label="Question ${esc(q.n)}">${esc(q.n)}</button>`).join('')}</div><p class="small mute" style="margin:12px 0 0">Green is full marks, yellow is part marks or still being checked, red is to practise again.</p></div>
  <h2 class="sec">Look at these again</h2>${P.q.filter(q => d.m[q.n] !== q.m).map(q => marked(P, q, a, {})).join('') || '<div class="card">Full marks. Nothing to fix.</div>'}<details class="card"><summary>Questions you got right</summary>${P.q.filter(q => d.m[q.n] === q.m).map(q => marked(P, q, a, {})).join('')}</details>`, 'scores', { narrow: 1, tone: T.t });
  sketches(P, a); on('details', 'toggle', () => sketches(P, a));
  on('[data-j]', 'click', e => { const c = document.getElementById('q-' + e.target.dataset.j), t = c.closest('details'); if (t) t.open = true; c.scrollIntoView(); });
}
function plan() {
  const t = me.today; let n = KS2_PLAN.findIndex(w => w.d >= t); if (n < 0) n = KS2_PLAN.length - 1;
  show(head('cal', 'Class plan', 'What we do in each Monday class, and the test to do at home before the next one. Dates can change, and your teacher will tell you.') + `<section class="card"><h2>How each class runs</h2><p class="mute">Mondays, 6:00 pm to 7:30 pm UK time (1 hour 30 minutes)</p><div class="scroll"><table><tbody>${[['6:00', '10 min', 'Warm-up: spellings or quick arithmetic'], ['6:10', '20 min', 'Go over the test done at home'], ['6:30', '25 min', 'Learn the new topic, step by step'], ['6:55', '5 min', 'Short break'], ['7:00', '25 min', 'Practise real questions on this website'], ['7:25', '5 min', 'What went well, and the test for home']].map(r => `<tr><td><b>${r[0]}</b></td><td style="white-space:nowrap">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div><p class="small mute" style="margin:10px 0 0">In the first class, the starting level check takes the place of the topic and practice.</p></section>` + KS2_PLAN.map((w, i) => `<details class="card wk${i === n ? ' now' : ''}"${i === n ? ' open' : ''}><summary><span class="hi" aria-hidden="true">${i + 1}</span><span>${nice(w.d)}${i === n ? ' (next)' : ''}<small>${esc(w.t)}</small></span></summary><div class="body"><h3>In class</h3><ul class="pts">${w.c.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${w.n && w.n.length ? `<h3>Notes for this class</h3>${noteLinks(w.n)}` : ''}${w.h.length ? `<h3>At home</h3><ul class="pl">${w.h.map(rowOf).join('')}</ul>` : ''}</div></details>`).join(''), 'plan');
}

/* ---------- teacher ---------- */
const keep = j => { tok = { a: j.access_token, r: j.refresh_token, exp: Date.now() + j.expires_in * 1000 }; store.set('tok', tok); };
const signout = () => { tok = null; store.del('tok'); };
async function tapi(path, body, method, extra) { if (tok.exp < Date.now() + 60000) { try { keep(await api('/auth/v1/token?grant_type=refresh_token', { refresh_token: tok.r })); } catch (e) { if (e.message !== 'offline') { signout(); e.status = 401; } throw e; } } return api(path, body, tok.a, method, extra); }
function tlogin(err) {
  show(`<div class="card" style="max-width:480px;margin:40px auto"><h1 style="font-size:30px;margin-bottom:8px">Teacher sign-in</h1><p class="mute">Use the same email and password as your other teacher pages.</p>${err ? `<div class="msg bad" role="alert">${esc(err)}</div>` : ''}<form id="tf"><label>Email<input id="em" type="email" autocomplete="username" required></label><label>Password<input id="pw" type="password" autocomplete="current-password" required></label><button class="pri">Sign in</button></form></div>`, 'teacher');
  $('#tf').onsubmit = async e => { e.preventDefault(); $('#tf button').disabled = true; try { keep(await api('/auth/v1/token?grant_type=password', { email: $('#em').value.trim(), password: $('#pw').value })); teacher(); } catch (x) { tlogin(x.message === 'offline' ? why(x) : 'That email or password is not right.'); } };
}
const teach = f => async (...z) => { if (!tok) return tlogin(); show('<p style="padding:40px 0">Loading…</p>', 'teacher'); try { await f(...z); } catch (x) { if (!tok || x.status === 401) { signout(); return tlogin('Please sign in again.'); } show(`<div class="msg bad" style="margin-top:24px">${esc(why(x))}</div><button id="ry">Try again</button>`, 'teacher'); $('#ry').onclick = route; } };
const A_ = 'id,student_id,day,paper,score,total,seconds,to_check,checked_at,note,created_at,pr:detail->pr';
const teacher = teach(async () => {
  if (!await tapi('/rest/v1/rpc/aqa_is_teacher', {})) { signout(); return tlogin('This account is not on the teacher list.'); }
  const [S, A] = await Promise.all([tapi('/rest/v1/ks2_students?select=id,name,active,seen_at&order=created_at'), tapi(`/rest/v1/ks2_attempts?select=${A_}&order=created_at.desc&limit=500`)]);
  const wait = A.filter(a => a.to_check), nm = id => (S.find(s => s.id === id) || {}).name || '';
  show(head('user', 'KS2 students', 'Add a student to get a sign-in code. Finished tests appear here.', { more: '<div class="row" style="margin-top:14px"><button id="so">Sign out</button></div>' }) + (wait.length ? `<section class="card"><h2>Tests to check</h2><ul class="list">${wait.map(a => `<li><span><b>${esc(nm(a.student_id))}</b>: ${title(a.paper)}<br><span class="small mute">${nice(a.day)}, ${plural(a.to_check, 'answer')} to check</span></span><a class="btn pri" href="#mark/${a.id}">Check</a></li>`).join('')}</ul></section>` : '') +
    S.map(s => { const L = A.filter(a => a.student_id === s.id); return `<button class="strow" data-s="${s.id}"><span><b>${esc(s.name)}${s.active ? '' : ' (paused)'}</b><span class="small">${s.seen_at ? 'Last seen ' + nice(s.seen_at.slice(0, 10)) : 'Has not signed in yet'}, ${plural(L.length, 'test')} done</span></span>${L[0] ? `<span class="pill ${cls(pct(L[0].score, L[0].total))}">Last: ${L[0].score}/${L[0].total}</span>` : ''}</button>`; }).join('') +
    '<section class="card"><h2>Add a student</h2><form id="af"><label>Student\'s first name<input id="an" maxlength="60" required></label><button class="pri">Add and get a code</button></form><div id="ao" role="status"></div></section>', 'teacher');
  $('#so').onclick = () => { signout(); tlogin(); }; on('[data-s]', 'click', e => location.hash = '#teacher/' + e.currentTarget.dataset.s);
  $('#af').onsubmit = async e => { e.preventDefault(); const n = $('#an').value.trim(), b = $('#af button'); if (!n) return; b.disabled = true; try { codeBox($('#ao'), n, await tapi('/rest/v1/rpc/ks2_new_code', { p_name: n })); $('#an').value = ''; } catch (x) { $('#ao').textContent = why(x); } b.disabled = false; };
});
function codeBox(el, n, c) {
  const u = location.origin + location.pathname, m = `Hello ${n}, this is your KS2 SATs practice website: ${u}\nYour code is ${c}. Type it once to sign in.`;
  el.innerHTML = `<div class="check" style="background:var(--Gt)"><p style="margin:0">Code for ${esc(n)}:</p><p class="code">${esc(c)}</p><p>Copy it now. It is not shown again, but you can always make a new one.</p><button id="cp">Copy message for WhatsApp</button></div>`;
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(m); $('#cp').textContent = 'Copied'; } catch { $('#cp').insertAdjacentHTML('afterend', `<textarea readonly>${esc(m)}</textarea>`); } };
}
const student = teach(async id => {
  const [[s], A] = await Promise.all([tapi(`/rest/v1/ks2_students?id=eq.${encodeURIComponent(id)}&select=id,name,active,seen_at`), tapi(`/rest/v1/ks2_attempts?student_id=eq.${encodeURIComponent(id)}&select=${A_}&order=created_at.desc&limit=1000`)]);
  A.reverse(); if (!s) { location.hash = '#teacher'; return; }
  show(head('user', esc(s.name), s.seen_at ? `Last seen ${nice(s.seen_at.slice(0, 10))}. Tap a test to see and mark the answers.` : 'Has not signed in yet.', { crumb: ['#teacher', 'All students'] }) + report(A, '#mark/') + `<section class="card"><h2>Settings</h2><div class="row"><button id="nc">Make a new code</button><button id="pa">${s.active ? 'Pause access' : 'Give access again'}</button></div><p class="small mute" style="margin-top:8px">A new code stops the old one from working.</p><div id="st" role="status"></div></section>`, 'teacher');
  $('#nc').onclick = async () => { try { codeBox($('#st'), s.name, await tapi('/rest/v1/rpc/ks2_new_code', { p_name: s.name, p_student: id })); } catch (x) { $('#st').textContent = why(x); } };
  $('#pa').onclick = async () => { try { await tapi('/rest/v1/ks2_students?id=eq.' + id, { active: !s.active }, 'PATCH'); student(id); } catch (x) { $('#st').textContent = why(x); } };
});
const markPage = teach(async id => {
  const [a] = await tapi(`/rest/v1/ks2_attempts?id=eq.${encodeURIComponent(id)}&select=${A_},detail`); if (!a) { location.hash = '#teacher'; return; }
  const P = await paper(a.paper, a.detail), d = a.detail, first = P.q.filter(q => d.c.includes(q.n)), rest = P.q.filter(q => !d.c.includes(q.n));
  show(head(split(a.paper).i, title(a.paper), `<span id="sum"></span>${nice(a.day)}, ${Math.max(1, Math.round(a.seconds / 60))} minutes${d.pr ? ', practice' : d.timed ? '' : ', no timer'}.`, { tone: tone(split(a.paper).t), crumb: ['#teacher/' + a.student_id, 'Back to the student'] }) +
    (P.tx && P.tx.some(Boolean) ? `<h2 class="sec">The stories</h2>${P.tx.filter(Boolean).map(t => `<details class="card"><summary>${(t.match(/<h2>(.*?)<\/h2>/) || [])[1]}</summary><div class="story">${t}</div></details>`).join('')}` : '') + (first.length ? `<h2 class="sec">Answers to check</h2><p class="mute">Compare each answer with the official mark scheme, then tap the marks.</p>${first.map(q => marked(P, q, a, { edit: 1 })).join('')}` : '') + `<section class="card"><h2>Note to the student</h2><textarea id="nt" maxlength="1500" aria-label="Note to the student">${esc(a.note)}</textarea></section><p><button class="pri" id="sm">Save marks and note</button> <span id="ss" role="status"></span></p>
    <h2 class="sec">Marked by the website</h2><p class="mute">You can change any of these too.</p>${rest.map(q => marked(P, q, a, { edit: 1 })).join('')}<p><button class="pri" id="sm2">Save marks and note</button></p>`, 'teacher', { narrow: 1 });
  sketches(P, a); const sum = () => { a.score = Object.values(d.m).reduce((s, x) => s + x, 0); $('#sum').textContent = `${a.score} out of ${a.total}${d.c.length ? `, ${d.c.length} still to check` : ''}. `; }; sum();
  on('[data-m]', 'click', e => { const b = e.target; d.m[b.dataset.q] = +b.dataset.m; d.c = d.c.filter(x => x !== b.dataset.q); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); sum(); $('#ss').textContent = 'Not saved yet.'; });
  const save = async () => { $('#ss').textContent = 'Saving…'; try { const r = await tapi('/rest/v1/ks2_attempts?id=eq.' + a.id, { score: a.score, to_check: d.c.length, detail: d, note: $('#nt').value.trim(), checked_at: new Date().toISOString() }, 'PATCH', { Prefer: 'return=representation' }); if (!r || !r.length) throw new Error('none'); $('#ss').textContent = 'Saved. The student can see it.'; } catch (x) { $('#ss').textContent = 'Not saved. ' + why(x); } $('#ss').scrollIntoView({ block: 'center' }); };
  $('#sm').onclick = $('#sm2').onclick = save;
});

/* ---------- routing ---------- */
function route() {
  const [p, x] = location.hash.slice(1).split('/'); stopAnim(); if (p !== 'test') leave(); scrollTo(0, 0);
  if (p === 'teacher') return x ? student(x) : teacher(); if (p === 'mark') return markPage(x);
  if (!code || !me) return code ? boot() : login();
  const PG = { learn, note, tables, spell, cards, mistakes }; if (Object.hasOwn(PG, p)) return PG[p](x);
  if (p === 'test' && (KS2_PAPERS.includes(x) || (QUIZ.test(x) && /^(words|fix|tables)-\w+$/.test(x)) || (/^(learn|real)-/.test(x) && TOP[splitQuiz(x).topic]))) { if (run && run.id !== x) leave(); return start(x); }
  if (p === 'result') return result(x); if (p === 'tests') return tests(x); if (p === 'scores') return scores(); if (p === 'plan' && window.KS2_PLAN) return plan(); home();
}
async function boot() {
  try { await load(); } catch (e) {
    if (e.message === 'bad_code') { store.del('code'); code = ''; me = null; return login('Your code no longer works. Ask your teacher for a new one.'); }
    me = store.get('me', null); if (!me) return fail(e, boot); me.today = today_(); mergeQueue(); notice = 'You are offline. Finished tests will be sent later.';
  }
  route();
}
addEventListener('hashchange', route); addEventListener('pagehide', saveDraft); addEventListener('online', () => { if (code) flush(); });
route();
