"""用 Blender 產生「案件書」模型（圓弧書脊、書殼、書頁、書溝、書頭布），輸出 GLB。
用法: blender -b --python blender/make_casebook.py -- assets/casebook.glb
座標（Blender）：X=厚度、Y=深度（書脊在 -Y）、Z=高度；匯出後 glTF：x 厚、y 高、z 深（書脊在 +z）。
材質名稱供網頁端對應：cover（封面，貼封面圖）、spine（書脊，貼書背圖）、leather（素色書皮）、pages、gold。UV 由網頁端依座標計算。"""
import bpy, bmesh, sys, math
out = sys.argv[sys.argv.index('--') + 1]
T, H, D = 0.25, 0.74, 0.42          # 與 library.html 的 BoxGeometry 一致
CT = 0.016                           # 書殼厚
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {n: bpy.data.materials.new(n) for n in ('cover', 'spine', 'leather', 'pages', 'gold')}
order = list(mats)
bm = bmesh.new()

def prism(profile, z0, z1, mat, cap=True):
    """把 XY 平面上的封閉輪廓（逆時針）沿 Z 拉伸；回傳 (側面列表, 全部面)。"""
    lo = [bm.verts.new((x, y, z0)) for x, y in profile]; hi = [bm.verts.new((x, y, z1)) for x, y in profile]
    n = len(profile); sides = []
    for i in range(n):
        j = (i + 1) % n; sides.append(bm.faces.new((lo[i], lo[j], hi[j], hi[i])))
    faces = list(sides)
    if cap: faces += [bm.faces.new(hi), bm.faces.new(lo[::-1])]
    for f in faces: f.material_index = order.index(mat)
    return sides, faces

def box(x0, x1, y0, y1, z0, z1, mat, bevel=0.0):
    sides, faces = prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, mat)
    if bevel:
        edges = list({e for f in faces for e in f.edges}); verts = {v for f in faces for v in f.verts}
        r = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, profile=0.5, affect='EDGES')
        faces = list({f for v in (set(r['verts']) | {v for v in verts if v.is_valid}) for f in v.link_faces})
        for f in faces: f.material_index = order.index(mat)
    return faces

# 1) 前後書殼（+X 為封面）：外側大面貼封面圖，其餘是素色書皮
Y0 = -D / 2 + 0.052
for sgn in (1, -1):
    xa, xb = sorted((sgn * (T / 2 - CT), sgn * T / 2))
    for f in box(xa, xb, Y0, D / 2, -H / 2, H / 2, 'leather', bevel=0.0045):
        if sgn > 0 and f.normal.x > 0.9: f.material_index = order.index('cover')

# 2) 書溝（書殼與書脊之間凹下去的一條）
G = 0.007
box(-(T / 2 - G), T / 2 - G, -D / 2 + 0.028, Y0 + 0.004, -H / 2 + 0.001, H / 2 - 0.001, 'leather')

# 3) 圓弧書脊：沿高度分段，金線位置（對應書背貼圖上的金線）微微凸起
def arc(extra, n=14):
    """書脊外輪廓，從 -X 側到 +X 側；中央凸到 y=-D/2。"""
    pts = []
    for i in range(n + 1):
        a = math.pi * (0.10 + 0.80 * i / n); r = T / 2 + extra
        pts.append((-math.cos(a) * r, -D / 2 + 0.034 - math.sin(a) * (0.034 + extra)))
    return pts
bands = [(0.905, 0.962), (0.052, 0.098)]                      # 書背貼圖上下兩組金線的 v 範圍
def bump(v):
    for a, b in bands:
        if a <= v <= b: return 0.0045
    return 0.0
vs = sorted({0.0, 1.0} | {x for a, b in bands for x in (a - 0.006, a, b, b + 0.006)})
rings = []
for v in vs:
    z = -H / 2 + v * H
    rings.append([bm.verts.new((x, y, z)) for x, y in arc(bump(v))])
si = order.index('spine'); li = order.index('leather')
for a, b in zip(rings, rings[1:]):
    for i in range(len(a) - 1):
        bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])).material_index = si
back_y = -D / 2 + 0.040                                        # 書脊內側封口
for ring, flip in ((rings[0], False), (rings[-1], True)):
    z = ring[0].co.z; inner = [bm.verts.new((ring[-1].co.x, back_y, z)), bm.verts.new((ring[0].co.x, back_y, z))]
    loop = ring + inner
    bm.faces.new(loop if flip else loop[::-1]).material_index = li

# 4) 書頁：前口微凹
px = T / 2 - CT - 0.0015; py0 = -D / 2 + 0.048; py1 = D / 2 - 0.016; pz = H / 2 - 0.016
prof = [(-px, py0), (px, py0)] + [(px - 2 * px * i / 8, py1 - 0.009 * math.sin(math.pi * i / 8)) for i in range(9)]
prism(prof, -pz, pz, 'pages')

# 5) 書頭布（上下各一小條金色）
for z0, z1 in ((pz - 0.002, pz + 0.008), (-pz - 0.008, -pz + 0.002)):
    box(-px, px, -D / 2 + 0.030, py0 + 0.006, z0, z1, 'gold', bevel=0.002)

bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
for f in bm.faces: f.smooth = True
for e in bm.edges:
    if len(e.link_faces) == 2:
        e.smooth = e.calc_face_angle(0.0) < math.radians(38) and e.link_faces[0].material_index == e.link_faces[1].material_index or \
                   (e.calc_face_angle(0.0) < math.radians(38) and {order[f.material_index] for f in e.link_faces} <= {'cover', 'leather'})
me = bpy.data.meshes.new('casebook'); bm.to_mesh(me); bm.free()
for m in order: me.materials.append(mats[m])
ob = bpy.data.objects.new('casebook', me); bpy.context.scene.collection.objects.link(ob)
print('faces', len(me.polygons), 'verts', len(me.vertices), 'dims', tuple(round(d, 3) for d in ob.dimensions))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_apply=True, export_texcoords=False, export_normals=True, export_materials='EXPORT')
