"""教師用：70 個案例的查證紀錄頁。用法：python3 build_verify.py <verified dir> <cases dir> <out.html>"""
import json, glob, os, sys, html
V, C, OUT = sys.argv[1:4]
e = lambda s: html.escape(str(s or ''))
M = {'descriptive':'敘述統計','correlation':'相關','simpleRegression':'簡單迴歸','multipleRegression':'多元迴歸','ttest':'t 檢定','anova':'變異數分析','chisquare':'卡方檢定'}
S = {'running':'田徑','basketball':'籃球','baseball':'棒球','soccer':'足球','martialArts':'武術','boxing':'拳擊','badminton':'羽毛球','tableTennis':'桌球','tennis':'網球','swimming':'游泳'}
rows = []; kept = 0
for f in sorted(glob.glob(V + '/*.json')):
    sp = os.path.basename(f)[:-5]; old = json.load(open(os.path.join(C, sp + '.json'), encoding='utf-8'))
    for c in json.load(open(f, encoding='utf-8')):
        o = old.get(c['method'], {}); kept += c['status'] == 'kept'
        rows.append(f"""<details><summary><b>{e(S.get(c['sport'],c['sport']))}・{e(M[c['method']])}</b> <span class="st {c['status']}">{'保留' if c['status']=='kept' else '替換'}</span> {e(c['case']['title'])}</summary>
<div class="g"><div><h4>原案例</h4><p>{e(o.get('caseTitle'))}</p><p class="m">{e(o.get('findings'))}</p><p class="m">{e(o.get('caseUrl'))}</p></div>
<div><h4>新出處</h4><p>{e(c['case']['citation'])} <a href="{e(c['case'].get('url'))}" target="_blank" rel="noopener">{e(c['case'].get('doi') or '連結')}</a></p><p class="m">{e(c['case']['findings'])}</p></div></div>
<h4>原文引文</h4><ul>{''.join('<li>'+e(x)+'</li>' for x in c.get('evidence',[]))}</ul>
{('<h4>老師設定（非論文報告）</h4><ul>'+''.join('<li>'+e(x)+'</li>' for x in c['assumed'])+'</ul>') if c.get('assumed') else ''}
<h4>查證說明</h4><p class="m">{e(c.get('notes'))}</p></details>""")
page = f"""<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>練習資料案例查證紀錄</title>
<style>:root{{--bg:#F5F4EE;--s:#fff;--ink:#152826;--mu:#566865;--line:#D8DCD4;--ac:#0B7A80;--am:#B4530A}}
@media (prefers-color-scheme:dark){{:root{{--bg:#0E1716;--s:#152220;--ink:#E4ECE9;--mu:#9AAEA9;--line:#2B3B38;--ac:#45C1C6;--am:#F0A24A}}}}
body{{margin:0;background:var(--bg);color:var(--ink);font:14px/1.7 "Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}}main{{max-width:1000px;margin:0 auto;padding:28px 16px 60px}}
h1{{font-size:24px;margin:0 0 6px}}details{{background:var(--s);border:1px solid var(--line);border-radius:10px;margin:10px 0;padding:10px 14px}}summary{{cursor:pointer}}
.st{{font-size:12px;padding:1px 8px;border-radius:99px;margin:0 6px}}.st.kept{{background:#d8f0e3;color:#1E7B45}}.st.replaced{{background:#fbe7d6;color:#8a3d06}}
.g{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}@media (max-width:700px){{.g{{grid-template-columns:1fr}}}}h4{{margin:12px 0 4px;font-size:13px;color:var(--ac)}}.m{{color:var(--mu);font-size:13px;word-break:break-word}}a{{color:var(--ac)}}ul{{margin:4px 0;padding-left:20px;font-size:13px}}</style></head>
<body><main><p><a href="../../teacher/">← 教師頁面</a>　<a href="../">練習資料產生器</a></p><h1>練習資料案例查證紀錄</h1>
<p class="m">共 {len(rows)} 個案例（10 種運動 × 7 種方法）：保留 {kept} 個、替換 {len(rows)-kept} 個。每個新出處都有 DOI 或 PubMed Central 連結，「原文引文」是從論文摘要或全文逐字摘錄；所有 DOI 已用 OpenAlex 核對存在、無撤稿。</p>
{''.join(rows)}</main></body></html>"""
open(OUT, 'w', encoding='utf-8').write(page); print(len(rows), 'kept', kept)
