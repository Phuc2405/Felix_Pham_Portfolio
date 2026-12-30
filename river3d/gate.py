# gate.py: an old village gate and a banyan tree, made in Blender without its window. Worn edges and moss come from the shape itself; the light in the corners is baked into the points.
import bpy, bmesh, math, random, sys, json, struct, base64
from mathutils import Vector, noise
random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
def link(me, name):
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o
def act(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def apply(o):
    act(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def box(bm, c, s, rz=0):
    r = bmesh.ops.create_cube(bm, size=1); vs = r['verts']
    for v in vs:
        p = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
        v.co = Vector((p.x * math.cos(rz) - p.y * math.sin(rz), p.x * math.sin(rz) + p.y * math.cos(rz), p.z)) + Vector(c)
def rough(o, amt, size, vox, tris):
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; apply(o)
    me = o.data; me.update(); N = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, N):
        q = noise.fractal(v.co * size, 1.0, 2.0, 4); v.co += n * (q * amt)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / (len(me.polygons) * 2)); apply(o)
# ---- the wall of the gate: 2 thick posts, an arch, a small upper floor
bm = bmesh.new(); box(bm, (0, 0, 1.75), (4.4, 0.95, 3.5)); box(bm, (0, 0, 3.62), (4.75, 1.2, 0.2)); box(bm, (0, 0, 4.35), (2.5, 0.8, 1.35)); box(bm, (-2.75, 0, 1.05), (1.5, 0.5, 2.1)); box(bm, (2.75, 0, 1.05), (1.5, 0.5, 2.1))
for x in (-1.75, 1.75):
    box(bm, (x, -0.5, 1.75), (0.5, 0.16, 3.5)); box(bm, (x, 0.5, 1.75), (0.5, 0.16, 3.5)); box(bm, (x, 0, 0.16), (0.98, 1.3, 0.32))
for x in (-2.05, 2.05): box(bm, (x, 0, 4.0), (0.34, 0.5, 0.7)); box(bm, (x, 0, 4.4), (0.46, 0.62, 0.12))
for x in (-3.3, 3.3): box(bm, (x, 0, 1.25), (0.5, 0.62, 2.5)); box(bm, (x, 0, 2.55), (0.62, 0.74, 0.14))
me = bpy.data.meshes.new('wall'); bm.to_mesh(me); wall = link(me, 'wall')
bm = bmesh.new(); pts = [(-0.95, -0.2), (0.95, -0.2), (0.95, 1.75)] + [(0.95 * math.cos(a), 1.75 + 0.95 * math.sin(a)) for a in [i * math.pi / 14 for i in range(1, 14)]] + [(-0.95, 1.75)]
f = [bm.verts.new((x, -2, z)) for x, z in pts]; b = [bm.verts.new((x, 2, z)) for x, z in pts]; bm.faces.new(f[::-1]); bm.faces.new(b)
for i in range(len(pts)): j = (i + 1) % len(pts); bm.faces.new((f[i], f[j], b[j], b[i]))
for x in (-0.62, 0.62): box(bm, (x, 0, 4.4), (0.34, 3, 0.6))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('cut'); bm.to_mesh(me); cut = link(me, 'cut')
m = wall.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = 0.05; m = wall.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = cut
act(wall); apply(wall); bpy.data.objects.remove(cut); rough(wall, 0.035, 2.3, 0.05, 2700)
# ---- 2 small roofs, bent up at the corners
def roof(cx, cz, w, d, h, bend):
    bm = bmesh.new(); nu, nv = (18, 3) if w > 2 else (10, 2)
    for s in (-1, 1):
        g = []
        for i in range(nu + 1):
            row = []
            for j in range(nv + 1):
                u = i / nu * 2 - 1; v = j / nv; q = abs(u) ** 3
                x = cx + u * w / 2 * (0.86 + 0.14 * (1 - v)); y = s * d / 2 * (1 - v); z = cz + h * (v ** 1.25) + bend * q * (1 - v * 0.55) + 0.03 * (i % 2)
                row.append(bm.verts.new((x, y, z)))
            g.append(row)
        for i in range(nu):
            for j in range(nv): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]) if s < 0 else (g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002); me = bpy.data.meshes.new('roof'); bm.to_mesh(me); o = link(me, 'roof'); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = 0.1; apply(o); return o
roofs = [roof(0, 5.0, 3.5, 1.7, 0.75, 0.3)]
for s in (-1, 1): roofs.append(roof(s * 2.75, 2.1, 1.45, 0.95, 0.36, 0.1))
bm = bmesh.new(); prev = None
for i in range(9): u = i / 8 * 2 - 1; box(bm, (u * 1.5, 0, 5.8 + 0.2 * abs(u) ** 3), (0.42, 0.2, 0.2))
me = bpy.data.meshes.new('ridge'); bm.to_mesh(me); ridge = link(me, 'ridge'); rough(ridge, 0.015, 3, 0.045, 260)
# ---- the banyan: a graph of points with a thickness, closed into one skin
V, E, R = [], [], []
def limb(a, pts, r0, r1):
    k = a; n = len(pts)
    for i, p in enumerate(pts):
        V.append(p); R.append(r0 + (r1 - r0) * ((i + 1) / n)); E.append((k, len(V) - 1)); k = len(V) - 1
    return k
B = Vector((5.6, 0.9, 0)); V.append(tuple(B + Vector((0, 0, 0.2)))); R.append(0.78)
t1 = limb(0, [tuple(B + Vector((0.05, 0, 0.9))), tuple(B + Vector((-0.1, 0.05, 1.8))), tuple(B + Vector((0, 0, 2.7)))], 0.7, 0.55)
tips = []
for i, (dx, dy, dz) in enumerate([(-2.5, -0.5, 2.3), (-1.3, 1.7, 3.0), (1.0, 1.9, 2.5), (2.6, 0.2, 2.2), (1.1, -1.8, 2.7), (-0.6, -1.7, 3.3), (0.2, 0.2, 3.9)]):
    p = [tuple(B + Vector((dx * q + 0.14 * math.sin(i + q * 5), dy * q + 0.14 * math.cos(i * 2 + q * 5), 2.7 + dz * (q ** 0.8)))) for q in (0.3, 0.62, 1)]; limb(t1, p, 0.36, 0.13); tips.append(p)
for i in range(9):
    a = i / 9 * 6.283 + 0.2; L = 1.25 + 0.5 * math.sin(i * 2.7); limb(0, [tuple(B + Vector((math.cos(a) * 0.62, math.sin(a) * 0.62, 0.3))), tuple(B + Vector((math.cos(a + 0.12) * L, math.sin(a + 0.12) * L, 0.02))), tuple(B + Vector((math.cos(a + 0.2) * L * 1.4, math.sin(a + 0.2) * L * 1.4, -0.22)))], 0.3, 0.09)
me = bpy.data.meshes.new('tree'); me.from_pydata([tuple(v) for v in V], E, []); tree = link(me, 'tree'); m = tree.modifiers.new('k', 'SKIN'); act(tree)
for i, sk in enumerate(tree.data.skin_vertices[0].data): sk.radius = (R[i], R[i]); sk.use_root = i == 0
m = tree.modifiers.new('u', 'SUBSURF'); m.levels = 2; apply(tree)
# roots that hang from the limbs down to the ground, some grown into posts
bm = bmesh.new()
for n in range(17):
    p = tips[n % 6][random.choice((0, 1, 2))]; x, y, z = p[0] + random.uniform(-0.12, 0.12), p[1] + random.uniform(-0.12, 0.12), p[2]; thick = 0.075 if n % 4 == 0 else 0.026; end = -0.2 if n % 4 == 0 or n % 3 == 0 else z * random.uniform(0.35, 0.6); ring = []
    for i in range(8):
        q = i / 7; cx = x + 0.09 * math.sin(q * 5 + n); cy = y + 0.09 * math.cos(q * 4 + n * 2); cz = z + (end - z) * q; r = thick * (1 + 0.7 * q * q * (end < 0)); ring.append([bm.verts.new((cx + r * math.cos(a), cy + r * math.sin(a), cz)) for a in (0, 1.571, 3.1416, 4.712)])
    for a, b in zip(ring, ring[1:]):
        for j in range(4): bm.faces.new((a[j], b[j], b[(j + 1) % 4], a[(j + 1) % 4]))
me = bpy.data.meshes.new('hang'); bm.to_mesh(me); hang = link(me, 'hang')
m = tree.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = 0.055; apply(tree); me = tree.data; N = [v.normal.copy() for v in me.vertices]
for v, n in zip(me.vertices, N):
    a = math.atan2(v.co.y - B.y, v.co.x - B.x); low = max(0, 1 - v.co.z / 3.4); v.co += n * (0.11 * low * math.sin(a * 11 + v.co.z * 0.9 + 2 * noise.noise(v.co * 0.9)) + 0.05 * noise.fractal(Vector((v.co.x * 3, v.co.y * 3, v.co.z * 0.8)), 1, 2, 3))
m = tree.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 2700 / (len(me.polygons) * 2)); apply(tree)
# ---- what each point is, and its colour
def lin(h): h = h.lstrip('#'); return Vector([((c / 255 + 0.055) / 1.055) ** 2.4 if c > 10 else c / 3294 for c in (int(h[i:i + 2], 16) for i in (0, 2, 4))])
KIND = {'stone': int(sys.argv[sys.argv.index('--') + 2]), 'clay': int(sys.argv[sys.argv.index('--') + 3]), 'wood': int(sys.argv[sys.argv.index('--') + 4])}
objs = [wall] + roofs + [ridge, tree, hang]
g = bpy.data.meshes.new('ground'); g.from_pydata([(-14, -14, 0), (14, -14, 0), (14, 14, 0), (-14, 14, 0)], [], [(0, 1, 2, 3)]); link(g, 'ground')
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 48; S.world = bpy.data.worlds.new('w')
try: S.world.light_settings.distance = 2.2
except Exception: pass
out = {'p': [], 'n': [], 'c': [], 'a': [], 'k': []}; mix = lambda a, b, q: a + (b - a) * max(0, min(1, q)); sm = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(max(0, min(1, (x - a) / (b - a))))
for o in objs:
    act(o); me = o.data; m = o.modifiers.new('t', 'TRIANGULATE'); apply(o); me = o.data
    for p in me.polygons: p.use_smooth = True
    ca = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); ca = me.color_attributes['ao']; kind = o.name.split('.')[0]
    sharp = math.cos(math.radians(38))
    for p in me.polygons:
        for i in p.vertices:
            v = me.vertices[i]; c = v.co; ao = ca.data[i].color[0]; f = noise.fractal(c * 1.3, 1, 2, 4) * 0.5 + 0.5; h = noise.fractal(c * 4.1 + Vector((9, 3, 1)), 1, 2, 3) * 0.5 + 0.5; up = v.normal.z
            if kind in ('wall', 'ridge'):
                col = mix(lin('#dcc391'), lin('#efe2c4'), h); stain = sm(0.52, 0.75, f) * 0.8; col = mix(col, lin('#8b7a60'), stain * 0.75); brick = sm(0.6, 0.68, noise.fractal(c * 0.95 + Vector((4, 8, 2)), 1, 2, 3) * 0.5 + 0.5) if kind == 'wall' and c.z < 3.4 else 0
                rows = 1 if (c.z * 7.5) % 1 > 0.2 else 0; col = mix(col, mix(lin('#93694f'), lin('#b27f60'), rows), brick); col = mix(col, lin('#6c8a45'), max(sm(0.45, 0.8, up) * sm(0.4, 0.62, f), sm(0.6, 0.0, c.z) * sm(0.35, 0.6, h) * 0.85)); k = 'stone'
            elif kind == 'roof': row = int((c.z * 9) % 2); col = mix(lin('#a8543c'), lin('#7d4a3a'), f * 0.9 + row * 0.15); col = mix(col, lin('#71863f'), sm(0.5, 0.75, h) * 0.75); k = 'clay'
            else: col = mix(lin('#7a6148'), lin('#a58d6b'), h); col = mix(col, lin('#6f8a48'), sm(0.5, 0.75, f) * sm(-0.2, 0.6, up + 0.25) * 0.7 * sm(3.4, 0.2, c.z)); k = 'wood'
            n = v.normal if v.normal.dot(p.normal) > sharp else p.normal
            out['p'] += [c.x, c.z, -c.y]; out['n'] += [n.x, n.z, -n.y]; out['c'] += list(col); out['a'].append(ao); out['k'].append(KIND[k])
    print('PART', o.name, len(me.polygons), 'ao', round(min(d.color[0] for d in ca.data), 2), round(sum(d.color[0] for d in ca.data) / len(ca.data), 2))
# corners that are the same are stored once
P = [round(v * 1000) for v in out['p']]; seen = {}; idx = []; ver = []
for i in range(len(out['a'])):
    key = (*P[i * 3:i * 3 + 3], out['k'][i])
    if key not in seen: seen[key] = len(ver); ver.append(i)
    idx.append(seen[key])
s8 = lambda v: max(-127, min(127, round(v * 127))); u8 = lambda v: max(0, min(255, round(v * 255)))
buf = struct.pack('<II', len(ver), len(idx)); buf += b''.join(struct.pack('<3h', *P[i * 3:i * 3 + 3]) for i in ver); buf += b''.join(struct.pack('<H', i) for i in idx)
buf += b''.join(struct.pack('<5B', *[u8(max(0, v) ** 0.5) for v in out['c'][i * 3:i * 3 + 3]], u8(out['a'][i]), out['k'][i]) for i in ver)
tip = [[round(q[0], 2), round(q[2], 2), round(-q[1], 2)] for p in tips for q in p[1:]]
open(sys.argv[sys.argv.index('--') + 1], 'w').write('// made by gate.py in Blender: an old village gate and the trunk of a banyan\nexport const TIPS = ' + json.dumps(tip) + ';\nexport const GATE = "' + base64.b64encode(buf).decode() + '";\n')
print('DONE', len(ver), 'points', len(idx) // 3, 'triangles', len(buf), 'bytes')
