'use strict';
/* Marks one question. A question has marks q.m and fields q.f. q.p = [[fields right, marks], ...] gives part marks. q.v names a check for questions with more than one right answer.
   Fields: n number, w words, c tick, t one tick in each row, k tap words, i put punctuation in, lm long multiplication, g tap points on a grid, p tap a picture, s written answer and d drawing (both checked by the teacher). */
(function (g) {
  const num = s => {
    s = String(s).toLowerCase().replace(/[−–—]/g, '-').replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').replace(/[£$%°,]/g, '').replace(/(\d)\s+(?=\d{3}(\D|$))(?!\d+\/)/g, '$1').replace(/\s*\/\s*/g, '/').replace(/-\s+/g, '-').trim();
    s = s.replace(/^[a-z]\s*=\s*/, '').replace(/\s*(degrees?|cm|mm|m|km|kg|g|ml|l|litres?|grams?|kilograms?|metres?|pence|p|pounds?|minutes?|mins?|hours?|seconds?|miles?)\s*[²³23]?$/, '').trim();
    let m;
    if ((m = s.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/)) && +m[4] && +m[3] < +m[4]) return (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]);
    if ((m = s.match(/^(-?\d+)\/(\d+)$/)) && +m[2]) return m[1] / m[2];
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  };
  const words = s => String(s).toLowerCase().replace(/[‘’`]/g, "'").replace(/[“”]/g, '"').replace(/[−–—]/g, '-').replace(/\s+/g, ' ').replace(/^[\s.,;:!?"]+|[\s.,;:!?"]+$/g, '').trim();
  const same = s => String(s).replace(/[‘’`]/g, "'").replace(/\s+/g, ' ').trim();
  /* sentences with punctuation: every kind of quote mark counts, and so do spaces beside a mark */
  const punct = (s, dash) => { s = String(s).replace(/[‘’`“”"]|''/g, "'").replace(/''/g, "'").replace(/\.{2,}/g, '.').replace(/\s+/g, ' ').replace(/[−–—]|--/g, '-'); if (dash) s = s.replace(/\s*-\s*/g, '-'); return s.replace(/\s*([,.;:!?()])\s*/g, '$1').replace(/\s*'\s*/g, "'").trim(); };
  const empty = (f, v) => v == null || v === '' || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.some(x => x != null && x !== '' && x !== -1)) || (f.t === 'i' && v === f.s);
  const hand = f => f.t === 's' || f.t === 'd';
  const set = a => [...a].map(String).sort().join('|');
  function right(f, v) {
    if (empty(f, v)) return false;
    if (f.t === 'n') {
      if (!f.a) return false; const x = num(v), slash = /[\/½¼¾]/.test(v);
      if (f.r) return x >= f.r[0] && x <= f.r[1] && (!f.int || Number.isInteger(x)) && !slash;
      return [...f.a, ...(f.alt || [])].some(a => { const y = num(a); return isNaN(y) ? words(a) === words(v) : Math.abs(x - y) < 1e-9 && !(slash && (Number.isInteger(y) || f.dec)); });
    }
    if (f.t === 'w') return f.x ? f.a.some(a => same(a) === same(v)) : f.a.some(a => words(a) === words(v));
    if (f.t === 'i') return f.a.some(a => { const d = a.includes('–'); return punct(a, d) === punct(v, d); });
    if (f.t === 'c' || f.t === 'k') return set(v) === set(f.a) || (f.alt || []).some(a => set(a) === set(v));
    /* shading: any sections will do, as long as the number is right */
    if (f.t === 'z') return v.length === f.a.length;
    if (f.t === 't') return f.a.every((a, i) => v[i] === a || (f.pre || []).includes(i));
    if (f.t === 'g') return f.a && f.a.some(a => set(a) === set(v));
    if (f.t === 'p') return f.ok.some(o => v[0] >= o[0] && v[0] <= o[2] && v[1] >= o[1] && v[1] <= o[3]);
    if (f.t === 'lm') return num(v[2]) === f.x * f.y;
    return false;
  }
  const N = (A, i) => num(A[i] == null ? '' : A[i]), pairs = (A, k) => [...Array(k)].map((_, i) => [N(A, 2 * i), N(A, 2 * i + 1)]), uniq = L => new Set(L.map(String)).size;
  const AB = [[11, 1], [9, 4], [5, 10], [3, 13], [1, 16]].map(String);
  const V = {
    four: A => { const a = [0, 1, 2, 3].map(i => N(A, i)), ok = [[100, 64], [64], [40, 60, 100], [40]], good = a.filter((x, i) => ok[i].includes(x) && a.indexOf(x) === i).length; return good === 4 ? 2 : good === 3 ? 1 : 0; },
    pairs24: A => { const n = uniq(pairs(A, 3).map(p => p.sort((x, y) => x - y)).filter(p => ['5,19', '7,17', '11,13'].includes(String(p)))); return n === 3 ? 2 : n === 2 ? 1 : 0; },
    sevens: A => { const a = [...new Set([0, 1, 2, 3].filter(i => A[i] != null && String(A[i]).trim()).map(i => N(A, i)))], n = a.filter(x => [28, 84, 98].includes(x)).length, bad = a.length - n; return n === 3 && !bad ? 2 : (n === 3 && bad === 1) || (n === 2 && !bad) ? 1 : 0; },
    coins41: A => { const n = uniq(pairs(A, 3).filter(p => ['3,13', '5,8', '7,3'].includes(String(p)))); return n === 3 ? 2 : n === 2 ? 1 : 0; },
    div126: A => { const a = N(A, 0), b = N(A, 1); return Number.isInteger(a) && Number.isInteger(b) && a > 0 && a * b === 18 ? 1 : 0; },
    ab35: (A, q, all) => { const s = String([N(A, 0), N(A, 1)]); if (!AB.includes(s)) return 0; if (q.not && all) { const o = all[q.not] || []; if (String([N(o, 0), N(o, 1)]) === s) return 0; } return 1; },
    /* three pairs of cards, each card once */
    cards: A => pairs(A, 3).every((p, i) => p[0] * p[1] === [24, 28, 30][i]) && uniq([0, 1, 2, 3, 4, 5].map(i => N(A, i))) === 6 && [0, 1, 2, 3, 4, 5].every(i => N(A, i) >= 3 && N(A, i) <= 8) ? 1 : 0,
    /* numbers sorted on to cards: each number must be on every card it belongs to and on no other */
    sorted: (A, q) => { const n = q.f[0].o.filter((_, k) => q.f.every((f, i) => (A[i] || []).includes(k) === f.a.includes(k))).length, t = q.f[0].o.length; return n === t ? 2 : n === t - 1 ? 1 : 0; },
    x2y20: A => { const x = N(A, 0), y = N(A, 1); return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < 10 && y < 10 && x + 2 * y === 20 ? 1 : 0; },
    /* third corner of a triangle drawn on an 8 cm line: 35 degrees at the left and a right angle at the right, each within 2 degrees */
    tri35: A => { const v = A[0]; if (!v || !v.length) return 0; const x = v[0] * .68, y = 330 - v[1] * .37, d = (a, b) => Math.atan2(a, b) * 180 / Math.PI, n = (Math.abs(d(y, x - 150) - 35) <= 2.2) + (Math.abs(d(y, 510 - x) - 90) <= 2.2); return y > 20 ? n : 0; },
    /* a 2-digit by 1-digit multiplication from the cards 5, 6 and 9 that makes a multiple of 10 */
    mult10: A => ['95x6', '96x5'].includes(N(A, 0) + 'x' + N(A, 1)) ? 1 : 0,
    ratio14: A => N(A, 0) > 0 && Math.abs(N(A, 1) - 4 * N(A, 0)) < 1e-9 ? 1 : 0,
    check95: A => { const a = [0, 1, 2].map(i => N(A, i)); return a[2] === 95 && [28, 67].includes(a[0]) && a[0] + a[1] === 95 ? 1 : 0; },
    /* two pairs of colours, in any order */
    combos: A => String([0, 2].map(i => [words(A[i] || ''), words(A[i + 1] || '')].sort().join('+')).sort()) === 'blue+red,red+white' ? 1 : 0,
    /* different right answers in any order */
    diff: (A, q) => { const s = new Set(); q.f.forEach((f, i) => { if (right(f, A[i])) s.add(f.t === 'n' ? num(A[i]) : words(A[i])); }); return s.size === q.f.filter(f => !hand(f)).length ? q.m : Math.max(0, ...(q.p || []).filter(x => s.size >= x[0]).map(x => x[1])); },
    rect15: A => { const P = A[0] || [], xs = [...new Set(P.map(p => p[0]))], ys = [...new Set(P.map(p => p[1]))]; return P.length === 4 && uniq(P) === 4 && xs.length === 2 && ys.length === 2 && Math.abs(xs[0] - xs[1]) * Math.abs(ys[0] - ys[1]) === 15 ? 1 : 0; }
  };
  /* one mark for long multiplication with a single slip, if the tens row still ends in 0 */
  const slip = (f, v) => { const u = f.y % 10, t = f.y - u, P = [f.x * u, f.x * t]; let a = num(v[0]), b = num(v[1]); const c = num(v[2]); if (isNaN(a) || isNaN(b) || isNaN(c)) return false; if (a === P[1] || b === P[0]) [a, b] = [b, a]; if (b % 10) return false; const e = (a !== P[0]) + (b !== P[1]); return e === 0 ? c !== a + b : e === 1 && c === a + b; };
  /* returns {m: marks given, c: true when a person must look} */
  function mark(q, ans, all) {
    ans = ans || [];
    if (q.f.every((f, i) => empty(f, ans[i]))) return { m: 0, c: false };
    const work = q.f.some((f, i) => (hand(f) || (f.hand && !right(f, ans[i]))) && !empty(f, ans[i])), auto = q.f.filter(f => !hand(f));
    if (!auto.length) return { m: 0, c: work };
    let m = 0;
    if (q.v) m = V[q.v](ans, q, all);
    else {
      let n = 0, tot = 0;
      q.f.forEach((f, i) => { if (hand(f)) return; if (q.rows && f.t === 't') f.a.forEach((a, r) => { if ((f.pre || []).includes(r)) return; tot++; if ((ans[i] || [])[r] === a) n++; }); else { tot++; if (right(f, ans[i])) n++; } });
      if (n === tot) m = q.m; else (q.p || []).forEach(([k, v]) => { if (n >= k) m = Math.max(m, v); });
      const f = q.f[0], v = ans[0] || [];
      if (m < q.m && f.t === 'lm' && slip(f, v)) m = 1;
      if (m < q.m && f.tol) { const ok = v.filter(x => f.a.includes(x)).length, bad = v.length - ok; if ((ok === f.a.length && bad === 1 && f.tol !== 2) || (ok === f.a.length - 1 && !bad)) m = Math.max(m, 1); }
    }
    return { m, c: m < q.m && work };
  }
  g.KS2 = { num, words, right, mark, empty, hand };
})(typeof window === 'undefined' ? globalThis : window);
