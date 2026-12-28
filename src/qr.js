// Makes a QR code of a web address, 25 squares by 25, for the cartridge to show. It follows the
// standard (ISO/IEC 18004), version 2 with correction level L: up to 47 of the capitals, digits
// and signs that pack small. The code never changes, so the cartridge only holds a picture of it.
const SIGNS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:', N = 25, DATA = 34, FIX = 10;
export const LONGEST = 47;

const EXP = [1]; for (let i = 1; i < 510; i++) { const v = EXP[i - 1] << 1; EXP.push(v > 255 ? v ^ 0x11d : v); }
const LOG = []; for (let i = 0; i < 255; i++) LOG[EXP[i]] = i;
const times = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function bytes(text) {
  if (text.length > LONGEST || [...text].some((c) => !SIGNS.includes(c))) throw new Error('That address does not fit the code.');
  const num = (v, n) => v.toString(2).padStart(n, '0'), at = (i) => SIGNS.indexOf(text[i]);
  let b = '0010' + num(text.length, 9);
  for (let i = 0; i < text.length; i += 2) b += i + 1 < text.length ? num(at(i) * 45 + at(i + 1), 11) : num(at(i), 6);
  b += '0'.repeat(Math.min(4, DATA * 8 - b.length)); b += '0'.repeat((8 - b.length % 8) % 8);
  const data = b.match(/.{8}/g).map((v) => parseInt(v, 2)); for (let i = 0; data.length < DATA; i++) data.push(i % 2 ? 0x11 : 0xec);
  let g = [1]; for (let i = 0; i < FIX; i++) g = [...g, 0].map((v, k) => v ^ (k ? times(g[k - 1], EXP[i]) : 0));
  let rest = Array(FIX).fill(0); for (const d of data) { const f = d ^ rest[0]; rest = [...rest.slice(1), 0].map((v, k) => v ^ times(f, g[k + 1])); }
  return [...data, ...rest];
}
const MASKS = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
function draw(all, mask) {
  const g = Array.from({ length: N }, () => Array(N).fill(null)), put = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) g[r][c] = v; };
  for (const [y, x] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) put(y + r, x + c, r >= 0 && r < 7 && c >= 0 && c < 7 && Math.max(Math.abs(r - 3), Math.abs(c - 3)) !== 2);
  for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) put(18 + r, 18 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < N - 8; i++) g[6][i] = g[i][6] = i % 2 === 0;
  let f = 1 << 3 | mask, v = f; for (let i = 0; i < 10; i++) v = v << 1 ^ (v & 0x200 ? 0x537 : 0); f = (f << 10 | v) ^ 0x5412;     // level L is 01
  const one = [...[0, 1, 2, 3, 4, 5, 7, 8].map((c) => [8, c]), ...[7, 5, 4, 3, 2, 1, 0].map((r) => [r, 8])], two = [...[1, 2, 3, 4, 5, 6, 7].map((i) => [N - i, 8]), ...[8, 7, 6, 5, 4, 3, 2, 1].map((i) => [8, N - i])];
  for (const spots of [one, two]) spots.forEach(([r, c], i) => { g[r][c] = !!(f >> 14 - i & 1); }); g[N - 8][8] = true;
  const bits = all.flatMap((b) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => b >> i & 1)); let k = 0, up = true;
  for (let right = N - 1; right > 0; right -= 2) { if (right === 6) right--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const c of [right, right - 1]) if (g[r][c] === null) g[r][c] = !!(bits[k++] ?? 0) !== !MASKS[mask](r, c); } up = !up; }
  return g;
}
// how hard it is to read, by the standard's four rules: the mask with the least is used
function cost(g) {
  let n = 0; const lines = [...g, ...g[0].map((_, c) => g.map((r) => r[c]))].map((l) => l.map((v) => (v ? 1 : 0)).join(''));
  for (const l of lines) { for (const run of l.match(/0+|1+/g)) if (run.length >= 5) n += run.length - 2; for (let i = 0; i + 11 <= N; i++) if (['10111010000', '00001011101'].includes(l.substr(i, 11))) n += 40; }
  for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) if (g[r][c] === g[r][c + 1] && g[r][c] === g[r + 1][c] && g[r][c] === g[r + 1][c + 1]) n += 3;
  return n + Math.floor(Math.abs(g.flat().filter(Boolean).length * 100 / N / N - 50) / 5) * 10;
}
export function qr(text) { const all = bytes(text); return MASKS.map((_, m) => draw(all, m)).sort((a, b) => cost(a) - cost(b))[0]; }

// for the cartridge: dark squares on a light card, with three light rows above and below. The
// playfield draws the light. Four strips of 31 bytes, from the bottom row up; the card's two
// side edges are the same on every row, and are in title.asm
export function strips(g) {
  const rows = [...Array(3).fill(Array(N).fill(false)), ...g, ...Array(3).fill(Array(N).fill(false))].reverse().map((r) => ['', '', '', '', '', '', '', ...r.map((v) => !v)].map((v) => v === '' || v));
  return [[4, 8, (i) => 7 - i], [12, 8, (i) => i], [20, 4, (i) => 4 + i], [24, 8, (i) => 7 - i]].map(([from, n, bit]) => rows.map((r) => { let v = 0; for (let i = 0; i < n; i++) if (r[from + i]) v |= 1 << bit(i); return v; }));
}
