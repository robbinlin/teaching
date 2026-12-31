import json,ast,sys,os,re,tempfile
nb=json.load(open(sys.argv[1])); did=sys.argv[2]; os.chdir(tempfile.mkdtemp()); g={}
for c in nb['cells']:
    if c['cell_type']!='code': continue
    s=re.sub(r'DATASET_ID = \d+','DATASET_ID = '+did,''.join(c['source'])); t=ast.parse(s)
    last=t.body.pop() if isinstance(t.body[-1],ast.Expr) else None
    exec(compile(t,'c','exec'),g)
    if last:
        r=eval(compile(ast.Expression(last.value),'c','eval'),g)
        if r is not None: print(str(r)[:500])
print('----'); print(open('my_spec.md').read()[:900])
