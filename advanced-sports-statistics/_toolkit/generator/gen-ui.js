(function () {
'use strict';
const C = window.GEN_CASES, G = window.GenEngine;
const METHODS = [
  ['descriptive', '敘述統計', 1, 'DES', '選「分析 → 敘述統計 → 描述性統計量」（或「預檢資料」）放入各變數，比對平均數與標準差；也可以畫直方圖看分配形狀。'],
  ['ttest', '獨立樣本 t 檢定', 4, 'TT', '選「分析 → 比較平均數 → 獨立樣本 T 檢定」，檢定變數放結果變數，分組變數放 <code>group</code>，按「定義組別」輸入 1 與 2。先看 Levene 檢定再讀 t 值。'],
  ['anova', '單因子變異數分析', 5, 'AOV', '選「分析 → 比較平均數 → 單因子變異數分析」，依變數放結果變數，因子放 <code>group</code>；「選項」勾描述性統計與變異數同質性檢定，「事後多重比較」可選 Tukey 或 Bonferroni。'],
  ['chisquare', '卡方檢定', 6, 'CHI', '選「分析 → 敘述統計 → 交叉資料表」，列與欄各放一個類別變數，「統計量」勾卡方，「儲存格」勾期望值與列百分比；期望值小於 5 的格子太多時改看 Fisher 精確檢定。'],
  ['correlation', '相關分析', 7, 'COR', '選「分析 → 相關 → 雙變異數」，放入兩個變數、勾 Pearson；先用「圖形 → 散佈圖」看關係是否線性。'],
  ['simpleRegression', '簡單線性迴歸', 7, 'SLR', '選「分析 → 迴歸 → 線性」，依變數放結果、自變數放預測變數；讀模型摘要的 R²、係數表的斜率與 p 值。'],
  ['multipleRegression', '多元線性迴歸', 8, 'MLR', '選「分析 → 迴歸 → 線性」，自變數放入所有預測變數；「統計量」勾共線性診斷，比較標準化係數 Beta 與各自的 p 值。']
];
const SPORTS = [['running', '田徑（跑步）', 'RUN'], ['basketball', '籃球', 'BKB'], ['baseball', '棒球', 'BSB'], ['soccer', '足球', 'SOC'], ['martialArts', '武術', 'MAR'], ['boxing', '拳擊', 'BOX'], ['badminton', '羽毛球', 'BAD'], ['tableTennis', '桌球', 'TTN'], ['tennis', '網球', 'TEN'], ['swimming', '游泳', 'SWM']];
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mByKey = Object.fromEntries(METHODS.map(m => [m[0], m])), sByKey = Object.fromEntries(SPORTS.map(s => [s[0], s]));
const mByAb = Object.fromEntries(METHODS.map(m => [m[3], m[0]])), sByAb = Object.fromEntries(SPORTS.map(s => [s[2], s[0]]));
const KEYCH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function randKey(len, seed) { const r = seed ? G.rng(seed) : Math.random; let s = ''; for (let i = 0; i < len; i++) s += KEYCH[Math.floor(r() * KEYCH.length)]; return s; }
let uid = null, key = randKey(5);

$('gMethod').innerHTML = METHODS.filter(m => C[m[0]]).map(m => `<option value="${m[0]}">${m[1]}（第 ${m[2]} 章）</option>`).join('');
function fillSports() { const m = $('gMethod').value, cur = $('gSport').value; $('gSport').innerHTML = SPORTS.filter(s => C[m] && C[m][s[0]]).map(s => `<option value="${s[0]}">${s[1]}</option>`).join(''); if ([...$('gSport').options].some(o => o.value === cur)) $('gSport').value = cur; }
function cs() { return C[$('gMethod').value][$('gSport').value]; }
function nMin() { const c = cs(), sp = c.spec; return $('gMethod').value === 'anova' || $('gMethod').value === 'ttest' ? sp.groups.length * 3 : $('gMethod').value === 'chisquare' ? 20 : ($('gMethod').value === 'multipleRegression' ? sp.x.length + 10 : 10); }
function paperN() { const sp = cs().spec; return sp.n || (sp.groups ? sp.groups.reduce((a, g) => a + (g.n || 0), 0) : sp.counts ? sp.counts.flat().reduce((a, b) => a + b, 0) : 30); }
function code() { return [sByKey[$('gSport').value][2], mByKey[$('gMethod').value][3], $('gN').value, key].join('-'); }
function readCode(s) { const p = String(s || '').trim().toUpperCase().split('-'); if (p.length !== 4 || !sByAb[p[0]] || !mByAb[p[1]] || !/^\d+$/.test(p[2]) || !p[3]) return false; $('gMethod').value = mByAb[p[1]]; fillSports(); if (![...$('gSport').options].some(o => o.value === sByAb[p[0]])) return false; $('gSport').value = sByAb[p[0]]; $('gN').value = p[2]; key = p[3]; return true; }
let ds = null;
function render() {
  const m = $('gMethod').value, c = cs(), meta = mByKey[m];
  let n = Math.round(+$('gN').value || paperN()); n = Math.max(nMin(), Math.min(500, n)); $('gN').value = n;
  $('gNHint').textContent = `研究原始樣本數 ${paperN()}；可改為 ${nMin()}–500。`;
  $('gCode').value = code();
  ds = G.generate(m, c.spec, n, $('gCode').value);
  const cc = c.case;
  $('scn').innerHTML = `<h2>研究情境</h2><p>${esc(c.description)}</p>
    <div class="case"><span class="tag">研究出處</span><h3>${esc(cc.title)}</h3><p>${esc(cc.explanation)}</p>
    <div class="find"><b>論文報告的數據：</b>${esc(cc.findings)}</div>
    <div class="cite">${esc(cc.citation)}${cc.url ? ` <a href="${esc(cc.url)}" target="_blank" rel="noopener">${esc(cc.doi ? 'doi:' + cc.doi : '原文連結')}</a>` : ''}</div></div>
    <p class="sim-note">這份資料是依上述研究報告的數據「模擬」產生，樣本統計量會與論文報告值一致或非常接近，但每一筆個案都不是真實受試者。若論文使用的分析方法不同（例如調整共變數、重複量數設計），你用 SPSS 算出的檢定統計量可能和論文報告的不同，這是正常的。${c.assumed && c.assumed.length ? '論文沒有報告、由老師設定的參數：' + esc(c.assumed.join('；')) : ''}</p>`;
  $('dict').innerHTML = '<tr><th>變數名稱</th><th>標籤</th><th>測量層級</th><th>數值標籤</th></tr>' + ds.vars.map(v => `<tr><td><code>${esc(v.name)}</code></td><td>${esc(v.label)}</td><td>${v.measure === 'scale' ? '尺度' : '名義'}</td><td>${v.labels ? esc(v.labels.map(l => l[0] + ' = ' + l[1]).join('、')) : ''}</td></tr>`).join('');
  $('prev').innerHTML = '<tr>' + ds.vars.map(v => `<th>${esc(v.name)}</th>`).join('') + '</tr>' + ds.rows.slice(0, 15).map(r => '<tr>' + r.map((x, j) => `<td class="n">${esc(ds.vars[j].labels ? (ds.vars[j].labels.find(l => l[0] === x) || [, x])[1] : x)}</td>`).join('') + '</tr>').join('');
  $('prevN').textContent = `（前 15 筆，共 ${ds.rows.length} 筆）`;
  $('tip').innerHTML = `<h2>在 SPSS 裡怎麼做</h2><p>下載後在 SPSS 選「檔案 → 開啟 → 資料」開啟 .sav。${meta[4]}</p><p class="muted">本方法的完整操作步驟見 <a href="../ch${meta[2]}/#spss">第 ${meta[2]} 章 SPSS 操作</a>。</p>`;
  try { const q = new URLSearchParams({ m, s: $('gSport').value }); history.replaceState(null, '', '?' + q + '#' + code()); } catch (_) {}
}
function dl(bytes, name, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
const fname = ext => `練習資料_${$('gCode').value}.${ext}`;
$('gSav').onclick = () => dl(G.toSAV(ds, `${sByKey[$('gSport').value][1]} ${mByKey[$('gMethod').value][1]} ${$('gCode').value}`), fname('sav'), 'application/octet-stream');
$('gCsv').onclick = () => dl(G.toCSV(ds), fname('csv'), 'text/csv;charset=utf-8');
$('gMethod').onchange = () => { fillSports(); $('gN').value = paperN(); render(); };
$('gSport').onchange = () => { $('gN').value = paperN(); render(); };
$('gN').onchange = render;
$('gNew').onclick = () => { key = randKey(5); render(); };
$('gCode').onchange = () => { if (readCode($('gCode').value)) render(); else { alert('資料代碼格式不對，應類似 BKB-TT-40-K7Q2M'); render(); } };
// 初始：網址的 #代碼 > ?m=&s= > 預設
const qs = new URLSearchParams(location.search);
const fromUrl = readCode(decodeURIComponent(location.hash.slice(1)));
if (!fromUrl) {
  if (qs.get('m') && C[qs.get('m')]) $('gMethod').value = qs.get('m');
  fillSports(); if (qs.get('s') && [...$('gSport').options].some(o => o.value === qs.get('s'))) $('gSport').value = qs.get('s');
  $('gN').value = paperN();
}
render();
// 登入後：代碼跟著帳號固定（同一方法、運動、樣本數，同一人永遠拿到同一份）
try { if (window.firebase && firebase.auth) firebase.auth().onAuthStateChanged(u => { if (u && !fromUrl) { uid = u.uid; key = randKey(5, uid + '|' + $('gMethod').value + '|' + $('gSport').value); render(); } else if (u) uid = u.uid; }); } catch (_) {}
const relock = () => { if (uid) key = randKey(5, uid + '|' + $('gMethod').value + '|' + $('gSport').value); };
$('gMethod').addEventListener('change', () => { relock(); render(); }); $('gSport').addEventListener('change', () => { relock(); render(); });
})();
