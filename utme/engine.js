/* Question engine: every question is rebuilt from topic + template + seed, so scores and mistakes only store a short id. */
(function (root) {
  const GEN = {};
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    const next = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = { next, i: (a, b) => a + Math.floor(next() * (b - a + 1)), p: a => a[Math.floor(next() * a.length)] };
    R.nz = (a, b) => { let x; do x = R.i(a, b); while (x === 0); return x; };
    R.sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return R;
  }
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const minus = s => String(s).replace(/-/g, '−');
  function sci(x, d) { const e = Math.floor(Math.log10(Math.abs(x))); return +(x / 10 ** e).toFixed(d == null ? 2 : d) + ' × 10<sup>' + minus(e) + '</sup>'; }
  function num(x) {
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 1e7 || a < 1e-3) return minus(sci(x));
    const d = a >= 100 ? 1 : a >= 1 ? 2 : 4;
    const v = +x.toFixed(d); return minus(Math.abs(v) >= 10000 ? v.toLocaleString('en-GB') : v);
  }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? minus(n) : minus(n) + '/' + d; }
  /* polynomial from coefficients, highest power first */
  function poly(c, v) {
    v = v || 'x'; const n = c.length - 1; let o = '';
    c.forEach((k, i) => { if (!k) return; const p = n - i, a = Math.abs(k); o += (o ? (k < 0 ? ' − ' : ' + ') : (k < 0 ? '−' : '')) + (a === 1 && p ? '' : num(a)) + (p ? v + (p > 1 ? '<sup>' + p + '</sup>' : '') : ''); });
    return o || '0';
  }
  /* numeric question */
  function N(q, ans, wrongs, steps, unit) {
    const f = x => (unit === '₦' ? '₦' : '') + num(x) + (unit && unit !== '₦' ? (/^[°%]/.test(unit) ? '' : ' ') + unit : '');
    const extra = [ans * 2, ans / 2, ans * 1.5, ans + 1, ans * 0.75, ans + 2, ans * 3, ans + 5];
    return T(q, f(ans), wrongs.concat(extra).filter(x => Number.isFinite(x) && (ans <= 0 || x > 0)).map(f), steps);
  }
  function T(q, ans, wrongs, steps) {
    const w = []; for (const x of wrongs) { const s = String(x); if (s !== String(ans) && !w.includes(s)) w.push(s); if (w.length === 3) break; }
    return { q, ans: String(ans), wrongs: w, steps: Array.isArray(steps) ? steps : [steps] };
  }
  const add = (t, ...f) => { (GEN[t] = GEN[t] || []).push(...f); };
  const FACTS = {};
  /* facts: [question, answer, wrong, wrong, wrong, reason] */
  const facts = (t, list) => { FACTS[t] = (FACTS[t] || []).concat(list); };
  function make(t, g, seed) {
    const R = rng(seed * 7919 + g * 104729 + 17);
    let r;
    if (g < 0) { const f = FACTS[t][seed]; r = T(f[0], f[1], [f[2], f[3], f[4]], [f[5]]); }
    else for (let k = 0; k < 40; k++) { r = GEN[t][g](R); if (r && r.wrongs.length === 3) break; }
    const opts = R.sh([r.ans, ...r.wrongs]);
    return { id: t + ':' + g + ':' + seed, topic: t, q: r.q.replace(/\b([Aa]) (?=(8|11|18|80|85)\b)/g, '$1n '), opts, correct: opts.indexOf(r.ans), steps: r.steps };
  }
  /* pick n different questions for a topic, mixing templates and facts */
  function set(t, n, seed) {
    const R = rng(seed), gs = GEN[t] || [], fs = R.sh((FACTS[t] || []).map((_, i) => i)), out = [], seen = new Set();
    let k = 0, guard = 0;
    while (out.length < n && guard++ < n * 60) {
      const useFact = fs.length && (!gs.length || R.next() < 0.3);
      if (!gs.length && !fs.length) break;
      const x = useFact ? make(t, -1, fs.pop()) : make(t, k++ % gs.length, R.i(1, 999999));
      if (seen.has(x.q)) continue; seen.add(x.q); out.push(x);
    }
    return R.sh(out);
  }
  const byId = id => { const [t, g, s] = id.split(':'); return make(t, +g, +s); };
  root.UTME = { GEN, FACTS, add, facts, N, T, num, sci, frac, poly, gcd, make, set, byId, rng, minus, has: t => !!(GEN[t] || FACTS[t]) };
})(typeof window !== 'undefined' ? window : globalThis);
