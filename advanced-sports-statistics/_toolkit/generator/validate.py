"""逐案檢查 verified/*.json：spec 格式、相關矩陣正定、產生資料後的統計結果。"""
import json, glob, re, subprocess, sys, os
import numpy as np, pandas as pd, pyreadstat
from scipy import stats
os.makedirs('/home/claude/lov/vsav', exist_ok=True)
rows = []
for f in sorted(glob.glob('/home/claude/lov/verified/*.json')):
    for c in json.load(open(f, encoding='utf-8')):
        m, sp, s = c['method'], c.get('spec') or {}, c['sport']
        issues = []
        if c.get('status') not in ('kept', 'replaced'):
            rows.append((s, m, c.get('status'), 'SKIP', '')); continue
        for k in ('description', 'case', 'evidence'):
            if not c.get(k): issues.append('缺 ' + k)
        if not (c.get('case') or {}).get('doi') and not (c.get('case') or {}).get('url'): issues.append('缺 DOI/URL')
        names = []
        def var(v):
            if not re.fullmatch(r'[a-z][a-z0-9_]{0,11}', v.get('name', '')): issues.append('變數名不合規 ' + str(v.get('name')))
            names.append(v.get('name'))
        try:
            if m == 'descriptive': [var(v) for v in sp['vars']]
            elif m in ('correlation', 'simpleRegression'): var(sp['x']); var(sp['y'])
            elif m == 'multipleRegression':
                [var(v) for v in sp['x']]; var(sp['y'])
                R = np.array(sp['corr']);
                if R.shape != (len(sp['x']) + 1,) * 2: issues.append('corr 維度錯')
                elif np.linalg.eigvalsh(R).min() <= 0: issues.append('corr 非正定')
            elif m in ('ttest', 'anova'):
                var(sp['group']); var(sp['y'])
                if len(sp['groups']) != len(sp['group']['levels']): issues.append('組數與 levels 不符')
            elif m == 'chisquare': var(sp['row']); var(sp['col'])
        except Exception as e:
            issues.append('spec 錯 ' + repr(e))
        if len(set(names)) != len(names): issues.append('變數名重複')
        res = ''
        if not issues:
            out = f'/home/claude/lov/vsav/{s}_{m}.sav'
            p = subprocess.run(['node', '-e', f'''const G=require("/home/claude/lov/site/gen-engine.js");const c={json.dumps(c, ensure_ascii=False)};
const sp=c.spec;const n=sp.n||(sp.groups?sp.groups.reduce((a,g)=>a+(g.n||0),0):sp.counts?sp.counts.flat().reduce((a,b)=>a+b,0):30);
require("fs").writeFileSync("{out}",G.toSAV(G.generate(c.method,sp,Math.max(n,10),"CHECK-1"),"check"));'''], capture_output=True, text=True)
            if p.returncode: issues.append('產生失敗 ' + p.stderr.strip()[:200])
            else:
                df, meta = pyreadstat.read_sav(out)
                try:
                    if m == 'descriptive': res = '; '.join(f"{v['name']} {df[v['name']].mean():.2f}±{df[v['name']].std():.2f} (目標 {v['mean']}±{v['sd']})" for v in sp['vars'])
                    elif m in ('correlation', 'simpleRegression'):
                        r, p_ = stats.pearsonr(df[sp['x']['name']], df[sp['y']['name']]); res = f"n={len(df)} r={r:.3f} (目標 {sp['r']}) p={p_:.3g}"
                    elif m == 'multipleRegression':
                        X = np.c_[np.ones(len(df)), df[[v['name'] for v in sp['x']]]]; y = df[sp['y']['name']].values
                        b = np.linalg.lstsq(X, y, rcond=None)[0]; r2 = 1 - ((y - X @ b) ** 2).sum() / ((y - y.mean()) ** 2).sum(); res = f"n={len(df)} R²={r2:.3f}"
                    elif m in ('ttest', 'anova'):
                        g = [df[df[sp['group']['name']] == l['code']][sp['y']['name']] for l in sp['group']['levels']]
                        t = stats.ttest_ind(*g) if m == 'ttest' else stats.f_oneway(*g)
                        res = f"n={len(df)} " + ' / '.join(f"{x.mean():.2f}±{x.std():.2f}" for x in g) + f" stat={t.statistic:.2f} p={t.pvalue:.3g}"
                    elif m == 'chisquare':
                        tab = pd.crosstab(df[sp['row']['name']], df[sp['col']['name']]); chi = stats.chi2_contingency(tab)
                        res = f"n={len(df)} χ²={chi.statistic:.2f} p={chi.pvalue:.3g} 期望值<5 格數={int((chi.expected_freq < 5).sum())}"
                except Exception as e:
                    issues.append('檢定失敗 ' + repr(e))
        rows.append((s, m, c['status'], '; '.join(issues) or 'OK', res))
for r in rows: print(' | '.join(map(str, r)))
print('TOTAL', len(rows), 'OK', sum(r[3] == 'OK' for r in rows))
