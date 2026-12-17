"""組出 generator/index.html：base.css、auth、引擎、UI、查證過的案例。
用法：python3 build_gen.py <toolkit 目錄> <verified 目錄> <輸出 index.html>"""
import json, os, sys, glob
T, V, OUT = sys.argv[1:4]
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(p, encoding='utf-8').read()
cases = {}
for f in sorted(glob.glob(os.path.join(V, '*.json'))):
    for c in json.load(open(f, encoding='utf-8')):
        if c.get('status') not in ('kept', 'replaced') or not c.get('spec'):
            continue
        cases.setdefault(c['method'], {})[c['sport']] = {k: c[k] for k in ('description', 'case', 'spec', 'assumed') if k in c}
page = rd(os.path.join(H, 'gen-page.html'))
SDK = ''.join('<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-%s-compat.js"></script>' % m for m in ('app', 'auth', 'firestore'))
page = (page.replace('/*__BASE_CSS__*/', rd(os.path.join(T, 'base.css')))
            .replace('/*__AUTH_CSS__*/', rd(os.path.join(T, 'auth.css')))
            .replace('/*__CASES__*/', 'window.GEN_CASES=' + json.dumps(cases, ensure_ascii=False).replace('</', '<\\/') + ';')
            .replace('/*__ENGINE__*/', rd(os.path.join(H, 'gen-engine.js')))
            .replace('/*__UI__*/', rd(os.path.join(H, 'gen-ui.js')))
            .replace('<!--__AUTH__-->', SDK + '<script>' + rd(os.path.join(T, 'auth.js')) + '</script>'))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(page)
print('cases:', {m: len(v) for m, v in cases.items()}, 'bytes', len(page))
