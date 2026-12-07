"""(工具組) 求各張投影片在講解影片中的開始秒數，輸出給 chN/slides/times.js 使用。
預期目錄：decks/img2/chN/p-NN.jpg（render_decks.py 轉出的投影片圖）、videos/chN_zh.mp4（講解影片）。
影片畫面的投影片區域是 1920x1080 中間的 1440x1080；下方 20% 有字幕與人像，比對時排除。
跑完務必抽查：相似度低或片段很短的投影片，擷取影片畫面與投影片並排目視確認。"""
import json, os, subprocess, sys, glob
import numpy as np
from PIL import Image

D = os.path.dirname(os.path.abspath(__file__))
c = int(sys.argv[1])
W, H, FPS = 64, 48, 2
KEEP = int(H * 0.80)                      # drop bottom 20% (subtitles, avatar)


def norm(a):
    a = a[:KEEP].astype(float).ravel()
    a = a - a.mean()
    return a / (np.linalg.norm(a) + 1e-6)


slides = sorted(glob.glob(f'{D}/decks/img2/ch{c}/p-*.jpg'))
S = np.stack([norm(np.array(Image.open(p).convert('L').resize((W, H), Image.BILINEAR))) for p in slides])
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/videos/ch{c}_zh.mp4', '-vf',
                      f'fps={FPS},crop=1440:1080:240:0,scale={W}:{H}:flags=bilinear,format=gray', '-f', 'rawvideo', '-'],
                     capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W)
X = np.stack([norm(f) for f in F])
sim = X @ S.T                             # frames x slides
cost = 1 - sim
T, K = cost.shape
STEP = {0: 0.0, 1: 0.15, 2: 0.6, 3: 1.2}  # penalty for advancing k slides
INF = 1e9
dp = np.full((T, K), INF); bp = np.zeros((T, K), int)
dp[0] = cost[0] + np.arange(K) * 0.6      # prefer starting on slide 1
for t in range(1, T):
    for k in range(K):
        best, arg = INF, k
        for s, pen in STEP.items():
            j = k - s
            if j >= 0 and dp[t - 1, j] + pen < best:
                best, arg = dp[t - 1, j] + pen, j
        dp[t, k] = best + cost[t, k]; bp[t, k] = arg
path = np.zeros(T, int); path[-1] = int(np.argmin(dp[-1]))
for t in range(T - 1, 0, -1):
    path[t - 1] = bp[t, path[t]]

start, seen = {}, {}
for t, k in enumerate(path):
    start.setdefault(k + 1, t / FPS)
    seen.setdefault(k + 1, []).append(sim[t, k])
os.makedirs(f'{D}/align', exist_ok=True)
json.dump({str(k): v for k, v in sorted(start.items())}, open(f'{D}/align/ch{c}.json', 'w'))
missing = [k for k in range(1, K + 1) if k not in start]
print(f'ch{c}: {T / FPS:.0f}s, {K} slides, matched {len(start)}, missing {missing}')
for k in sorted(start):
    s = np.array(seen[k]); other = np.sort(sim[path == k - 1], axis=1)
    print(f'  s{k:02d} @{start[k]:7.1f}s dur {len(s) / FPS:6.1f}s  sim mean {s.mean():.2f} min {s.min():.2f}  margin {np.mean(other[:, -1] - other[:, -2]):.2f}')
