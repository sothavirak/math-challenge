/* Question generators for the maths challenge.
   Each generator takes (L, t): L = level 0 (P3-4), 1 (P5-6), 2 (Form 1-3); t = tier 0,1,2 (3, 4, 5 points).
   It returns {q, fig, ch:[5 strings], a: index of the right choice, ex}. */
(function (root) {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const lcm = (a, b) => a / gcd(a, b) * b;
  const fr = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; };
  const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const fact = n => n <= 1 ? 1 : n * fact(n - 1);
  const NAMES = ['Aina', 'Ben', 'Chen', 'Devi', 'Ethan', 'Farah', 'Ganesh', 'Hana', 'Irfan', 'Jia Yi', 'Kumar', 'Lina', 'Mei', 'Nabil', 'Priya', 'Ravi', 'Siti', 'Wei', 'Zara', 'Amir'];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const rm = x => 'RM' + (Math.round(x * 100) / 100).toFixed(2);
  const tm = m => { m = ((m % 1440) + 1440) % 1440; let h = Math.floor(m / 60), mm = m % 60; const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return h + ':' + String(mm).padStart(2, '0') + ' ' + ap; };
  const dur = m => { const h = Math.floor(m / 60), mm = m % 60; return (h ? h + ' h ' : '') + (mm || !h ? mm + ' min' : '').trim(); };

  /* number answer: 4 distinct wrong values, sorted like a real contest paper */
  function N(q, ans, wrong, ex, fig, fmt) {
    fmt = fmt || String;
    if (!Number.isFinite(ans)) throw new Error('bad answer');
    const seen = new Set([fmt(ans)]), out = [];
    for (const w of shuf(wrong || [])) {
      if (out.length >= 4) break;
      if (!Number.isFinite(w) || (ans >= 0 && w < 0)) continue;
      const s = fmt(w); if (seen.has(s)) continue; seen.add(s); out.push(w);
    }
    let k = 1;
    while (out.length < 4) {
      if (k > 60) throw new Error('no distractors');
      const step = Number.isInteger(ans) ? k : k / 10;
      for (const w of [ans + step, ans - step]) {
        if (out.length >= 4 || (ans >= 0 && w < 0)) continue;
        const s = fmt(w); if (!seen.has(s)) { seen.add(s); out.push(w); }
      }
      k++;
    }
    const all = [ans, ...out].sort((x, y) => x - y);
    return { q, fig: fig || '', ch: all.map(fmt), a: all.indexOf(ans), ex };
  }
  /* text answer: needs 4+ distinct wrong strings */
  function T(q, ans, wrong, ex, fig, keep) {
    const w = shuf([...new Set(wrong.filter(x => x !== ans))]).slice(0, 4);
    const all = keep ? keep.filter(x => x === ans || w.includes(x)) : shuf([ans, ...w]);
    return { q, fig: fig || '', ch: all, a: all.indexOf(ans), ex };
  }
  /* fraction answer, wrongs must differ in value */
  function F(q, n, d, wrongs, ex, fig) {
    const val = n / d, seen = new Set([fr(n, d)]), out = [];
    for (const [a, b] of shuf(wrongs)) {
      if (out.length >= 4 || b <= 0 || a < 0) continue;
      const s = fr(a, b); if (seen.has(s) || Math.abs(a / b - val) < 1e-9) continue; seen.add(s); out.push([a, b]);
    }
    let k = 1;
    if (!(d > 0) || !(n >= 0)) throw new Error('bad fraction');
    while (out.length < 4) { if (k > 60) throw new Error('no fr'); for (const [a, b] of [[n, d + k], [n + k, d]]) { const s = fr(a, b); if (out.length < 4 && !seen.has(s) && Math.abs(a / b - val) > 1e-9) { seen.add(s); out.push([a, b]); } } k++; }
    const all = [[n, d], ...out].sort((x, y) => x[0] / x[1] - y[0] / y[1]);
    const ch = all.map(([a, b]) => fr(a, b));
    return { q, fig: fig || '', ch, a: ch.indexOf(fr(n, d)), ex };
  }
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" class="qf" role="img">${body}</svg>`;
  const lab = (x, y, s, cls) => `<text x="${x}" y="${y}" class="${cls || 'fl'}" text-anchor="middle" dominant-baseline="middle">${s}</text>`;

  const G = {};

  /* ---------- Number & arithmetic ---------- */
  G.num = [
    (L, t) => {
      if (L === 0) {
        const a = R(20, 60 + t * 40), b = R(10, 50), c = R(2, 9), d = R(3, 9);
        if (t === 0) { const ans = a + b - c; return N(`What is ${a} + ${b} − ${c}?`, ans, [a + b + c, a - b + c, ans + 10, ans - 10], `${a} + ${b} = ${a + b}, then − ${c} gives ${ans}.`); }
        if (t === 1) { const ans = c * d + a; return N(`What is ${c} × ${d} + ${a}?`, ans, [c * (d + a), c + d + a, ans + c, ans - d, c * d], `Multiply first: ${c} × ${d} = ${c * d}, then add ${a} to get ${ans}.`); }
        const ans = 100 - c * d + b; return N(`What is 100 − ${c} × ${d} + ${b}?`, ans, [(100 - c) * d + b, 100 - c * d - b, ans + 10, ans - 2, (100 - c * d) * 2], `Multiply first: ${c} × ${d} = ${c * d}. 100 − ${c * d} = ${100 - c * d}, + ${b} = ${ans}.`);
      }
      if (L === 1) {
        const a = R(3, 12), b = R(2, 9), c = R(2, 6), d = R(11, 40);
        if (t === 0) { const ans = (a + b) * c; return N(`What is (${a} + ${b}) × ${c}?`, ans, [a + b * c, a * c + b, ans + c, ans - c], `Brackets first: ${a + b} × ${c} = ${ans}.`); }
        if (t === 1) { const q = c * d; const ans = q / c + a * b; return N(`What is ${q} ÷ ${c} + ${a} × ${b}?`, ans, [(q / c + a) * b, q / (c + a) * b, ans + 1, ans - b, d + a + b], `${q} ÷ ${c} = ${d}, ${a} × ${b} = ${a * b}, total ${ans}.`); }
        const n = R(12, 25); const ans = n * 99; return N(`What is ${n} × 99?`, ans, [n * 100, ans + n, ans - n, n * 98, ans + 10], `${n} × 99 = ${n} × 100 − ${n} = ${n * 100} − ${n} = ${ans}.`);
      }
      if (t === 0) { const a = R(-12, -2), b = R(3, 9), c = R(2, 8); const ans = a * b + c; return N(`What is (${a}) × ${b} + ${c}?`, ans, [-ans, a * (b + c), a + b + c, ans - c * 2, ans + b], `(${a}) × ${b} = ${a * b}; ${a * b} + ${c} = ${ans}.`); }
      if (t === 1) { const a = R(2, 5), b = R(2, 4), c = R(2, 9); const ans = a ** b - c * c; return N(`What is ${a}<sup>${b}</sup> − ${c}<sup>2</sup>?`, ans, [a * b - c * 2, (a - c) ** 2, a ** b - c * 2, ans + 1, a ** b + c * c], `${a}<sup>${b}</sup> = ${a ** b}, ${c}<sup>2</sup> = ${c * c}, difference ${ans}.`); }
      const n = R(2, 6) * 2 + 1; let s = 0; for (let i = 1; i <= n; i++) s += (i % 2 ? i : -i);
      const terms = n <= 9 ? Array.from({ length: n }, (_, i) => i + 1).map((x, i) => (i ? (i % 2 ? ' − ' : ' + ') : '') + x).join('') : null;
      const big = R(5, 25) * 2; const ans2 = big / 2; // 1-2+3-4+...-(big) = -big/2
      return N(`What is 1 − 2 + 3 − 4 + 5 − 6 + … + ${big - 1} − ${big}?`, -ans2, [ans2, -big, big, 0, -ans2 - 1, -ans2 + 1], `Pair them: (1 − 2) + (3 − 4) + … makes ${big / 2} pairs of −1, so the total is −${ans2}.`);
    },
    (L, t) => { // digit puzzles
      if (L === 0) {
        const ds = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, t === 0 ? 3 : 4);
        const big = +ds.slice().sort((a, b) => b - a).join(''), small = +ds.slice().sort((a, b) => a - b).join('');
        if (t < 2) return N(`Using each of the digits ${ds.join(', ')} exactly once, what is the largest number you can make?`, big, [small, +ds.join(''), big - 9, +String(big).split('').reverse().join('') === small ? big - 90 : +String(big).slice(1) + String(big)[0], big - 1], `Put the biggest digits first: ${big}.`);
        return N(`Using each of the digits ${ds.join(', ')} once, make the largest and the smallest number. What is their difference?`, big - small, [big + small, big - small + 10, big - small - 9, big - small + 99], `Largest ${big}, smallest ${small}. ${big} − ${small} = ${big - small}.`);
      }
      if (L === 1) {
        const k = pick([3, 4, 6, 7, 8, 9]), a = R(10, 40), b = a + R(40, 120);
        const ans = Math.floor(b / k) - Math.floor((a - 1) / k);
        return N(`How many numbers from ${a} to ${b} (including both) are multiples of ${k}?`, ans, [ans + 1, ans - 1, Math.floor((b - a) / k) + 2, Math.round(b / k)], `Multiples of ${k} up to ${b}: ${Math.floor(b / k)}. Up to ${a - 1}: ${Math.floor((a - 1) / k)}. Difference: ${ans}.`);
      }
      const d = pick([7, 8, 9, 11, 12]), qn = R(30, 200), r = R(1, d - 1), n = d * qn + r, m = R(2, 5);
      if (t < 2) return N(`What is the remainder when ${n} is divided by ${d}?`, r, [0, (r + 1) % d, (r + d - 1) % d, (r + 2) % d, d - r], `${d} × ${qn} = ${d * qn}, and ${n} − ${d * qn} = ${r}.`);
      const ans = (r * m) % d; return N(`A number leaves remainder ${r} when divided by ${d}. What remainder does ${m} times the number leave when divided by ${d}?`, ans, [r, (r + m) % d, (ans + 1) % d, (ans + d - 1) % d, r * m], `${m} × ${r} = ${r * m}, and ${r * m} divided by ${d} leaves ${ans}.`);
    },
    (L, t) => { // HCF / LCM word problems
      if (L === 0) { const k = pick([2, 3, 4, 5]), n = R(5, 12) * k; return N(`${n} sweets are shared equally among ${k} friends. How many does each get?`, n / k, [n - k, n / k + 1, n / k - 1, n / k + 2, k * 2], `${n} ÷ ${k} = ${n / k}.`); }
      const a = pick([4, 6, 8, 9, 10, 12, 15]), b = pick([6, 8, 10, 14, 15, 18, 20].filter(x => x !== a));
      if (L === 1 || t < 2) { const ans = lcm(a, b); return N(`One bus leaves the station every ${a} minutes and another every ${b} minutes. They both leave at 8:00. After how many minutes do they next leave together?`, ans, [a * b === ans ? ans + a : a * b, a + b, ans / 2, gcd(a, b), ans + gcd(a, b)], `The lowest common multiple of ${a} and ${b} is ${ans}.`); }
      const g = R(3, 9), x = g * R(3, 8), y = g * R(4, 9); const ans = gcd(x, y);
      return N(`A ${x} cm by ${y} cm sheet is cut into equal squares with no paper left over. What is the largest possible side of a square, in cm?`, ans, [ans / 2, ans * 2, gcd(x, y) === g ? g + 1 : g, x - y < 0 ? y - x : x - y, 1], `The highest common factor of ${x} and ${y} is ${ans}.`);
    }
  ];

  /* ---------- Logic & reasoning ---------- */
  G.logic = [
    (L, t) => { // ordering
      const ppl = shuf(NAMES).slice(0, 5); // ppl[0] tallest
      const clues = [];
      for (let i = 0; i < 4; i++) clues.push(Math.random() < .5 ? `${ppl[i]} is taller than ${ppl[i + 1]}.` : `${ppl[i + 1]} is shorter than ${ppl[i]}.`);
      if (L === 2) clues.push(`${ppl[0]} is taller than ${ppl[2]}.`);
      const k = pick(L === 0 ? [0, 2, 4] : [1, 2, 3]);
      const word = ['tallest', 'second tallest', 'in the middle', 'second shortest', 'shortest'][k];
      return T(`Five friends compare heights. ${shuf(clues).join(' ')} Who is ${word}?`, ppl[k], ppl, `Put them in order from tallest: ${ppl.join(', ')}.`, '', NAMES.filter(n => ppl.includes(n)));
    },
    (L, t) => { // balance
      const P = pick([['apples', 'pears', 'plums'], ['books', 'boxes', 'bags'], ['cats', 'dogs', 'rabbits']]);
      const c = 1, b = R(2, 4), a = b * R(2, 3); // weights
      const p1 = a / gcd(a, b), q1 = b / gcd(a, b); // p1 pears? : q1 apples = p1 pears  (q1*a = p1*b)
      if (L === 0) { const n = R(2, 5); return N(`One of the ${P[0]} weighs the same as ${a / b} ${P[1]}. How many ${P[1]} weigh the same as ${n} ${P[0]}?`, n * a / b, [n + a / b, n * a / b + 1, n, a / b, n * a / b - 2], `Each one is ${a / b} ${P[1]}, so ${n} × ${a / b} = ${n * a / b}.`); }
      const n = R(2, 4) * q1; const ans = n * a / c;
      return N(`${q1} ${P[0]} balance ${p1} ${P[1]}. One of the ${P[1]} balances ${b} ${P[2]}. How many ${P[2]} balance ${n} ${P[0]}?`, ans, [n * b, n * p1, ans + b, ans / 2, n * p1 * b / q1 + q1], `One of the ${P[0]} = ${a / b} ${P[1]} = ${a} ${P[2]}. So ${n} × ${a} = ${ans}.`);
    },
    (L, t) => { // days
      const today = R(0, 6);
      if (L === 0) { const k = R(2, 5); return T(`Today is ${DAYS[today]}. What day will it be in ${k} days?`, DAYS[(today + k) % 7], DAYS, `Count ${k} days on from ${DAYS[today]}.`, '', DAYS); }
      if (L === 1) { const x = R(1, 3), y = R(1, 4); const base = (today + x) % 7; return T(`If ${x === 1 ? 'tomorrow' : x === 2 ? 'the day after tomorrow' : 'three days from now'} is ${DAYS[base]}, what day was it ${y} day${y > 1 ? 's' : ''} before yesterday?`, DAYS[((today - 1 - y) % 7 + 7) % 7], DAYS, `Today is ${DAYS[today]}. Yesterday was ${DAYS[(today + 6) % 7]}; go back ${y} more.`, '', DAYS); }
      const k = R(50, 400); return T(`Today is ${DAYS[today]}. What day of the week will it be in ${k} days?`, DAYS[(today + k) % 7], DAYS, `${k} = 7 × ${Math.floor(k / 7)} + ${k % 7}, so move ${k % 7} day(s) on from ${DAYS[today]}.`, '', DAYS);
    },
    (L, t) => { // snail
      const u = R(3, 6), d = R(1, u - 1), h = u + (u - d) * R(2, L === 0 ? 4 : 9) + (L ? R(0, u - d - 1) : 0);
      const ans = Math.ceil((h - u) / (u - d)) + 1;
      return N(`A snail climbs ${u} m up a ${h} m wall each day and slides ${d} m down each night. On which day does it first reach the top?`, ans, [Math.ceil(h / (u - d)), ans - 1, ans + 1, Math.floor(h / u), Math.ceil(h / u) === ans ? ans + 2 : Math.ceil(h / u)], `It gains ${u - d} m a full day. After ${ans - 1} days it is at ${(ans - 1) * (u - d)} m, and on day ${ans} it climbs ${u} m to the top.`);
    },
    (L, t) => { // chickens and cows
      const A = L === 0 ? ['chickens', 'cows', 2, 4] : pick([['chickens', 'cows', 2, 4], ['bicycles', 'tricycles', 2, 3], ['spiders', 'beetles', 8, 6]]);
      const x = R(2, 6 + L * 6), y = R(2, 6 + L * 6), H = x + y, Lg = x * A[2] + y * A[3];
      const ans = y; const thing = A[0] === 'bicycles' ? 'wheels' : 'legs';
      return N(`A farm game has some ${A[0]} and some ${A[1]}: ${H} in total, with ${Lg} ${thing} altogether. How many ${A[1]} are there?`, ans, [x, ans + 1, ans - 1, H - ans + 2, Math.round(Lg / A[3])], A[3] > A[2] ? `If all ${H} were ${A[0]}: ${H * A[2]} ${thing}. The extra ${Lg - H * A[2]} come ${A[3] - A[2]} at a time from ${A[1]}, so there are ${ans}.` : `If all ${H} were ${A[1]}: ${H * A[3]} ${thing}. The extra ${Lg - H * A[3]} come ${A[2] - A[3]} at a time from ${A[0]}, so there are ${x} ${A[0]} and ${ans} ${A[1]}.`);
    }
  ];

  /* ---------- Geometry & spatial ---------- */
  G.geo = [
    (L, t) => { // rectangles, L-shapes
      if (L === 0 && t < 2) {
        const w = R(3, 12), h = R(2, 9), sc = Math.min(200 / w, 120 / h);
        const fig = svg(280, 170, `<rect x="${140 - w * sc / 2}" y="${85 - h * sc / 2}" width="${w * sc}" height="${h * sc}" class="fs"/>${lab(140, 85 + h * sc / 2 + 14, w + ' cm')}${lab(140 - w * sc / 2 - 22, 85, h + ' cm')}`);
        if (t === 0) return N('What is the perimeter of this rectangle?', 2 * (w + h), [w * h, w + h, 2 * w + h, 4 * w], `2 × (${w} + ${h}) = ${2 * (w + h)} cm.`, fig, x => x + ' cm');
        return N('What is the area of this rectangle?', w * h, [2 * (w + h), w + h, w * h + w, w * h - h], `${w} × ${h} = ${w * h} cm².`, fig, x => x + ' cm²');
      }
      const W = R(8, 14), H = R(6, 11), w = R(2, W - 4), h = R(2, H - 3), sc = Math.min(220 / W, 140 / H);
      const X = x => 30 + x * sc, Y = y => 15 + y * sc;
      const pts = [[0, 0], [W - w, 0], [W - w, h], [W, h], [W, H], [0, H]].map(([x, y]) => X(x) + ',' + Y(y)).join(' ');
      const fig = svg(290, 190, `<polygon points="${pts}" class="fs"/>${lab((X(0) + X(W)) / 2, Y(H) + 14, W + ' cm')}${lab(X(0) - 18, (Y(0) + Y(H)) / 2, H + ' cm')}${lab((X(W - w) + X(W)) / 2, Y(h) - 12, w + ' cm')}${lab(X(W - w) - 18, (Y(0) + Y(h)) / 2, h + ' cm')}`);
      if (t === 0 || (L === 0)) return N('A corner is cut from a rectangle. What is the perimeter of the shape?', 2 * (W + H), [2 * (W + H) - 2 * w, 2 * (W + H) + 2 * h, W * H - w * h, 2 * (W + H) - w - h], `Push the notch edges out and you get the full ${W} × ${H} rectangle: 2 × (${W} + ${H}) = ${2 * (W + H)} cm.`, fig, x => x + ' cm');
      return N('A corner is cut from a rectangle. What is the area of the shape?', W * H - w * h, [W * H, W * H - w - h, 2 * (W + H), W * H - w * h + w], `${W} × ${H} − ${w} × ${h} = ${W * H} − ${w * h} = ${W * H - w * h} cm².`, fig, x => x + ' cm²');
    },
    (L, t) => { // polyomino on a grid
      const k = 5 + L * 2 + t, cells = new Set(['0,0']);
      while (cells.size < k) { const [x, y] = pick([...cells]).split(',').map(Number); const [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); const nx = x + dx, ny = y + dy; if (Math.abs(nx) < 3 && Math.abs(ny) < 3) cells.add(nx + ',' + ny); }
      const arr = [...cells].map(s => s.split(',').map(Number)), mx = Math.min(...arr.map(c => c[0])), my = Math.min(...arr.map(c => c[1]));
      const cw = Math.max(...arr.map(c => c[0])) - mx + 1, ch = Math.max(...arr.map(c => c[1])) - my + 1;
      let per = 0; for (const [x, y] of arr) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has((x + dx) + ',' + (y + dy))) per++;
      const s = 30, ox = 140 - cw * s / 2, oy = 90 - ch * s / 2;
      let g = ''; for (let i = 0; i <= cw; i++) g += `<line x1="${ox + i * s}" y1="${oy}" x2="${ox + i * s}" y2="${oy + ch * s}" class="fg"/>`; for (let j = 0; j <= ch; j++) g += `<line x1="${ox}" y1="${oy + j * s}" x2="${ox + cw * s}" y2="${oy + j * s}" class="fg"/>`;
      g += arr.map(([x, y]) => `<rect x="${ox + (x - mx) * s}" y="${oy + (y - my) * s}" width="${s}" height="${s}" class="fc"/>`).join('');
      const fig = svg(280, 180, g);
      if (L === 0) return N('Each small square has sides of 1 cm. What is the perimeter of the shaded shape?', per, [k, per + 2, per - 2, 4 * k, per + 1], `Count the outside edges all round: ${per} cm.`, fig, x => x + ' cm');
      if (L === 1 && t < 2) return N('How many more small squares must be shaded to fill the dotted rectangle around the shape?', cw * ch - k, [k, cw * ch, cw * ch - k + 1, cw * ch - k - 1, 2 * (cw + ch)], `The rectangle is ${cw} × ${ch} = ${cw * ch} squares, ${k} are shaded, so ${cw * ch - k} more.`, fig);
      return N('Each small square has sides of 2 cm. What is the perimeter of the shaded shape?', per * 2, [per, k * 4, per * 2 + 4, per * 2 - 4, k * 8], `The outline has ${per} edges of 2 cm: ${per * 2} cm.`, fig, x => x + ' cm');
    },
    (L, t) => { // angles
      if (L === 0) {
        const h = R(1, 11), m = t === 0 ? 0 : pick([0, 30]); let a = Math.abs(30 * h + m / 2 - 6 * m); a = Math.min(a, 360 - a);
        const ang = (deg, r) => [100 + r * Math.sin(deg * Math.PI / 180), 90 - r * Math.cos(deg * Math.PI / 180)];
        const [hx, hy] = ang(30 * h + m / 2, 40), [mx, my] = ang(6 * m, 62);
        let ticks = ''; for (let i = 0; i < 12; i++) { const [x1, y1] = ang(i * 30, 70), [x2, y2] = ang(i * 30, 78); ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="fl2"/>`; }
        const fig = svg(200, 180, `<circle cx="100" cy="90" r="82" class="fs"/>${ticks}<line x1="100" y1="90" x2="${hx}" y2="${hy}" class="hand"/><line x1="100" y1="90" x2="${mx}" y2="${my}" class="hand2"/>`);
        return N(`What is the smaller angle between the hands at ${h}:${m ? '30' : '00'}?`, a, [a + 30, Math.abs(a - 30), 360 - a, a + 15, 90], `The hour marks are 30° apart. ${m ? 'At half past, the hour hand is halfway between marks. ' : ''}The angle is ${a}°.`, fig, x => x + '°');
      }
      if (L === 1 || t === 0) {
        const A = R(30, 85), B = R(30, 150 - A), Cg = 180 - A - B;
        const rad = x => x * Math.PI / 180, AC = Math.sin(rad(B)) / Math.sin(rad(Cg));
        const pts = [[0, 0], [1, 0], [AC * Math.cos(rad(A)), -AC * Math.sin(rad(A))]];
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
        const sc = Math.min(220 / (maxx - minx), 130 / (maxy - miny)); const P = pts.map(([x, y]) => [30 + (x - minx) * sc, 20 + (y - miny) * sc]);
        const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
        const lb = (p, s) => lab(p[0] + (cx - p[0]) * .3, p[1] + (cy - p[1]) * .3, s);
        const fig = svg(280, 170, `<polygon points="${P.map(p => p.join(',')).join(' ')}" class="fs"/>${lb(P[0], A + '°')}${lb(P[1], B + '°')}${lb(P[2], '?')}`);
        return N('What is the missing angle in the triangle?', Cg, [360 - A - B, 180 - A, 180 - B, 90 - Cg > 0 ? 90 - Cg : Cg + 20, Cg + 10], `Angles in a triangle add to 180°: 180 − ${A} − ${B} = ${Cg}°.`, fig, x => x + '°');
      }
      if (t === 1) { const top = R(10, 70) * 2; const ans = (180 - top) / 2; return N(`An isosceles triangle has a top angle of ${top}°. What is each of the two equal base angles?`, ans, [180 - top, top / 2, ans + 10, 90 - top / 2 + 10, 180 - ans], `(180 − ${top}) ÷ 2 = ${ans}°.`); }
      const n = pick([5, 6, 8, 9, 10, 12]), names = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon (9 sides)', 10: 'decagon (10 sides)', 12: 'dodecagon (12 sides)' };
      return N(`What is each interior angle of a regular ${names[n]}?`, 180 * (n - 2) / n, [360 / n, 180 * (n - 2), 180 - 360 / n + 10, 180 * n / (n + 2)].map(Math.round), `Interior angles add to (${n} − 2) × 180 = ${180 * (n - 2)}°, so each is ${180 * (n - 2) / n}°.`, '', x => x + '°');
    },
    (L, t) => { // cubes
      if (L === 0) { const a = R(2, 5), b = R(2, 4), c = R(2, 3 + t); return N(`A box is filled with small cubes: ${a} along, ${b} across and ${c} high. How many cubes are there?`, a * b * c, [a + b + c, a * b + c, a * b * (c - 1), 2 * (a * b + b * c + a * c), a * b * c + a], `${a} × ${b} × ${c} = ${a * b * c}.`); }
      const n = R(3, L === 1 ? 4 : 6), k = L === 1 ? pick([3, 2]) : pick([2, 1, 0]);
      const v = { 3: 8, 2: 12 * (n - 2), 1: 6 * (n - 2) ** 2, 0: (n - 2) ** 3 };
      const word = ['no faces', 'exactly one face', 'exactly two faces', 'exactly three faces'][k];
      return N(`A big ${n}×${n}×${n} cube is painted on the outside, then cut into ${n ** 3} small cubes. How many small cubes have ${word} painted?`, v[k], [v[0], v[1], v[2], v[3], n ** 3, 6 * n, 12 * n].filter(x => x !== v[k]), `Corners have 3 painted faces (8), edges 2 (12 × ${n - 2}), faces 1 (6 × ${(n - 2) ** 2}), the inside none (${(n - 2) ** 3}).`);
    },
    (L, t) => { // squares in a row / squares in a grid
      if (L === 0) { const n = R(3, 6 + t), s = R(2, 5); return N(`${n} squares, each with sides of ${s} cm, are placed side by side in a row to make a long rectangle. What is its perimeter?`, 2 * (n * s + s), [4 * s * n, n * s + s, 2 * n * s, 2 * (n * s + s) + 2 * s], `The rectangle is ${n * s} cm by ${s} cm: 2 × (${n * s} + ${s}) = ${2 * (n * s + s)} cm.`, '', x => x + ' cm'); }
      const n = R(3, L === 1 ? 4 : 6); let s = 0; for (let i = 1; i <= n; i++) s += i * i;
      let g = ''; const z = 26, o = 140 - n * z / 2; for (let i = 0; i <= n; i++) g += `<line x1="${o + i * z}" y1="${85 - n * z / 2}" x2="${o + i * z}" y2="${85 + n * z / 2}" class="fl2"/><line x1="${o}" y1="${85 - n * z / 2 + i * z}" x2="${o + n * z}" y2="${85 - n * z / 2 + i * z}" class="fl2"/>`;
      return N(`How many squares of any size can you find in this ${n} × ${n} grid?`, s, [n * n, n * n + 1, s - 1, s + n, 2 * n * n], `Add 1×1, 2×2, … squares: ${Array.from({ length: n }, (_, i) => (n - i) ** 2).join(' + ')} = ${s}.`, svg(280, 170, g));
    }
  ];

  /* ---------- Patterns & sequences ---------- */
  G.pat = [
    (L, t) => { // next term
      let seq, ans, how;
      if (L === 0) { const a = R(1, 20), d = R(2, 9) * (t === 2 ? -1 : 1), st = t === 2 ? a + 60 : a; seq = [0, 1, 2, 3, 4].map(i => st + d * i); ans = st + 5 * d; how = `Each time ${d > 0 ? 'add ' + d : 'subtract ' + (-d)}.`; }
      else if (L === 1) { const f = pick(['grow', 'double', 'alt']); const a = R(1, 9);
        if (f === 'grow') { seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + i); ans = seq.pop(); how = 'The gaps grow by 1 each time.'; }
        else if (f === 'double') { seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] * 2); ans = seq.pop(); how = 'Each number is double the one before.'; }
        else { const p = R(3, 9), q = R(1, p - 1); seq = [a * 5 + 10]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? p : -q)); ans = seq.pop(); how = `Add ${p}, subtract ${q}, and repeat.`; } }
      else { const f = pick(['sq', 'tri', 'fib', 'x3']);
        if (f === 'sq') { const o = R(-3, 5); seq = [1, 2, 3, 4, 5, 6].map(n => n * n + o); ans = seq.pop(); how = `Square numbers ${o >= 0 ? 'plus ' + o : 'minus ' + (-o)}.`; }
        else if (f === 'tri') { seq = [1, 2, 3, 4, 5, 6].map(n => n * (n + 1) / 2 * 2); ans = seq.pop(); how = 'Twice the triangular numbers: the gaps go 4, 6, 8, 10…'; }
        else if (f === 'fib') { seq = [R(1, 4), R(2, 6)]; while (seq.length < 7) seq.push(seq[seq.length - 1] + seq[seq.length - 2]); ans = seq.pop(); how = 'Each number is the sum of the two before it.'; }
        else { seq = [R(1, 4)]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] * 3 - 1); ans = seq.pop(); how = 'Multiply by 3, then subtract 1.'; } }
      const last = seq[seq.length - 1], gap = last - seq[seq.length - 2];
      return N(`What number comes next? ${seq.join(', ')}, ?`, ans, [last + gap, ans + 1, ans - 1, ans + gap, last * 2, ans + 2], how);
    },
    (L, t) => { // nth term
      const a = R(1, 9), d = R(2, 7), n = L === 0 ? R(8, 12) : L === 1 ? pick([20, 25, 30, 50]) : pick([50, 75, 100, 120]);
      const seq = [0, 1, 2, 3].map(i => a + d * i).join(', ');
      return N(`The pattern ${seq}, … keeps going. What is the ${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : 'th'} number?`, a + d * (n - 1), [a + d * n, d * n, a * n, a + d * (n - 2), d * n - a], `Start at ${a} and add ${d} a total of ${n - 1} times: ${a} + ${d} × ${n - 1} = ${a + d * (n - 1)}.`);
    },
    (L, t) => { // repeating symbols
      const S = ['●', '▲', '■', '★', '◆'], p = R(3, Math.min(5, 3 + L + t)), pat = shuf(S).slice(0, p);
      if (p >= 3 && Math.random() < .5) pat.splice(R(1, p - 1), 0, pat[0]);
      const len = pat.length, n = L === 0 ? R(12, 30) : L === 1 ? R(40, 100) : R(150, 2026);
      const ans = pat[(n - 1) % len];
      return T(`The pattern <span class="sym">${pat.join(' ')}</span> repeats again and again: <span class="sym">${pat.concat(pat).join(' ')} …</span> What is shape number ${n}?`, ans, S, `The pattern is ${len} long. ${n} ÷ ${len} leaves ${(n - 1) % len + 1}, so it is shape ${(n - 1) % len + 1} of the pattern.`, '', S);
    },
    (L, t) => { // matchsticks
      const kind = L === 0 ? 'sq' : pick(['sq', 'tri', 'dbl']);
      const f = { sq: n => 3 * n + 1, tri: n => 2 * n + 1, dbl: n => 5 * n + 2 }[kind];
      const name = { sq: 'squares in a row', tri: 'triangles in a row (pointing up and down)', dbl: 'squares in two rows (a 2-high strip)' }[kind];
      let g = '', z = 30; const show = 3;
      if (kind === 'sq') { for (let i = 0; i <= show; i++) g += `<line x1="${60 + i * z}" y1="60" x2="${60 + i * z}" y2="90" class="stick"/>`; for (let i = 0; i < show; i++) g += `<line x1="${60 + i * z}" y1="60" x2="${90 + i * z}" y2="60" class="stick"/><line x1="${60 + i * z}" y1="90" x2="${90 + i * z}" y2="90" class="stick"/>`; }
      else if (kind === 'dbl') { for (let i = 0; i <= show; i++) g += `<line x1="${60 + i * z}" y1="45" x2="${60 + i * z}" y2="105" class="stick"/>`; for (let i = 0; i < show; i++) for (const y of [45, 75, 105]) g += `<line x1="${60 + i * z}" y1="${y}" x2="${90 + i * z}" y2="${y}" class="stick"/>`; }
      else { for (let i = 0; i < 4; i++) g += `<line x1="${60 + i * 15}" y1="${i % 2 ? 60 : 90}" x2="${75 + i * 15}" y2="${i % 2 ? 90 : 60}" class="stick"/>`; g += `<line x1="60" y1="90" x2="120" y2="90" class="stick"/><line x1="75" y1="60" x2="105" y2="60" class="stick"/><line x1="120" y1="90" x2="135" y2="60" class="stick"/><line x1="105" y1="60" x2="135" y2="60" class="stick"/>`; }
      const fig = svg(220, 150, g + lab(110, 130, kind === 'tri' ? '5 triangles' : show + (kind === 'dbl' ? ' columns' : ' squares')));
      if (L === 2 && t === 2) { const n = R(15, 40); return N(`Matchsticks make ${name}, like the picture. Using ${f(n)} matchsticks, how many ${kind === 'tri' ? 'triangles' : kind === 'dbl' ? 'columns' : 'squares'} are made?`, n, [n + 1, n - 1, Math.floor(f(n) / 4), Math.floor(f(n) / 3)], `Each new one adds ${kind === 'sq' ? 3 : kind === 'tri' ? 2 : 5} sticks to a start of ${f(0)}: (${f(n)} − ${f(0)}) ÷ ${kind === 'sq' ? 3 : kind === 'tri' ? 2 : 5} = ${n}.`, fig); }
      const n = L === 0 ? R(5, 9) : R(10, 30);
      return N(`Matchsticks make ${name}, like the picture. How many matchsticks are needed for ${n} ${kind === 'tri' ? 'triangles' : kind === 'dbl' ? 'columns' : 'squares'}?`, f(n), [f(n) + 1, f(n) - 1, kind === 'sq' ? 4 * n : 3 * n, f(n) + (kind === 'sq' ? 3 : 2)], `The first uses ${f(1)}; each one after adds ${f(2) - f(1)}: ${f(1)} + ${f(2) - f(1)} × ${n - 1} = ${f(n)}.`, fig);
    },
    (L, t) => { // last digits
      if (L === 0) { const a = R(11, 99), b = R(2, 9); return N(`What is the last digit of ${a} × ${b}?`, (a * b) % 10, [a % 10, b, (a % 10 + b) % 10, ((a * b) % 10 + 1) % 10, ((a * b) % 10 + 5) % 10], `Only the last digits matter: ${a % 10} × ${b} = ${(a % 10) * b}, last digit ${(a * b) % 10}.`); }
      const b = pick([2, 3, 7, 8]), n = L === 1 ? R(5, 12) : R(20, 2026); let r = 1; for (let i = 0; i < n; i++) r = r * b % 10;
      const cyc = []; let x = b % 10; while (!cyc.includes(x)) { cyc.push(x); x = x * b % 10; }
      return N(`What is the last digit of ${b}<sup>${n}</sup>?`, r, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== r), `Last digits of powers of ${b} repeat: ${cyc.join(', ')}. ${n} is position ${(n - 1) % cyc.length + 1} in that cycle, so ${r}.`);
    }
  ];

  /* ---------- Counting & combinations ---------- */
  G.count = [
    (L, t) => { // outfits
      const a = R(2, 5), b = R(2, 4), c = R(2, 3);
      if (L === 0) return N(`${pick(NAMES)} has ${a} T-shirts and ${b} pairs of shorts. How many different outfits of one T-shirt and one pair of shorts can be made?`, a * b, [a + b, a * b + 1, 2 * (a + b), a * b - 1], `Each of the ${a} T-shirts goes with ${b} shorts: ${a} × ${b} = ${a * b}.`);
      if (L === 1) return N(`A café sells ${a} drinks, ${b} sandwiches and ${c} desserts. A meal is one of each. How many different meals are there?`, a * b * c, [a + b + c, a * b + c, a * b * c + a, a * b * c - c, 2 * a * b], `${a} × ${b} × ${c} = ${a * b * c}.`);
      return N(`There are ${a + 1} shirts, ${b + 1} trousers and ${c} caps. The red shirt must not be worn with the green trousers. How many outfits of one shirt, one pair of trousers and one cap are possible?`, (a + 1) * (b + 1) * c - c, [(a + 1) * (b + 1) * c, (a + 1) * (b + 1) * c - 1, (a + 1) * (b + 1), (a + 1) * (b + 1) * c - 2 * c], `All outfits: ${(a + 1) * (b + 1) * c}. Remove the ${c} that pair red with green: ${(a + 1) * (b + 1) * c - c}.`);
    },
    (L, t) => { // handshakes
      if (L === 2 && t > 0) { const n = R(8, 20), h = n * (n - 1) / 2; return N(`At a party everyone shook hands with everyone else exactly once. There were ${h} handshakes. How many people were at the party?`, n, [n - 1, n + 1, Math.round(Math.sqrt(h)), Math.round(h / 2), n + 2].filter(x => x > 0), `n people make n × (n − 1) ÷ 2 handshakes. ${n} × ${n - 1} ÷ 2 = ${h}.`); }
      const n = L === 0 ? R(3, 6) : R(6, 12), h = n * (n - 1) / 2;
      return N(`${n} friends meet and each one shakes hands with every other friend once. How many handshakes are there?`, h, [n * (n - 1), n * n, h + n, h - 1, n], `Each of ${n} shakes ${n - 1} hands, but that counts each handshake twice: ${n} × ${n - 1} ÷ 2 = ${h}.`);
    },
    (L, t) => { // arrangements
      if (L === 0) { const n = t === 2 ? 4 : 3, nm = shuf(NAMES).slice(0, n); return N(`In how many different orders can ${nm.slice(0, -1).join(', ')} and ${nm[n - 1]} stand in a line?`, fact(n), [n, n * 2, n * n, fact(n) + 2, fact(n) - 2], `${n} choices for first, ${n - 1} for second, …: ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${fact(n)}.`); }
      if (L === 1) {
        const zero = t > 0; const ds = zero ? [0, ...shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)] : shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const ans = zero ? 3 * 3 * 2 : 4 * 3 * 2;
        return N(`How many different 3-digit numbers can be made from the digits ${ds.sort((a, b) => a - b).join(', ')} if no digit is used twice?`, ans, [24, 18, 64, 12, 27, 48].filter(x => x !== ans), zero ? 'The first digit cannot be 0: 3 choices, then 3, then 2: 18.' : '4 × 3 × 2 = 24.');
      }
      const w = pick([['LEVEL', 30], ['ROTOR', 30], ['APPLE', 60], ['KAYAK', 30], ['BANANA', 60], ['PAPAYA', 60], ['DURIAN', 720], ['DADDY', 20]]);
      const rep = {}; for (const c of w[0]) rep[c] = (rep[c] || 0) + 1;
      return N(`How many different ways can the letters of the word ${w[0]} be arranged in a row?`, w[1], [fact(w[0].length), fact(w[0].length) / 2, w[1] * 2, w[1] / 2, w[0].length ** 2].filter(x => x !== w[1]), `${w[0].length}! = ${fact(w[0].length)}, divided by the repeats (${Object.entries(rep).filter(([, v]) => v > 1).map(([k, v]) => k + ' ×' + v).join(', ') || 'none'}) gives ${w[1]}.`);
    },
    (L, t) => { // grid paths
      const m = L === 0 ? 2 : L === 1 ? R(2, 3) : R(3, 5), n = L === 0 ? R(1, 2) : L === 1 ? R(2, 3) : R(3, 4), ans = C(m + n, n);
      const z = 34, o = 140 - m * z / 2, oy = 85 - n * z / 2; let g = '';
      for (let i = 0; i <= m; i++) g += `<line x1="${o + i * z}" y1="${oy}" x2="${o + i * z}" y2="${oy + n * z}" class="fl2"/>`; for (let j = 0; j <= n; j++) g += `<line x1="${o}" y1="${oy + j * z}" x2="${o + m * z}" y2="${oy + j * z}" class="fl2"/>`;
      g += `<circle cx="${o}" cy="${oy + n * z}" r="7" class="dotA"/><circle cx="${o + m * z}" cy="${oy}" r="7" class="dotB"/>${lab(o - 16, oy + n * z + 4, 'A')}${lab(o + m * z + 16, oy - 4, 'B')}`;
      return N(`A beetle walks along the lines from A to B, only moving right or up. How many different routes are there?`, ans, [m * n, m + n, ans + 2, ans - 1, 2 ** (m + n - 1)].filter(x => x !== ans), `Every route has ${m} rights and ${n} ups in some order: ${ans} ways.`, svg(280, 170, g));
    },
    (L, t) => { // counting numbers
      if (L === 0) { const N0 = R(3, 9) * 10 + R(0, 9), k = pick([2, 5, 10, 3]); return N(`How many numbers from 1 to ${N0} are multiples of ${k}?`, Math.floor(N0 / k), [Math.floor(N0 / k) + 1, Math.floor(N0 / k) - 1, Math.ceil(N0 / k) + 1, k], `${N0} ÷ ${k} = ${Math.floor(N0 / k)} remainder ${N0 % k}.`); }
      if (L === 1) { const n = R(1, 9); const ans = 20; return N(`How many times is the digit ${n} written when you write all the numbers from 1 to 100?`, ans, [10, 11, 19, 21, 9], `${n} appears 10 times as a units digit and 10 times as a tens digit: 20.`); }
      const N0 = R(5, 20) * 10, a = pick([2, 3, 4]), b = pick([5, 6, 7].filter(x => x !== a * 2)); const ans = Math.floor(N0 / a) + Math.floor(N0 / b) - Math.floor(N0 / lcm(a, b));
      return N(`How many numbers from 1 to ${N0} are divisible by ${a} or by ${b} (or both)?`, ans, [Math.floor(N0 / a) + Math.floor(N0 / b), ans - 1, ans + 1, Math.floor(N0 / lcm(a, b)), N0 - ans], `${Math.floor(N0 / a)} + ${Math.floor(N0 / b)} − ${Math.floor(N0 / lcm(a, b))} (counted twice) = ${ans}.`);
    },
    (L, t) => { // page digits
      const n = L === 0 ? R(12, 40) : L === 1 ? R(50, 99) : R(110, 300);
      const ans = n <= 9 ? n : n <= 99 ? 9 + 2 * (n - 9) : 189 + 3 * (n - 99);
      return N(`A book has ${n} pages, numbered 1, 2, 3, … ${n}. How many digits are printed altogether?`, ans, [2 * n, n, ans + 9, ans - 9, 3 * n].filter(x => x !== ans), `1–9 use 9 digits${n > 9 ? `, 10–${Math.min(n, 99)} use ${2 * (Math.min(n, 99) - 9)}` : ''}${n > 99 ? `, 100–${n} use ${3 * (n - 99)}` : ''}: ${ans}.`);
    }
  ];

  /* ---------- Measurement, time & money ---------- */
  G.meas = [
    (L, t) => { // time end
      const step = L === 0 ? 15 : 5, s = (L === 2 ? R(9, 21) : R(8, 16)) * 60 + R(0, 11) * (L === 0 ? 0 : 5) + (L === 0 ? pick([0, 30]) : 0);
      const d = L === 0 ? R(2, 8) * 15 : R(50, 200 + L * 100);
      const dd = Math.round(d / step) * step;
      return N(`A ${pick(['movie', 'football match', 'school trip', 'concert'])} starts at ${tm(s)} and lasts ${dur(dd)}. What time does it end?`, s + dd, [s + dd + 10, s + dd - 10, s + dd + 60, s + dd - 60, s + Math.floor(dd / 60) * 100 % 1440], `${tm(s)} + ${dur(dd)} = ${tm(s + dd)}.`, '', tm);
    },
    (L, t) => { // elapsed time
      const s = R(6, 14) * 60 + R(0, 11) * 5, d = L === 0 ? R(2, 12) * 15 : R(70, 400);
      const opts = [d + 10, d - 10, d + 60, d - 60, d + 40, d - 40].filter(x => x > 0);
      return N(`A train leaves at ${tm(s)} and arrives at ${tm(s + d)}. How long is the journey?`, d, opts, `From ${tm(s)} to ${tm(s + d)} is ${dur(d)}.`, '', dur);
    },
    (L, t) => { // money change
      if (L === 0) { const n = R(2, 5), p = R(2, 9), note = n * p < 10 ? 10 : n * p < 20 ? 20 : 50; return N(`${pick(NAMES)} buys ${n} notebooks at RM${p} each and pays with a RM${note} note. How much change does ${pick(['she', 'he'])} get?`, note - n * p, [n * p, note - p, note - n - p, note - n * p + p, note - n * p - 1].filter(x => x >= 0), `${n} × RM${p} = RM${n * p}. RM${note} − RM${n * p} = RM${note - n * p}.`, '', x => 'RM' + x); }
      if (L === 1) { const a = R(2, 5), pa = R(3, 19) * 0.1 + R(0, 1), b = R(2, 4), pb = R(10, 59) * 0.1; const cost = Math.round((a * pa + b * pb) * 100) / 100, note = cost < 20 ? 20 : 50; const ans = Math.round((note - cost) * 100) / 100;
        return N(`Pencils cost ${rm(pa)} each and erasers cost ${rm(pb)} each. Mei buys ${a} pencils and ${b} erasers and pays with RM${note}. How much change does she get?`, ans, [ans + 1, ans - 1, ans + 0.5, Math.round((note - a * pa) * 100) / 100, ans - 0.1].filter(x => x >= 0), `Cost: ${a} × ${rm(pa)} + ${b} × ${rm(pb)} = ${rm(cost)}. Change: ${rm(ans)}.`, '', rm); }
      const p = R(4, 30) * 10, d = pick([10, 15, 20, 25, 30, 40]), d2 = pick([10, 20, 50]);
      if (t < 2) { const ans = p * (100 - d) / 100; return N(`A pair of shoes costs RM${p}. In a sale everything is ${d}% off. What is the sale price?`, ans, [p * d / 100, p - d, ans + 10, ans - 5, p * (100 - d / 2) / 100], `${d}% of RM${p} is RM${p * d / 100}; RM${p} − RM${p * d / 100} = ${rm(ans)}.`, '', rm); }
      const ans = p * (100 - d) / 100 * (100 - d2) / 100; return N(`A bag costs RM${p}. It gets ${d}% off, and then a further ${d2}% off the new price. What is the final price?`, ans, [p * (100 - d - d2) / 100, p * (100 - d) / 100, ans + 5, ans - 5, p - d - d2].filter(x => x > 0), `After ${d}% off: ${rm(p * (100 - d) / 100)}. Then ${d2}% off that: ${rm(ans)}.`, '', rm);
    },
    (L, t) => { // units
      if (L === 0) { const m = R(1, 4), cm = R(5, 95), add = R(20, 95); const ans = m * 100 + cm + add; return N(`A ribbon is ${m} m ${cm} cm long. ${add} cm more is added. How long is it now, in cm?`, ans, [m + cm + add, m * 10 + cm + add, ans + 100, ans - 100, ans + 10], `${m} m ${cm} cm = ${m * 100 + cm} cm, + ${add} = ${ans} cm.`, '', x => x + ' cm'); }
      if (L === 1) { const kg = R(2, 6) + pick([0, .2, .4, .5, .8]), g = R(2, 9) * 50; const ans = Math.round(kg * 1000 - g); return N(`A bag of rice weighs ${kg} kg. ${pick(NAMES)} uses ${g} g. How much rice is left, in grams?`, ans, [Math.round(kg * 100 - g), Math.round(kg * 1000 + g), ans + 100, ans - 100, Math.round((kg - g / 100) * 1000)], `${kg} kg = ${kg * 1000} g; ${kg * 1000} − ${g} = ${ans} g.`, '', x => x + ' g'); }
      const v = pick([40, 48, 60, 72, 80, 90]), mins = pick([15, 20, 30, 40, 45, 50, 75, 90].filter(m => v * m % 60 === 0)), d = v * mins / 60;
      if (t < 2) return N(`A car travels at a steady ${v} km/h. How many minutes does it take to travel ${d} km?`, mins, [mins + 10, mins - 5, Math.round(d / v * 100), mins * 2, 60 - mins === mins ? mins + 15 : 60 - mins].filter(x => x > 0), `${d} ÷ ${v} = ${d / v} h = ${mins} minutes.`, '', x => x + ' min');
      const d1 = 60, v1 = pick([30, 60]), v2 = pick([20, 40, 60, 120].filter(x => x !== v1)); const tt = d1 / v1 + d1 / v2; const ans = Math.round(2 * d1 / tt * 10) / 10;
      return N(`Ravi cycles ${d1} km at ${v1} km/h and then another ${d1} km at ${v2} km/h. What is his average speed for the whole trip?`, ans, [(v1 + v2) / 2, Math.max(v1, v2), Math.min(v1, v2), Math.round(ans + 5), Math.round(ans - 3)], `Total time ${d1 / v1} + ${d1 / v2} = ${tt} h for ${2 * d1} km: ${2 * d1} ÷ ${tt} = ${ans} km/h.`, '', x => x + ' km/h');
    },
    (L, t) => { // calendar
      const months = [['January', 31], ['March', 31], ['April', 30], ['June', 30], ['August', 31], ['October', 31]]; const [mn, len] = pick(months);
      const first = R(0, 6), day = R(10, len);
      if (L < 2) return T(`1 ${mn} is a ${DAYS[first]}. What day of the week is ${day} ${mn}?`, DAYS[(first + day - 1) % 7], DAYS, `${day} − 1 = ${day - 1} days later; ${day - 1} = 7 × ${Math.floor((day - 1) / 7)} + ${(day - 1) % 7}, so move ${(day - 1) % 7} day(s) on.`, '', DAYS);
      const w = R(0, 6); let c = 0; for (let d = 0; d < len; d++) if ((first + d) % 7 === w) c++;
      return N(`${mn} has ${len} days and 1 ${mn} is a ${DAYS[first]}. How many ${DAYS[w]}s are in ${mn}?`, c, [3, 4, 5, 6].filter(x => x !== c), `The first ${len - 28} day(s) of the week from ${DAYS[first]} appear 5 times; the others 4 times.`);
    }
  ];

  /* ---------- Fractions, decimals & ratio ---------- */
  G.frac = [
    (L, t) => { // fraction of amount
      if (L === 0) { const d = t === 2 ? pick([3, 4, 5]) : pick([2, 3, 4, 5]), n = t === 2 ? (d === 4 ? 3 : R(2, d - 1)) : 1, k = R(3, 12), tot = d * k; const ans = n * k; return N(`What is <span class="frx">${n}/${d}</span> of ${tot}?`, ans, [tot - ans, k, tot / n === ans ? ans + 2 : tot * n, ans + d, ans - 1].filter(x => x > 0), `${tot} ÷ ${d} = ${k}${n > 1 ? `, × ${n} = ${ans}` : ''}.`); }
      if (L === 1) { const d = pick([3, 4, 5, 7, 8]), n = pick([...Array(d).keys()].filter(i => i > 1 && gcd(i, d) === 1)), k = R(4, 15), tot = d * k; const ans = tot - n * k; return N(`A class has ${tot} pupils. <span class="frx">${n}/${d}</span> of them walk to school. How many do not walk?`, ans, [n * k, k, ans + k, ans - 1, tot - n].filter(x => x > 0), `${n}/${d} of ${tot} = ${n * k} walk, so ${tot} − ${n * k} = ${ans} do not.`); }
      const a = pick([3, 4, 5]), b = pick([2, 3, 4]), tot = a * b * R(2, 6) * 2; const after1 = tot - tot / a, ans = after1 - after1 / b;
      return N(`Siti had RM${tot}. She spent <span class="frx">1/${a}</span> of it on a book, then <span class="frx">1/${b}</span> of what was left on lunch. How much money is left?`, ans, [tot - tot / a - tot / b, after1, ans + tot / a, tot / a, ans - b].filter(x => x > 0), `After the book: RM${after1}. Lunch: RM${after1 / b}. Left: RM${ans}.`, '', x => 'RM' + x);
    },
    (L, t) => { // shaded grid
      const r = R(2, 3 + L), c = R(3, 4 + L), tot = r * c, k = R(1, tot - 1);
      const s = 28, ox = 140 - c * s / 2, oy = 80 - r * s / 2; const on = new Set(shuf([...Array(tot).keys()]).slice(0, k)); let g = '';
      for (let i = 0; i < tot; i++) g += `<rect x="${ox + (i % c) * s}" y="${oy + Math.floor(i / c) * s}" width="${s}" height="${s}" class="${on.has(i) ? 'fc' : 'fe'}"/>`;
      return F('What fraction of the shape is shaded? (Give it in simplest form.)', k, tot, [[tot - k, tot], [k, tot - k], [1, k], [k, tot + k], [k + 1, tot], [k - 1, tot]], `${k} out of ${tot} squares: ${k}/${tot}${fr(k, tot) !== k + '/' + tot ? ' = ' + fr(k, tot) : ''}.`, svg(280, 160, g));
    },
    (L, t) => { // ratio
      if (L === 0) { const a = R(2, 4), b = R(2, 5), m = R(2, 6); return N(`In a bead pattern there are ${b} blue beads for every ${a} red beads. If there are ${a * m} red beads, how many blue beads are there?`, b * m, [a * m + b, b + m, a * m, b * m + 1, b * (m + 1)], `${a * m} red is ${m} groups of ${a}, so ${m} × ${b} = ${b * m} blue.`); }
      if (L === 1) { const a = R(1, 5), b = R(a + 1, 8), k = R(3, 12) * 2; const tot = (a + b) * k; return N(`RM${tot} is shared between Ali and Ben in the ratio ${a} : ${b}. How much does Ben get?`, b * k, [a * k, tot / 2, b * k + k, tot - a, b * (a + b)], `${a} + ${b} = ${a + b} parts, each RM${k}. Ben gets ${b} × ${k} = RM${b * k}.`, '', x => 'RM' + x); }
      const a = R(2, 5), b = R(a + 1, 7), k = R(3, 9), add = R(2, 6); // boys:girls a:b, then add boys, new ratio
      const bo = a * k, gi = b * k; const g2 = gcd(bo + add, gi);
      return T(`A club has boys and girls in the ratio ${a} : ${b}. There are ${gi} girls. Then ${add} more boys join. What is the new ratio of boys to girls?`, `${(bo + add) / g2} : ${gi / g2}`, [`${a + add} : ${b}`, `${bo} : ${gi + add}`, `${(bo + add)} : ${gi + add}`, `${a} : ${b + add}`, `${(bo + add + 1)} : ${gi}`, `${gi / g2} : ${(bo + add) / g2}`], `${gi} girls means ${k} parts, so ${bo} boys. Now ${bo + add} : ${gi} = ${(bo + add) / g2} : ${gi / g2}.`);
    },
    (L, t) => { // biggest fraction
      let fs = [];
      if (L === 0) { const d = pick([6, 8, 10]); fs = shuf([...Array(d - 1).keys()].map(i => [i + 1, d])).slice(0, 5); }
      else { const seen = new Set(); while (fs.length < 5) { const d = R(3, L === 1 ? 9 : 15), n = R(1, d - 1), v = n / d; const key = v.toFixed(6); if (!seen.has(key)) { seen.add(key); fs.push([n, d]); } } }
      const big = Math.random() < .5; const best = fs.slice().sort((a, b) => (a[0] / a[1] - b[0] / b[1]) * (big ? -1 : 1))[0];
      const ch = fs.map(([n, d]) => n + '/' + d);
      return { q: `Which fraction is the ${big ? 'largest' : 'smallest'}?`, fig: '', ch, a: ch.indexOf(best[0] + '/' + best[1]), ex: `As decimals: ${fs.map(([n, d]) => n + '/' + d + ' ≈ ' + (n / d).toFixed(2)).join(', ')}.` };
    },
    (L, t) => { // decimals & percentages
      if (L === 0) { const a = R(11, 89) / 10, b = R(11, 89) / 10; const ans = Math.round((a + b) * 10) / 10; return N(`What is ${a} + ${b}?`, ans, [ans + 1, ans - 1, Math.round((a + b / 10) * 100) / 100, ans + 0.1, Math.round(ans * 10)].filter(x => x > 0), `Line up the decimal points: ${a} + ${b} = ${ans}.`, '', x => String(Math.round(x * 100) / 100)); }
      const p = pick([10, 20, 25, 40, 50, 75, 15, 30]), n = R(2, 20) * 20; const ans = n * p / 100;
      if (L === 1) return N(`What is ${p}% of ${n}?`, ans, [n / p, ans * 2, ans + 10, n - ans, p].filter(x => x > 0 && x !== ans), `${p}% means ${p}/100: ${n} × ${p} ÷ 100 = ${ans}.`);
      const old = R(2, 10) * 20, rise = pick([10, 20, 25, 40, 50]); const nw = old * (100 + rise) / 100;
      return N(`The price of a ticket went up from RM${old} to RM${nw}. By what percentage did it go up?`, rise, [nw - old, Math.round((nw - old) / nw * 100), rise * 2, rise + 5, 100 - rise].filter(x => x > 0), `It went up RM${nw - old}, and ${nw - old} ÷ ${old} = ${rise / 100} = ${rise}%.`, '', x => x + '%');
    }
  ];

  /* ---------- Algebra & missing numbers ---------- */
  G.alg = [
    (L, t) => { // equations
      if (L === 0) { const x = R(2, 12), a = R(2, 9), b = R(3, 20);
        if (t === 0) return N(`What number goes in the box? □ + ${a} = ${x + a}`, x, [x + a, x + 1, x - 1, x + a * 2, a], `${x + a} − ${a} = ${x}.`);
        if (t === 1) return N(`What number goes in the box? □ × ${a} = ${x * a}`, x, [x * a - a, x + 1, x - 1, a, x + a], `${x * a} ÷ ${a} = ${x}.`);
        return N(`What number goes in the box? ${a} × □ + ${b} = ${a * x + b}`, x, [a * x, x + 1, x - 1, (a * x + b) / a > 0 ? Math.round((a * x + b) / a) + 1 : x + 2, a * x + b - a], `${a * x + b} − ${b} = ${a * x}, then ÷ ${a} = ${x}.`); }
      if (L === 1) { const x = R(3, 20), a = R(2, 9), b = R(2, 25);
        if (t < 2) return N(`Solve: ${a}n − ${b} = ${a * x - b}. What is n?`, x, [x + 1, x - 1, a * x - b + b, Math.round((a * x - 2 * b) / a), x + b].filter(v => v > 0), `Add ${b}: ${a}n = ${a * x}. Divide by ${a}: n = ${x}.`);
        const d = pick([2, 3, 4, 5]), y = d * R(2, 9); return N(`Solve: n ÷ ${d} + ${b} = ${y / d + b}. What is n?`, y, [y / d, y + d, y - d, (y / d + b) * d, y + b], `Subtract ${b}: n ÷ ${d} = ${y / d}, so n = ${y}.`); }
      const x = R(-6, 12), a = R(2, 6), b = R(-5, 7), c = pick([1, 2, 3, 7, 8, 9].filter(v => v !== a)); const d = a * (x + b) - c * x;
      return N(`Solve: ${a}(x ${b < 0 ? '− ' + (-b) : '+ ' + b}) = ${c}x ${d < 0 ? '− ' + (-d) : '+ ' + d}. What is x?`, x, [-x === x ? x + 3 : -x, x + 1, x - 1, x + 2, x - 2], `Expand: ${a}x ${a * b < 0 ? '− ' + (-a * b) : '+ ' + a * b} = ${c}x ${d < 0 ? '− ' + (-d) : '+ ' + d}, so ${a - c}x = ${d - a * b} and x = ${x}.`);
    },
    (L, t) => { // symbols
      const s = ['▲', '■', '●'];
      if (L === 0 || (L === 1 && t < 2)) { const A = R(2, 6 + L * 6), B = R(1, 9 + L * 6); return N(`<span class="sym">${s[0]} + ${s[0]} + ${s[1]}</span> = ${2 * A + B} and <span class="sym">${s[0]} + ${s[1]}</span> = ${A + B}. What is <span class="sym">${s[1]}</span>?`, B, [A, A + B, 2 * A + B - A - B + 1, B + 1, B + 2].filter(x => x > 0), `Take the second sum from the first: ${s[0]} = ${A}. Then ${s[1]} = ${A + B} − ${A} = ${B}.`); }
      const A = R(2, 15), B = R(2, 15), Cc = R(2, 15);
      if (L === 1) return N(`<span class="sym">${s[0]} + ${s[1]}</span> = ${A + B}, <span class="sym">${s[1]} + ${s[2]}</span> = ${B + Cc}, <span class="sym">${s[0]} + ${s[2]}</span> = ${A + Cc}. What is <span class="sym">${s[0]} + ${s[1]} + ${s[2]}</span>?`, A + B + Cc, [2 * (A + B + Cc), A + B + Cc + 1, A + B + Cc - 2, A + B + B + Cc, A + Cc + Cc], `Add all three: every shape appears twice, so the total is ${2 * (A + B + Cc)} ÷ 2 = ${A + B + Cc}.`);
      return N(`<span class="sym">${s[0]} × ${s[1]}</span> = ${A * B}, <span class="sym">${s[1]} × ${s[2]}</span> = ${B * Cc}, <span class="sym">${s[0]} × ${s[2]}</span> = ${A * Cc}. All are positive whole numbers. What is <span class="sym">${s[0]} × ${s[1]} × ${s[2]}</span>?`, A * B * Cc, [A * B * Cc * 2, A * B + Cc, A * B * Cc + A, A * B * B * Cc, A + B + Cc], `Multiply all three: (${s[0]} × ${s[1]} × ${s[2]})² = ${A * B * B * Cc * A * Cc}, whose square root is ${A * B * Cc}.`);
    },
    (L, t) => { // consecutive
      const k = L === 0 ? 3 : L === 1 ? pick([3, 4]) : pick([5, 4]), st = R(4, 30 + L * 40), even = L === 2 && Math.random() < .5, step = even ? 2 : 1, s0 = even ? st * 2 : st;
      let sum = 0; for (let i = 0; i < k; i++) sum += s0 + i * step; const big = s0 + (k - 1) * step;
      return N(`The sum of ${k} consecutive ${even ? 'even numbers' : 'whole numbers'} is ${sum}. What is the largest of them?`, big, [s0, big + 1, Math.round(sum / k), big - step * 2 === s0 ? big + step : big - step * 2, big + step], `The middle is about ${sum} ÷ ${k} = ${sum / k}. They are ${Array.from({ length: k }, (_, i) => s0 + i * step).join(', ')}.`);
    },
    (L, t) => { // ages
      if (L === 0) { const a = R(5, 9), d = R(2, 5), y = R(2, 6), nm = pick(NAMES); return N(`${nm} is ${a}. Her brother is ${d} years older. How old will her brother be in ${y} years?`, a + d + y, [a + y, a + d, a + d + y + 1, a + 2 * y, a + d - y], `Brother now: ${a + d}. In ${y} years: ${a + d + y}.`); }
      if (L === 1) { const b = R(4, 15), d = R(2, 9), s = 2 * b + d; return N(`The ages of two sisters add up to ${s}. The older one is ${d} years older. How old is the younger sister?`, b, [b + d, s / 2, b - 1, b + 1, s - d].filter(x => x !== b || true), `Take away the difference: ${s} − ${d} = ${2 * b}, then halve: ${b}.`); }
      const son = R(4, 12), y = R(2, 12), k = pick([2, 3]); const mum = k * (son + y) - y;
      if (mum - son < 20 || mum - son > 40) { const son2 = 8, y2 = 6, k2 = 2; const mum2 = k2 * (son2 + y2) - y2; return N(`Mum is ${mum2} and her son is ${son2}. In how many years will Mum be exactly ${k2} times as old as her son?`, y2, [y2 + 2, y2 - 2, mum2 - son2, y2 + 4, 1], `${mum2} + ${y2} = ${mum2 + y2} and ${son2} + ${y2} = ${son2 + y2}; ${mum2 + y2} = ${k2} × ${son2 + y2}.`); }
      return N(`Mum is ${mum} and her son is ${son}. In how many years will Mum be exactly ${k} times as old as her son?`, y, [y + 1, y - 1, y + 3, mum - son, Math.round(mum / k) - son].filter(x => x > 0), `In ${y} years: ${mum + y} and ${son + y}; ${mum + y} = ${k} × ${son + y}.`);
    },
    (L, t) => { // evaluate
      if (L < 2) { const n = R(3, 12), a = R(2, 9), b = R(1, 20); return N(`If n = ${n}, what is ${a}n + ${b}?`, a * n + b, [a + n + b, a * (n + b), Number(`${a}${n}`) + b, a * n + b + a, a * n].filter(x => x > 0), `${a} × ${n} + ${b} = ${a * n + b}.`); }
      const a = R(-5, 6) || 2, b = R(-6, 5) || -3; const ans = a * a - 2 * a * b + b;
      return N(`If a = ${a} and b = ${b}, what is a² − 2ab + b?`, ans, [a * a + 2 * a * b + b, -ans, (a - b) ** 2, ans + 2 * b, a * a - a * b + b].filter(x => x !== ans), `a² = ${a * a}, 2ab = ${2 * a * b}, so ${a * a} − (${2 * a * b}) + (${b}) = ${ans}.`);
    }
  ];

  /* ---------- Probability & data ---------- */
  G.prob = [
    (L, t) => { // bag
      const cols = shuf(['red', 'blue', 'green', 'yellow', 'purple']); const n = [R(2, 9), R(2, 9), R(2, 9)];
      if (L === 0) { const nn = shuf([2, 3, 4, 5, 6, 7, 8, 9]); n[0] = nn[0]; n[1] = nn[1]; n[2] = nn[2]; const mx = n.indexOf(Math.max(...n)); const cap = s => s[0].toUpperCase() + s.slice(1);
        return T(`A bag has ${n[0]} ${cols[0]}, ${n[1]} ${cols[1]} and ${n[2]} ${cols[2]} marbles. Without looking, you take one. Which colour are you most likely to get?`, cap(cols[mx]), [cols[0], cols[1], cols[2], cols[3]].map(cap).concat(['All are equally likely']), `${cap(cols[mx])} has the most marbles (${n[mx]}).`); }
      const tot = n[0] + n[1] + n[2];
      if (L === 1) return F(`A bag has ${n[0]} ${cols[0]}, ${n[1]} ${cols[1]} and ${n[2]} ${cols[2]} marbles. What is the probability of picking a ${cols[0]} marble?`, n[0], tot, [[n[0], tot - n[0]], [1, 3], [n[1], tot], [n[0] + 1, tot], [tot - n[0], tot], [1, n[0]]], `${n[0]} ${cols[0]} out of ${tot}: ${fr(n[0], tot)}.`);
      const r = R(2, 8), b = R(Math.ceil(r / 2) + 1, 10), x = 2 * b - r;
      return N(`A bag has ${r} red and ${b} blue balls. How many red balls must be added so that the chance of picking red becomes <span class="frx">2/3</span>?`, x, [b - r > 0 ? b - r : x + 2, x + 1, x - 1, 2 * b, b].filter(v => v >= 0), `Red must be twice blue: ${2 * b} red, so add ${2 * b} − ${r} = ${x}.`);
    },
    (L, t) => { // dice
      if (L === 0) { const k = R(1, 5); return N(`A normal dice is rolled. How many of its numbers are greater than ${k}?`, 6 - k, [k, 6 - k + 1, 6 - k - 1, 6].filter(x => x >= 0), `The numbers ${Array.from({ length: 6 - k }, (_, i) => k + i + 1).join(', ')} are greater than ${k}.`); }
      if (L === 1) { const k = R(1, 4); return F(`A fair dice is rolled. What is the probability of getting a number greater than ${k}?`, 6 - k, 6, [[k, 6], [1, 6], [6 - k, 5], [1, 2], [6 - k + 1, 6], [1, 6 - k]], `${6 - k} of the 6 numbers are greater than ${k}: ${fr(6 - k, 6)}.`); }
      const s = R(3, 11); let w = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) w++;
      return F(`Two fair dice are rolled and the numbers are added. What is the probability that the total is ${s}?`, w, 36, [[1, 11], [w, 11], [1, 6], [w + 1, 36], [w - 1, 36], [1, s]], `${w} of the 36 equally likely pairs add to ${s}: ${fr(w, 36)}.`);
    },
    (L, t) => { // bar chart
      const cats = shuf(['Durian', 'Mango', 'Rambutan', 'Papaya', 'Banana', 'Guava']).slice(0, 4 + (L > 0 ? 1 : 0)), unit = L === 0 ? 1 : pick([2, 5]);
      let vals = cats.map(() => R(1, 9) * unit);
      if (L === 2) { const m = R(3, 7) * unit, k = cats.length; const tot = m * k; vals = cats.map(() => R(1, 9) * unit); vals[k - 1] = 0; const rest = vals.reduce((a, b) => a + b, 0); if (tot - rest > 0 && tot - rest <= 10 * unit) vals[k - 1] = tot - rest; else { vals = cats.map(() => m); vals[0] += unit; vals[1] -= unit; } }
      const mx = Math.max(...vals), H = 120, bw = 220 / cats.length;
      let g = ''; for (let i = 0; i <= mx; i += unit * (mx / unit > 10 ? 2 : 1)) g += `<line x1="40" x2="270" y1="${140 - i / mx * H}" y2="${140 - i / mx * H}" class="fg"/>${lab(26, 140 - i / mx * H, i, 'fs2')}`;
      g += cats.map((c, i) => `<rect x="${46 + i * bw}" y="${140 - vals[i] / mx * H}" width="${bw - 12}" height="${vals[i] / mx * H}" class="fc"/>${lab(46 + i * bw + (bw - 12) / 2, 156, c.slice(0, 6), 'fs2')}`).join('');
      const fig = svg(280, 170, g);
      const pi = R(0, cats.length - 1); let qi = R(0, cats.length - 1); while (qi === pi || vals[qi] === vals[pi]) { qi = (qi + 1) % cats.length; if (qi === pi) break; }
      if (L === 0) { const [a, b] = vals[pi] >= vals[qi] ? [pi, qi] : [qi, pi]; return N(`The chart shows how many of each fruit a class chose. How many more chose ${cats[a]} than ${cats[b]}?`, vals[a] - vals[b], [vals[a], vals[b], vals[a] + vals[b], vals[a] - vals[b] + 1], `${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}.`, fig); }
      const tot = vals.reduce((a, b) => a + b, 0);
      if (L === 1) return N('The chart shows how many pupils chose each fruit. How many pupils were asked altogether?', tot, [tot - vals[0], tot + unit, mx * cats.length, tot - unit, tot + mx], `${vals.join(' + ')} = ${tot}.`, fig);
      return N('The chart shows how many pupils chose each fruit. What is the mean (average) number per fruit?', tot / cats.length, [mx, tot / cats.length + unit, tot / cats.length - unit, Math.round(tot / (cats.length - 1)), tot].filter(x => Number.isInteger(x)), `Total ${tot} ÷ ${cats.length} fruits = ${tot / cats.length}.`, fig);
    },
    (L, t) => { // averages
      if (L === 0) { const xs = Array.from({ length: 5 }, () => R(2, 30)); const ans = Math.max(...xs) - Math.min(...xs); return N(`Five children scored ${xs.join(', ')} points. What is the difference between the highest and lowest score?`, ans, [Math.max(...xs), Math.min(...xs), ans + 1, ans - 2, xs.reduce((a, b) => a + b, 0) - ans].filter(x => x >= 0), `${Math.max(...xs)} − ${Math.min(...xs)} = ${ans}.`); }
      if (L === 1) { const m = R(10, 40), k = pick([4, 5]); const xs = Array.from({ length: k - 1 }, () => m + R(-8, 8)); xs.push(m * k - xs.reduce((a, b) => a + b, 0)); return N(`What is the mean of ${shuf(xs).join(', ')}?`, m, [m + 1, m - 1, m * k, Math.round(m * k / (k - 1)), m + 2], `Total ${m * k} ÷ ${k} = ${m}.`); }
      const k = R(3, 6), m = R(60, 80), m2 = m + R(2, 5); const ans = (k + 1) * m2 - k * m;
      if (ans > 100) return N(`The mean of ${k} test scores is ${m}. A new score of ${m + 10} is added. What is the new mean?`, (k * m + m + 10) / (k + 1), [m + 10, m + 5, m + 1, m + 2, m + 10 / k].filter(x => Number.isInteger(x)), `New total ${k * m + m + 10} ÷ ${k + 1}.`, '', x => String(Math.round(x * 100) / 100));
      return N(`Jia Yi's mean score on ${k} tests is ${m}. What must she score on the next test to raise her mean to ${m2}?`, ans, [m2, m2 + (m2 - m), ans + 5, ans - k, (k + 1) * m2 - k * m2 + 10], `She needs a total of ${k + 1} × ${m2} = ${(k + 1) * m2}; she has ${k} × ${m} = ${k * m}, so ${ans}.`);
    }
  ];


  /* ---------- Primary 1-2 (level 3): its own gentler set ---------- */
  const G1 = {};
  const SHAPES = [['triangle', 3], ['square', 4], ['rectangle', 4], ['pentagon', 5], ['hexagon', 6]];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dots = (n, per) => { per = per || 5; const rows = Math.ceil(n / per), s = 30; let g = ''; for (let i = 0; i < n; i++) g += `<circle cx="${20 + (i % per) * s + Math.floor((i % per) / 5) * 10}" cy="${20 + Math.floor(i / per) * s}" r="11" class="fc"/>`; return svg(30 + per * s + (per > 5 ? 10 : 0), 10 + rows * s, g); };
  G1.num = [
    (L, t) => { const top = [20, 50, 100][t], a = R(2, top - 5), b = R(1, Math.min(top - a, t === 2 ? 50 : 20));
      if (Math.random() < .5) return N(`What is ${a} + ${b}?`, a + b, [a + b + 1, a + b - 1, a + b + 10, a + b - 10, a - b], `${a} + ${b} = ${a + b}.`);
      const big = a + b; return N(`What is ${big} − ${b}?`, a, [a + 1, a - 1, a + 10, big + b, a - 10], `${big} − ${b} = ${a}. Check: ${a} + ${b} = ${big}.`); },
    (L, t) => { const tn = R(1, 9), on = R(0, 9);
      if (t === 0) return N(`What number is ${tn} tens and ${on} ones?`, tn * 10 + on, [on * 10 + tn, tn + on, tn * 10, tn * 10 + on + 10, tn * 100 + on], `${tn} tens = ${tn * 10}, plus ${on} ones = ${tn * 10 + on}.`);
      if (t === 1) { const n = R(4, 15); return N(`What is double ${n}?`, 2 * n, [n + 2, 2 * n + 1, 2 * n - 2, n, 2 * n + 10], `Double means add it to itself: ${n} + ${n} = ${2 * n}.`); }
      const n = R(3, 20) * 2; return N(`What is half of ${n}?`, n / 2, [n - 2, n / 2 + 1, n / 2 - 1, n * 2, n / 2 + 2], `Half of ${n} is ${n / 2}, because ${n / 2} + ${n / 2} = ${n}.`); },
    (L, t) => { const ns = []; while (ns.length < 5) { const x = R(t === 0 ? 1 : 10, t === 0 ? 20 : 99); if (!ns.includes(x)) ns.push(x); } const big = Math.random() < .5, ans = big ? Math.max(...ns) : Math.min(...ns);
      return T(`Which number is the ${big ? 'biggest' : 'smallest'}?`, String(ans), ns.map(String), `Compare the tens first, then the ones. ${ans} is the ${big ? 'biggest' : 'smallest'}.`, '', ns.map(String)); }
  ];
  G1.logic = [
    (L, t) => { const k = t === 0 ? 3 : 4, ppl = shuf(NAMES).slice(0, k), clues = []; for (let i = 0; i < k - 1; i++) clues.push(`${ppl[i]} is taller than ${ppl[i + 1]}.`);
      const sh = Math.random() < .5; const others = shuf(NAMES.filter(n => !ppl.includes(n))).slice(0, 5 - k);
      return T(`${shuf(clues).join(' ')} Who is the ${sh ? 'shortest' : 'tallest'}?`, sh ? ppl[k - 1] : ppl[0], ppl.concat(others), `In order from tallest: ${ppl.join(', ')}.`); },
    (L, t) => { const [a, b] = shuf(NAMES).slice(0, 2), x = R(2, 9), d = R(1, 6);
      if (t < 2) return N(`${b} has ${x} marbles. ${a} has ${d} more than ${b}. How many marbles does ${a} have?`, x + d, [x, d, x - d, x + d + 1, x + d - 1].filter(v => v >= 0), `${x} + ${d} = ${x + d}.`);
      return N(`${a} and ${b} have ${2 * x + d} stickers together. ${a} has ${d} more than ${b}. How many does ${b} have?`, x, [x + d, 2 * x + d, x + 1, x - 1, d], `Take away the extra ${d}: ${2 * x}. Share it equally: ${x} each, so ${b} has ${x}.`); },
    (L, t) => { const today = R(0, 6), opts = [['tomorrow', 1], ['yesterday', -1], ['the day after tomorrow', 2], ['the day before yesterday', -2]], [w, k] = t === 0 ? pick(opts.slice(0, 2)) : pick(opts.slice(2));
      const q = w === 'yesterday' || w === 'the day before yesterday' ? `Today is ${DAYS[today]}. What day was ${w}?` : `Today is ${DAYS[today]}. What day will it be ${w}?`;
      return T(q, DAYS[(today + k + 7) % 7], DAYS, `Count ${Math.abs(k)} day${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'forward' : 'back'} from ${DAYS[today]}.`, '', DAYS); },
    (L, t) => { const k = R(2, 3), n = R(2, 4 + t); return N(`1 apple weighs the same as ${k} strawberries. How many strawberries weigh the same as ${n} apples?`, k * n, [k + n, n, k, k * n + 1, k * n - 1], `Each apple is ${k} strawberries: ${Array(n).fill(k).join(' + ')} = ${k * n}.`); }
  ];
  G1.geo = [
    (L, t) => { const [nm, n] = pick(SHAPES.slice(0, t === 0 ? 3 : 5)), w = pick(['sides', 'corners']);
      if (t < 2) return N(`How many ${w} does a ${nm} have?`, n, [3, 4, 5, 6, 8, 2].filter(x => x !== n), `A ${nm} has ${n} straight sides and ${n} corners.`);
      const a = pick(SHAPES), b = pick(SHAPES.filter(s => s[1] !== a[1])); return N(`How many sides do one ${a[0]} and one ${b[0]} have altogether?`, a[1] + b[1], [a[1], b[1], a[1] + b[1] + 1, a[1] + b[1] - 1, a[1] * b[1]], `${a[1]} + ${b[1]} = ${a[1] + b[1]}.`); },
    (L, t) => { const k = 3 + t * 2 + R(0, 2), cells = new Set(['0,0']);
      while (cells.size < k) { const [x, y] = pick([...cells]).split(',').map(Number); const [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (Math.abs(x + dx) < 3 && Math.abs(y + dy) < 2) cells.add((x + dx) + ',' + (y + dy)); }
      const arr = [...cells].map(s => s.split(',').map(Number)), mx = Math.min(...arr.map(c => c[0])), my = Math.min(...arr.map(c => c[1])), s = 32;
      const fig = svg(200, 120, arr.map(([x, y]) => `<rect x="${20 + (x - mx) * s}" y="${15 + (y - my) * s}" width="${s}" height="${s}" class="fc"/>`).join(''));
      return N('How many small squares make this shape?', k, [k + 1, k - 1, k + 2, k * 2, 4], `Count them one by one: ${k}.`, fig); },
    (L, t) => { const [nm, n] = pick(SHAPES.filter(s => s[0] !== 'rectangle')); return T(`I am a flat shape with ${n} straight sides and ${n} corners. What am I?`, nm[0].toUpperCase() + nm.slice(1), ['Triangle', 'Square', 'Pentagon', 'Hexagon', 'Circle'], `A ${nm} has ${n} sides.`, '', ['Circle', 'Triangle', 'Square', 'Pentagon', 'Hexagon']); }
  ];
  G1.pat = [
    (L, t) => { const st = [2, 5, 10, 3][t === 2 ? R(0, 3) : R(0, 2)], dir = t >= 1 && Math.random() < .5 ? -1 : 1, a = dir > 0 ? st * R(0, 4) : st * R(8, 12), seq = [0, 1, 2, 3].map(i => a + dir * st * i), ans = a + dir * st * 4;
      return N(`What number comes next? ${seq.join(', ')}, ?`, ans, [ans + 1, ans - 1, ans + st, ans - dir * st * 2, seq[3]], `Each time ${dir > 0 ? 'add' : 'take away'} ${st}.`); },
    (L, t) => { const st = pick([2, 5, 10]), a = st * R(1, 5), seq = [0, 1, 2, 3, 4].map(i => a + st * i), gap = R(1, 3), ans = seq[gap]; seq[gap] = '?';
      return N(`What is the missing number? ${seq.join(', ')}`, ans, [ans + 1, ans - 1, ans + st, ans - st, ans + 2], `The numbers go up in ${st}s.`); },
    (L, t) => { const S = ['●', '▲', '■', '★', '◆'], pat = shuf(S).slice(0, t === 0 ? 2 : 3), n = R(6 + t * 3, 10 + t * 5), ans = pat[(n - 1) % pat.length];
      return T(`The pattern <span class="sym">${pat.concat(pat).join(' ')} …</span> keeps going. What is shape number ${n}?`, ans, S, `The pattern repeats every ${pat.length}. Keep counting along it to ${n}.`, '', S); }
  ];
  G1.count = [
    (L, t) => { const n = t === 0 ? R(5, 12) : R(12, 25); return N('How many dots are there?', n, [n + 1, n - 1, n + 2, n - 2, n + 5], `Count in rows of ${t === 0 ? 5 : 10}: ${n}.`, dots(n, t === 0 ? 5 : 10)); },
    (L, t) => { const a = R(2, 5), b = R(2, t === 2 ? 5 : 3); return N(`There are ${a} plates. Each plate has ${b} cakes. How many cakes are there?`, a * b, [a + b, a * b + 1, a * b - 1, a * b + b, a * b - a], `${Array(a).fill(b).join(' + ')} = ${a * b}.`, t === 0 ? dots(a * b, b) : ''); },
    (L, t) => { if (t === 0) { const a = R(2, 3), b = R(2, 3); return N(`${pick(NAMES)} has ${a} hats and ${b} scarves. How many different hat-and-scarf pairs can be made?`, a * b, [a + b, a * b + 1, a * b - 1, a, b * 2 === a * b ? a * b + 2 : b * 2], `Each of the ${a} hats goes with ${b} scarves: ${a} × ${b} = ${a * b}.`); }
      if (t === 1) return N(`In how many different orders can 3 children stand in a line?`, 6, [3, 4, 5, 9, 8], 'List them: ABC, ACB, BAC, BCA, CAB, CBA. That is 6.');
      const n = R(3, 5), h = n * (n - 1) / 2; return N(`${n} friends meet. Each pair shakes hands once. How many handshakes?`, h, [n, n * 2, n * n, h + 1, h - 1], `Draw ${n} dots and join every pair: ${h} lines.`); }
  ];
  G1.meas = [
    (L, t) => { const h = R(1, 12), m = t === 0 ? 0 : t === 1 ? 30 : pick([15, 45]);
      const ang = (deg, r) => [100 + r * Math.sin(deg * Math.PI / 180), 90 - r * Math.cos(deg * Math.PI / 180)];
      const [hx, hy] = ang(30 * h + m / 2, 40), [mx, my] = ang(6 * m, 62); let ticks = ''; for (let i = 1; i <= 12; i++) { const [x, y] = ang(i * 30, 70); ticks += lab(x, y, i, 'fs2'); }
      const fig = svg(200, 180, `<circle cx="100" cy="90" r="82" class="fs"/>${ticks}<line x1="100" y1="90" x2="${hx}" y2="${hy}" class="hand"/><line x1="100" y1="90" x2="${mx}" y2="${my}" class="hand2"/>`);
      const f = (hh, mm) => hh + ':' + String(mm).padStart(2, '0'), hn = h % 12 + 1, hp = (h + 10) % 12 + 1;
      return T('What time does the clock show? (The short hand shows the hour.)', f(h, m), [f(hn, m), f(hp, m), f(h, (m + 30) % 60), f(h, (m + 15) % 60), f(m / 5 || 12, h * 5 % 60)], `The short hand is ${m === 0 ? 'on' : m === 45 ? 'nearly at' : 'just past'} ${m === 45 ? hn : h} and the long hand points to ${m === 0 ? 12 : m / 5}, so it is ${f(h, m)}.`, fig); },
    (L, t) => { if (t === 0) { const a = R(1, 3), b = R(1, 3); const ans = a * 20 + b * 10; return N(`${pick(NAMES)} has ${a} coin${a > 1 ? 's' : ''} of 20 sen and ${b} coin${b > 1 ? 's' : ''} of 10 sen. How much money is that?`, ans, [ans + 10, ans - 10, a + b, ans + 20, (a + b) * 20], `${a} × 20 sen = ${a * 20} sen, ${b} × 10 sen = ${b * 10} sen, total ${ans} sen.`, '', x => x + ' sen'); }
      if (t === 1) { const ns = [R(1, 2) * 5, pick([1, 2]), pick([1, 10])]; const ans = ns.reduce((a, b) => a + b, 0); return N(`What is RM${ns[0]} + RM${ns[1]} + RM${ns[2]}?`, ans, [ans + 1, ans - 1, ans + 5, ans - 5, ans + 10], `${ns.join(' + ')} = ${ans}.`, '', x => 'RM' + x); }
      const p = R(2, 8); return N(`A toy costs RM${p}. You pay with a RM10 note. How much change do you get?`, 10 - p, [p, 10 - p + 1, 10 - p - 1, 10 + p, 10].filter(x => x >= 0), `RM10 − RM${p} = RM${10 - p}. Count up from ${p} to 10.`, '', x => 'RM' + x); },
    (L, t) => { if (t === 0) { const m = R(0, 10); return T(`Which month comes right after ${MONTHS[m]}?`, MONTHS[m + 1], MONTHS.filter((_, i) => i !== m + 1 && i !== m), `The months go ${MONTHS[m]}, ${MONTHS[m + 1]}, …`); }
      if (t === 1) { const w = R(2, 4); return N(`How many days are there in ${w} weeks?`, 7 * w, [5 * w, 7 * w + 1, 7 * w - 7, 7 + w, 7 * w + 7], `A week has 7 days: ${Array(w).fill(7).join(' + ')} = ${7 * w}.`); }
      const a = R(9, 20), b = R(3, a - 2); return N(`A pencil is ${a} cm long. A crayon is ${b} cm long. How much longer is the pencil?`, a - b, [a + b, a - b + 1, a - b - 1, a, b], `${a} − ${b} = ${a - b} cm.`, '', x => x + ' cm'); }
  ];
  G1.frac = [
    (L, t) => { const d = t === 0 ? 2 : pick([2, 4]), k = R(2, 6) * d; return N(`${k} sweets are shared equally between ${d} children. How many does each child get?`, k / d, [k / d + 1, k / d - 1, k - d, k / d + 2, k].filter(x => x > 0), `${k} shared by ${d}: each gets ${k / d}.`); },
    (L, t) => { const d = t === 0 ? 2 : pick([3, 4]), n = t === 2 && d === 4 ? R(1, 3) : 1, w = 240 / d; let g = '';
      for (let i = 0; i < d; i++) g += `<rect x="${20 + i * w}" y="20" width="${w}" height="80" class="${i < n ? 'fc' : 'fe'}"/>`;
      return F('The shape is cut into equal parts. What fraction is shaded?', n, d, [[1, 2], [1, 3], [1, 4], [3, 4], [2, 3], [d - n, d]], `${n} of ${d} equal parts: ${fr(n, d)}.`, svg(280, 120, g)); },
    (L, t) => { const k = R(2, 6) * (t === 2 ? 4 : 2), half = t < 2; return N(`What is ${half ? 'half' : 'a quarter'} of ${k}?`, half ? k / 2 : k / 4, [k, half ? k / 4 : k / 2, (half ? k / 2 : k / 4) + 1, (half ? k / 2 : k / 4) - 1, k * 2].filter(x => x > 0), half ? `Split ${k} into 2 equal groups: ${k / 2}.` : `Half of ${k} is ${k / 2}, and half again is ${k / 4}.`); }
  ];
  G1.alg = [
    (L, t) => { const x = R(1, 10 + t * 5), a = R(2, 9); if (t < 2) return N(`What number goes in the box? □ + ${a} = ${x + a}`, x, [x + a, x + 1, x - 1, a, x + 2], `${x + a} − ${a} = ${x}.`);
      return N(`What number goes in the box? □ − ${a} = ${x}`, x + a, [x, x - a, x + a + 1, x + a - 1, a].filter(v => v >= 0), `Add back: ${x} + ${a} = ${x + a}.`); },
    (L, t) => { const A = R(2, 9), B = R(1, 9); if (t === 0) return N(`<span class="sym">▲ + ▲</span> = ${2 * A}. What is <span class="sym">▲</span>?`, A, [2 * A, A + 1, A - 1, A + 2, 2], `Two equal numbers make ${2 * A}, so each is ${A}.`);
      return N(`<span class="sym">▲ + ▲</span> = ${2 * A} and <span class="sym">▲ + ■</span> = ${A + B}. What is <span class="sym">■</span>?`, B, [A, A + B, B + 1, B - 1 >= 0 ? B - 1 : B + 2, 2 * A - B > 0 ? 2 * A - B : B + 3], `▲ = ${A}, so ■ = ${A + B} − ${A} = ${B}.`); },
    (L, t) => { const x = R(2, 15), a = R(2, 9); return N(`I think of a number. I add ${a} and get ${x + a}. What is my number?`, x, [x + a, x + 1, x - 1, a, x + 2 * a], `Undo adding ${a}: ${x + a} − ${a} = ${x}.`); }
  ];
  G1.prob = [
    (L, t) => G.prob[0](0, t),
    (L, t) => G.prob[2](0, t),
    (L, t) => { const c = shuf(['red', 'blue', 'green', 'yellow']), n = R(5, 9), k = R(1, 3), WORDS = ['Certain', 'Likely', 'Unlikely', 'Impossible', 'Equally likely'];
      const cases = [[`A bag has only ${c[0]} balls. You pick one without looking. Picking a ${c[0]} ball is …`, 'Certain', `Every ball is ${c[0]}, so it must happen.`],
        [`A bag has only ${c[0]} balls. You pick one without looking. Picking a ${c[1]} ball is …`, 'Impossible', `There are no ${c[1]} balls, so it cannot happen.`],
        [`A bag has ${n} ${c[0]} balls and ${k} ${c[1]} ball${k > 1 ? 's' : ''}. Picking a ${c[0]} ball is …`, 'Likely', `Most of the balls are ${c[0]}.`],
        [`A bag has ${n} ${c[0]} balls and ${k} ${c[1]} ball${k > 1 ? 's' : ''}. Picking a ${c[1]} ball is …`, 'Unlikely', `Only a few balls are ${c[1]}.`],
        [`A bag has ${n} ${c[0]} and ${n} ${c[1]} balls. Picking ${c[0]} and picking ${c[1]} are …`, 'Equally likely', `There are the same number of each.`]];
      const [q, a, ex] = pick(cases); return T(q, a, WORDS, ex, '', WORDS); }
  ];

  const TOPICS = [
    ['num', 'Numbers & arithmetic'], ['logic', 'Logic puzzles'], ['geo', 'Geometry & shapes'], ['pat', 'Patterns & sequences'],
    ['count', 'Counting & combinations'], ['meas', 'Time, money & measures'], ['frac', 'Fractions, decimals & ratio'], ['alg', 'Algebra & missing numbers'], ['prob', 'Probability & data']
  ];

  function make(topic, L, t) {
    for (let tries = 0; tries < 30; tries++) {
      try {
        const q = L === 3 ? pick(G1[topic])(0, t) : pick(G[topic])(L, t);
        if (q && q.ch.length === 5 && q.a >= 0 && new Set(q.ch).size === 5 && !q.ch.some(c => /NaN|undefined|Infinity/.test(c))) return { ...q, topic, tier: t };
      } catch (e) { /* try another */ }
    }
    return null;
  }
  /* 12 questions: 4 worth 3 points, 4 worth 4, 4 worth 5 */
  function round(L, topic) {
    const out = [], used = new Set();
    for (let t = 0; t < 3; t++) for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 20; k++) {
        const tp = topic === 'mixed' ? TOPICS[(t * 4 + i + R(0, 8)) % 9][0] : topic;
        const q = make(tp, L, t); if (q && !used.has(q.q + q.fig)) { used.add(q.q + q.fig); out.push(q); break; }
      }
    }
    return out;
  }
  /* personal round: plan is a list of {topic, tier} */
  function roundPlan(L, plan) {
    const out = [], used = new Set();
    for (const { topic, tier } of plan) for (let k = 0; k < 20; k++) { const q = make(topic, L, tier); if (q && !used.has(q.q + q.fig)) { used.add(q.q + q.fig); out.push(q); break; } }
    return out;
  }
  const api = { TOPICS, make, round, roundPlan, G, G1, fr };
  if (typeof module !== 'undefined') module.exports = api; else root.MathGen = api;
})(this);
