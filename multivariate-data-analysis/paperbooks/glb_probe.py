"""分析 GLB：邊界盒、朝上的面在各高度的面積（找層板）、朝前的面在各 x 的面積（找立柱）。用法: python glb_probe.py in.glb"""
import json, struct, sys
import numpy as np
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin0 = b[20 + n + 8:]
def view(i): v = j['bufferViews'][i]; o = v.get('byteOffset', 0); return bin0[o:o + v['byteLength']]
def acc(i, dt, w): a = j['accessors'][i]; return np.frombuffer(view(a['bufferView']), dt, a['count'] * w, a.get('byteOffset', 0)).reshape(-1, w)
p = j['meshes'][0]['primitives'][0]; pos = acc(p['attributes']['POSITION'], np.float32, 3).astype(float); idx = acc(p['indices'], np.uint32, 1).ravel().reshape(-1, 3)
print('nodes', j['nodes']); print('min', pos.min(0).round(3), 'max', pos.max(0).round(3))
A, B, C = pos[idx[:, 0]], pos[idx[:, 1]], pos[idx[:, 2]]; fn = np.cross(B - A, C - A); ar = np.linalg.norm(fn, axis=1) / 2; nn = fn / np.maximum(ar[:, None] * 2, 1e-12); cen = (A + B + C) / 3
for ax, name, lo, hi in ((1, 'up-facing area by y', pos[:, 1].min(), pos[:, 1].max()), (1, 'down-facing area by y', pos[:, 1].min(), pos[:, 1].max())):
    m = nn[:, 1] > 0.85 if name.startswith('up') else nn[:, 1] < -0.85
    h, e = np.histogram(cen[m, 1], bins=60, range=(lo, hi), weights=ar[m]); print(name); print(' '.join(f'{e[i]:.3f}:{h[i]:.3f}' for i in range(60) if h[i] > 0.004))
m = np.abs(nn[:, 0]) > 0.85; h, e = np.histogram(cen[m, 0], bins=60, weights=ar[m]); print('side-facing area by x'); print(' '.join(f'{e[i]:.3f}:{h[i]:.3f}' for i in range(60) if h[i] > 0.004))
m = nn[:, 2] > 0.85; h, e = np.histogram(cen[m, 2], bins=30, weights=ar[m]); print('front-facing area by z'); print(' '.join(f'{e[i]:.3f}:{h[i]:.3f}' for i in range(30) if h[i] > 0.004))
