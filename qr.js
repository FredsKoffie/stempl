// Minimal QR code encoder (byte mode, versions 1-10), after the Nayuki reference design. Returns an SVG.
const ECC = { 1: [7, 10, 13, 17], 2: [10, 16, 22, 28], 3: [15, 26, 18, 22], 4: [20, 18, 26, 16], 5: [26, 24, 18, 22],
  6: [18, 16, 24, 28], 7: [20, 18, 18, 26], 8: [24, 22, 22, 26], 9: [30, 22, 20, 24], 10: [18, 26, 24, 28] };
const BLOCKS = { 1: [1, 1, 1, 1], 2: [1, 1, 1, 1], 3: [1, 1, 2, 2], 4: [1, 2, 2, 4], 5: [1, 2, 4, 4],
  6: [2, 4, 4, 4], 7: [2, 4, 6, 5], 8: [2, 4, 6, 6], 9: [2, 5, 8, 8], 10: [4, 5, 8, 8] };
const ECL = { L: [0, 1], M: [1, 0], Q: [2, 3], H: [3, 2] };

function rawModules(v) {
  let r = (16 * v + 128) * v + 64;
  if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
  return r;
}
const dataCodewords = (v, e) => Math.floor(rawModules(v) / 8) - ECC[v][ECL[e][0]] * BLOCKS[v][ECL[e][0]];
function rsMul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z & 0xff; }
function rsDivisor(deg) {
  const res = new Array(deg).fill(0); res[deg - 1] = 1; let root = 1;
  for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { res[j] = rsMul(res[j], root); if (j + 1 < deg) res[j] ^= res[j + 1]; } root = rsMul(root, 2); }
  return res;
}
function rsRemainder(data, div) {
  const res = new Array(div.length).fill(0);
  for (const b of data) { const f = b ^ res.shift(); res.push(0); div.forEach((c, i) => { res[i] ^= rsMul(c, f); }); }
  return res;
}
function alignPositions(v) {
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2, step = Math.floor((v * 4 + n * 2 + 1) / (n * 2 - 2)) * 2;
  const res = [6]; for (let i = 0; i < n - 1; i++) res.push(v * 4 + 10 - i * step);
  return res.sort((a, b) => a - b);
}

function encode(text, ecl = 'Q') {
  const data = Buffer.from(text, 'utf8');
  let v, cap;
  for (v = 1; v <= 10; v++) { cap = dataCodewords(v, ecl) * 8; if (4 + (v < 10 ? 8 : 16) + data.length * 8 <= cap) break; }
  if (v > 10) throw new Error('QR text too long');
  const bits = []; const app = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  app(4, 4); app(data.length, v < 10 ? 8 : 16); for (const b of data) app(b, 8);
  app(0, Math.min(4, cap - bits.length)); app(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) app(pad, 8);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  const ei = ECL[ecl][0], nb = BLOCKS[v][ei], eclen = ECC[v][ei], raw = Math.floor(rawModules(v) / 8);
  const nshort = nb - (raw % nb), shortlen = Math.floor(raw / nb), div = rsDivisor(eclen);
  const blocks = []; let k = 0;
  for (let i = 0; i < nb; i++) {
    const dl = shortlen - eclen + (i < nshort ? 0 : 1); let d = cw.slice(k, k + dl); k += dl;
    const ecc = rsRemainder(d, div); if (i < nshort) d = d.concat([null]); blocks.push(d.concat(ecc));
  }
  const final = [];
  for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortlen - eclen || j >= nshort) final.push(b[i]); });
  const size = v * 4 + 17;
  const M = Array.from({ length: size }, () => new Array(size).fill(0));
  const F = Array.from({ length: size }, () => new Array(size).fill(false));
  const setf = (x, y, d) => { M[y][x] = d ? 1 : 0; F[y][x] = true; };
  for (let i = 0; i < size; i++) { setf(6, i, i % 2 === 0); setf(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy; if (x >= 0 && x < size && y >= 0 && y < size) { const d = Math.max(Math.abs(dx), Math.abs(dy)); setf(x, y, d !== 2 && d !== 4); } } };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const ap = alignPositions(v), na = ap.length;
  for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setf(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const drawFormat = (mask) => {
    const d = (ECL[ecl][1] << 3) | mask; let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const b = ((d << 10) | rem) ^ 0x5412, g = (i) => (b >>> i) & 1;
    for (let i = 0; i < 6; i++) setf(8, i, g(i));
    setf(8, 7, g(6)); setf(8, 8, g(7)); setf(7, 8, g(8));
    for (let i = 9; i < 15; i++) setf(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) setf(size - 1 - i, 8, g(i));
    for (let i = 8; i < 15; i++) setf(8, size - 15 + i, g(i));
    setf(8, size - 8, 1);
  };
  drawFormat(0);
  if (v >= 7) {
    let rem = v; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const b = (v << 12) | rem;
    for (let i = 0; i < 18; i++) { const bt = (b >>> i) & 1, a = size - 11 + (i % 3), c = Math.floor(i / 3); setf(a, c, bt); setf(c, a, bt); }
  }
  const all = []; for (const c of final) for (let i = 7; i >= 0; i--) all.push((c >>> i) & 1);
  let bi = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, upward = ((right + 1) & 2) === 0, y = upward ? size - 1 - vert : vert;
      if (!F[y][x] && bi < all.length) M[y][x] = all[bi++];
    }
  }
  const masks = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
  const applyMask = (m) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && masks[m](x, y)) M[y][x] ^= 1; };
  const penalty = () => {
    let p = 0;
    const cols = M[0].map((_, x) => M.map((r) => r[x]));
    for (const grid of [M, cols]) for (const row of grid) {
      let run = 1;
      for (let k = 1; k < size; k++) { if (row[k] === row[k - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p += 1; } else run = 1; }
      const s = row.join(''); p += 40 * ((s.match(/10111010000/g) || []).length + (s.match(/00001011101/g) || []).length);
    }
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) if (M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) p += 3;
    const dark = M.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0);
    return p + Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
  };
  let best = null;
  for (let m = 0; m < 8; m++) { applyMask(m); drawFormat(m); const pen = penalty(); if (!best || pen < best[0]) best = [pen, m]; applyMask(m); }
  applyMask(best[1]); drawFormat(best[1]);
  return M;
}

function qrSvg(text, { color = '#111111', border = 4 } = {}) {
  const M = encode(text), n = M.length, s = n + 2 * border;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y][x]) d += `M${x + border} ${y + border}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges" role="img" aria-label="QR-code"><rect width="${s}" height="${s}" fill="#ffffff"/><path fill="${color}" d="${d}"/></svg>`;
}
module.exports = { qrSvg, encode };
