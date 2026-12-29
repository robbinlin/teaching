/* 練習資料產生器：引擎（種子亂數、依論文參數產生資料、輸出 .sav / CSV）
   瀏覽器與 Node 共用。 */
(function (root) {
'use strict';

/* ---------- 種子亂數 ---------- */
function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }
function rng(seed) { let a = hashStr(String(seed)); return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function normal(r) { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

/* ---------- 線性代數 ---------- */
function chol(A) { const n = A.length, L = A.map(r => r.map(() => 0)); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; if (i === j) { if (s <= 1e-10) throw new Error('相關矩陣不是正定'); L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j]; } return L; }
function invLower(L) { const n = L.length, M = L.map(r => r.map(() => 0)); for (let i = 0; i < n; i++) { M[i][i] = 1 / L[i][i]; for (let j = 0; j < i; j++) { let s = 0; for (let k = j; k < i; k++) s += L[i][k] * M[k][j]; M[i][j] = -s / L[i][i]; } } return M; }

/* 產生 n × p 的資料，樣本平均、SD、相關「剛好」等於目標（再四捨五入） */
function mvnExact(r, n, means, sds, R) {
  const p = means.length;
  let Z = Array.from({ length: n }, () => Array.from({ length: p }, () => normal(r)));
  // 中心化並白化：讓樣本相關恰為單位矩陣
  const m = Array(p).fill(0); Z.forEach(z => z.forEach((v, j) => m[j] += v / n));
  Z = Z.map(z => z.map((v, j) => v - m[j]));
  const S = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => Z.reduce((s, z) => s + z[i] * z[j], 0) / (n - 1)));
  const W = invLower(chol(S));
  Z = Z.map(z => W.map(row => row.reduce((s, w, k) => s + w * z[k], 0)));
  const L = chol(R);
  return Z.map(z => L.map(row => row.reduce((s, l, k) => s + l * z[k], 0)).map((v, j) => means[j] + sds[j] * v));
}
function groupExact(r, n, mean, sd) {
  if (n < 2) return [mean];
  let z = Array.from({ length: n }, () => normal(r)); const m = z.reduce((a, b) => a + b, 0) / n; z = z.map(v => v - m);
  const s = Math.sqrt(z.reduce((a, b) => a + b * b, 0) / (n - 1)); return z.map(v => mean + sd * v / s);
}
function shuffle(r, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function round(v, d) { const f = Math.pow(10, d || 0); return Math.round(v * f) / f; }
function clamp(v, x) { if (x.min != null && v < x.min) v = x.min; if (x.max != null && v > x.max) v = x.max; return v; }
/* 樣本有值超出變數上下限（min/max）時，用同一串亂數重抽整份樣本，最多 TRIES 次：
   抽到完全不超出的樣本就採用，平均數、標準差與相關才會恰等於論文值。
   全部都超出時，採用超出最少的一份，再照舊截斷（此時統計量會略偏離）。 */
const TRIES = 300;
function outCount(rows, specs) { let k = 0; rows.forEach(x => x.forEach((v, j) => { const s = specs[j]; if ((s.min != null && v < s.min) || (s.max != null && v > s.max)) k++; })); return k; }
function withinBounds(draw, specs) {
  let best = null, bestOut = Infinity;
  for (let t = 0; t < TRIES; t++) { const X = draw(), o = outCount(X, specs); if (o === 0) return X; if (o < bestOut) { best = X; bestOut = o; } }
  return best;
}
function alloc(n, weights) { const tot = weights.reduce((a, b) => a + b, 0); const raw = weights.map(w => n * w / tot); const out = raw.map(Math.floor); let rest = n - out.reduce((a, b) => a + b, 0); raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).slice(0, rest).forEach(([, i]) => out[i]++); return out; }

/* ---------- 依 spec 產生 ----------
   回傳 { vars:[{name,label,measure,decimals,labels?}], rows:[[...]] } ，第一欄一律是 id */
function generate(method, spec, n, seed) {
  const r = rng(seed + '|' + method);
  const idVar = { name: 'id', label: '編號', measure: 'nominal', decimals: 0 };
  const num = x => ({ name: x.name, label: x.label, measure: 'scale', decimals: x.decimals == null ? 1 : x.decimals });
  const cat = x => ({ name: x.name, label: x.label, measure: 'nominal', decimals: 0, labels: x.levels.map(l => [l.code, l.label]) });
  if (method === 'descriptive') {
    const v = spec.vars, p = v.length, R = spec.corr || v.map((_, i) => v.map((_, j) => i === j ? 1 : 0));
    const X = withinBounds(() => mvnExact(r, n, v.map(x => x.mean), v.map(x => x.sd), R), v);
    return { vars: [idVar].concat(v.map(num)), rows: X.map((x, i) => [i + 1].concat(x.map((val, j) => round(clamp(val, v[j]), v[j].decimals)))) };
  }
  if (method === 'correlation' || method === 'simpleRegression') {
    const X = withinBounds(() => mvnExact(r, n, [spec.x.mean, spec.y.mean], [spec.x.sd, spec.y.sd], [[1, spec.r], [spec.r, 1]]), [spec.x, spec.y]);
    return { vars: [idVar, num(spec.x), num(spec.y)], rows: X.map((x, i) => [i + 1, round(clamp(x[0], spec.x), spec.x.decimals), round(clamp(x[1], spec.y), spec.y.decimals)]) };
  }
  if (method === 'multipleRegression') {
    const v = spec.x.concat([spec.y]);
    const X = withinBounds(() => mvnExact(r, n, v.map(x => x.mean), v.map(x => x.sd), spec.corr), v);
    return { vars: [idVar].concat(v.map(num)), rows: X.map((x, i) => [i + 1].concat(x.map((val, j) => round(clamp(val, v[j]), v[j].decimals)))) };
  }
  if (method === 'ttest' || method === 'anova') {
    const ns = alloc(n, spec.groups.map(g => g.n || 1)); const rows = [];
    spec.groups.forEach((g, k) => withinBounds(() => groupExact(r, ns[k], g.mean, g.sd).map(v => [v]), [spec.y]).map(a => a[0]).forEach(v => rows.push([spec.group.levels[k].code, round(clamp(v, spec.y), spec.y.decimals)])));
    shuffle(r, rows);
    return { vars: [idVar, cat(spec.group), num(spec.y)], rows: rows.map((x, i) => [i + 1].concat(x)) };
  }
  if (method === 'chisquare') {
    const flat = []; spec.counts.forEach((row, i) => row.forEach((c, j) => flat.push([i, j, c])));
    const cell = alloc(n, flat.map(f => f[2])); const rows = [];
    flat.forEach((f, k) => { for (let t = 0; t < cell[k]; t++) rows.push([spec.row.levels[f[0]].code, spec.col.levels[f[1]].code]); });
    shuffle(r, rows);
    return { vars: [idVar, cat(spec.row), cat(spec.col)], rows: rows.map((x, i) => [i + 1].concat(x)) };
  }
  throw new Error('未知方法 ' + method);
}

/* ---------- 輸出 CSV ---------- */
function toCSV(ds) { return '\ufeff' + [ds.vars.map(v => v.name).join(',')].concat(ds.rows.map(r => r.join(','))).join('\r\n') + '\r\n'; }

/* ---------- 輸出 SPSS .sav（未壓縮、UTF-8 編碼、含變數標籤、數值標籤、測量層級） ---------- */
function toSAV(ds, fileLabel) {
  const enc = s => new TextEncoder().encode(s);
  const parts = []; const push = b => parts.push(b);
  const i32 = v => { const b = new ArrayBuffer(4); new DataView(b).setInt32(0, v, true); return new Uint8Array(b); };
  const f64 = v => { const b = new ArrayBuffer(8); new DataView(b).setFloat64(0, v, true); return new Uint8Array(b); };
  const pad = (bytes, len, fill) => { const o = new Uint8Array(len).fill(fill == null ? 32 : fill); o.set(bytes.slice(0, len)); return o; };
  const cut = (s, maxBytes) => { let b = enc(s); if (b.length <= maxBytes) return b; let t = s; while (enc(t).length > maxBytes) t = t.slice(0, -1); return enc(t); };
  const nv = ds.vars.length;
  const short = ds.vars.map((v, i) => { const s = v.name.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 8); return s || ('V' + (i + 1)); });
  const seen = {}; short.forEach((s, i) => { let t = s, k = 1; while (seen[t]) { t = s.slice(0, 7 - String(k).length) + '_' + k; k++; } seen[t] = 1; short[i] = t; });
  // header
  push(enc('$FL2')); push(pad(enc('@(#) SPSS DATA FILE - AdvStat generator'), 60));
  push(i32(2)); push(i32(nv)); push(i32(0)); push(i32(0)); push(i32(ds.rows.length)); push(f64(100));
  const d = new Date(), two = x => String(x).padStart(2, '0'), mon = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  push(enc(two(d.getDate()) + ' ' + mon[d.getMonth()] + ' ' + two(d.getFullYear() % 100))); push(enc(two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds())));
  push(pad(cut(fileLabel || '', 64), 64)); push(new Uint8Array(3));
  // variables
  ds.vars.forEach((v, i) => {
    const fmt = (5 << 16) | (Math.max(8, 3 + (v.decimals || 0) + 6) << 8) | (v.decimals || 0);
    const lab = cut(v.label || '', 255);
    push(i32(2)); push(i32(0)); push(i32(1)); push(i32(0)); push(i32(fmt)); push(i32(fmt)); push(pad(enc(short[i]), 8));
    push(i32(lab.length)); const padded = new Uint8Array(Math.ceil(lab.length / 4) * 4).fill(32); padded.set(lab); push(padded);
  });
  // value labels
  ds.vars.forEach((v, i) => {
    if (!v.labels) return;
    push(i32(3)); push(i32(v.labels.length));
    v.labels.forEach(([code, label]) => { push(f64(code)); const lb = cut(label, 120); const tot = Math.ceil((lb.length + 1) / 8) * 8; const o = new Uint8Array(tot).fill(32); o[0] = lb.length; o.set(lb, 1); push(o); });
    push(i32(4)); push(i32(1)); push(i32(i + 1));
  });
  // 7/3 machine integer info, 7/4 floating point info
  push(i32(7)); push(i32(3)); push(i32(4)); push(i32(8)); [25, 0, 0, -1, 1, 1, 2, 65001].forEach(x => push(i32(x)));
  push(i32(7)); push(i32(4)); push(i32(8)); push(i32(3)); push(f64(-Number.MAX_VALUE)); push(f64(Number.MAX_VALUE)); push(f64(-Number.MAX_VALUE * 0.9999999999999999));
  // 7/11 measure / width / alignment
  push(i32(7)); push(i32(11)); push(i32(4)); push(i32(nv * 3));
  ds.vars.forEach(v => { push(i32(v.measure === 'nominal' ? 1 : v.measure === 'ordinal' ? 2 : 3)); push(i32(10)); push(i32(1)); });
  // 7/13 long variable names
  const ln = enc(ds.vars.map((v, i) => short[i] + '=' + v.name).join('\t'));
  push(i32(7)); push(i32(13)); push(i32(1)); push(i32(ln.length)); push(ln);
  // 7/20 encoding
  const ce = enc('UTF-8'); push(i32(7)); push(i32(20)); push(i32(1)); push(i32(ce.length)); push(ce);
  // dictionary termination + data
  push(i32(999)); push(i32(0));
  ds.rows.forEach(row => row.forEach(v => push(f64(v == null || isNaN(v) ? -Number.MAX_VALUE : v))));
  const len = parts.reduce((a, b) => a + b.length, 0), out = new Uint8Array(len); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; });
  return out;
}

const API = { generate, toCSV, toSAV, rng, hashStr };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.GenEngine = API;
})(typeof window !== 'undefined' ? window : globalThis);
