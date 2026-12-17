"""在第 1、4–8 章作業頁加「換一份資料練習」連結；首頁頂端加入口。可重複執行。
用法：python3 inject_links.py <網站根目錄（含 ch1..ch8、index.html）>"""
import sys, os, re
ROOT = sys.argv[1]
CH = {1: [('descriptive', '敘述統計')], 4: [('ttest', '獨立樣本 t 檢定')], 5: [('anova', '單因子變異數分析')], 6: [('chisquare', '卡方檢定')],
      7: [('correlation', '相關分析'), ('simpleRegression', '簡單線性迴歸')], 8: [('multipleRegression', '多元線性迴歸')]}
MARK = '<!--gen-link-->'
CSS = '<style>.gen-link{margin:18px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:14px 16px;border:1px dashed var(--accent);border-radius:var(--r);background:var(--soft)}.gen-link b{font-weight:600}.gen-link span{color:var(--muted);font-size:13px;flex:1 1 260px}</style>'
for ch, ms in CH.items():
    p = os.path.join(ROOT, f'ch{ch}', 'index.html'); h = open(p, encoding='utf-8').read()
    h = re.sub(re.escape(MARK) + r'.*?' + re.escape(MARK), '', h, flags=re.S)
    btns = ''.join(f'<a class="btn" href="../generator/?m={m}">{lab}：產生練習資料</a>' for m, lab in ms)
    block = f'{MARK}{CSS}<div class="gen-link"><b>想再多練一次？</b>{btns}<span>依已發表研究的數據產生一份新的 .sav，附研究出處。</span></div>{MARK}'
    anchor = '<div class="qlist" id="hw"></div>'
    assert h.count(anchor) == 1, (p, h.count(anchor))
    h = h.replace(anchor, anchor + block, 1)
    open(p, 'w', encoding='utf-8').write(h); print('ch', ch)
p = os.path.join(ROOT, 'index.html'); h = open(p, encoding='utf-8').read()
h = re.sub(re.escape(MARK) + r'.*?' + re.escape(MARK), '', h, flags=re.S)
a = '<a class="top-link" '
if a in h:
    h = h.replace(a, f'{MARK}<a class="top-link" href="generator/" style="margin-left:auto">練習資料產生器</a>{MARK}' + a.replace('class="top-link" ', 'class="top-link" style="margin-left:18px" '), 1)
    open(p, 'w', encoding='utf-8').write(h); print('home')
else:
    print('home: top-link not found')
