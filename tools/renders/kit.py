"""Shared building blocks for the Blender renders: meshes, materials, plants, sky, output.

Coordinates follow the live model in src/film/house.ts: x right, y up, z towards the street (metres).
They are converted to Blender's z-up space when a mesh is written.
"""
import math
import os
import random

import bpy
import numpy as np
from mathutils import Vector


def to_blender(p):
    return (p[0], -p[2], p[1])


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATERIALS.clear()


# ---------------------------------------------------------------- materials

MATERIALS = {}


class Nodes:
    def __init__(self, tree):
        self.tree = tree

    def add(self, kind, inputs=None, **props):
        node = self.tree.nodes.new('ShaderNode' + kind)
        for key, value in props.items():
            setattr(node, key, value)
        for key, value in (inputs or {}).items():
            socket = node.inputs[key]
            if isinstance(value, bpy.types.NodeSocket):
                self.tree.links.new(value, socket)
            else:
                socket.default_value = value
        return node

    def ramp(self, fac, stops):
        node = self.add('ValToRGB', {'Fac': fac})
        elements = node.color_ramp.elements
        while len(elements) < len(stops):
            elements.new(0.5)
        for element, (pos, color) in zip(elements, stops):
            element.position = pos
            element.color = rgb(color)
        return node.outputs['Color']

    def mix(self, fac, a, b, blend='MIX'):
        node = self.add('Mix', data_type='RGBA', blend_type=blend)
        for index, value in ((0, fac), (6, a), (7, b)):
            socket = node.inputs[index]
            if isinstance(value, bpy.types.NodeSocket):
                self.tree.links.new(value, socket)
            else:
                socket.default_value = value
        return node.outputs[2]

    def math(self, op, a, b=0.0):
        node = self.add('Math', operation=op)
        for index, value in enumerate((a, b)):
            if isinstance(value, bpy.types.NodeSocket):
                self.tree.links.new(value, node.inputs[index])
            else:
                node.inputs[index].default_value = value
        return node.outputs[0]

    def uv(self, scale=(1, 1, 1), rotation=0.0):
        coord = self.add('TexCoord')
        mapping = self.add('Mapping', {'Vector': coord.outputs['UV'], 'Scale': scale})
        mapping.inputs['Rotation'].default_value[2] = rotation
        return mapping.outputs['Vector']

    def noise(self, vector, scale, detail=4.0, rough=0.55):
        return self.add(
            'TexNoise', {'Vector': vector, 'Scale': scale, 'Detail': detail, 'Roughness': rough}
        ).outputs['Fac']

    def bump(self, height, strength=0.2, distance=0.01):
        return self.add(
            'Bump', {'Height': height, 'Strength': strength, 'Distance': distance}
        ).outputs['Normal']


def rgb(value):
    """sRGB hex (or a linear tuple) to a linear RGBA tuple."""
    if not isinstance(value, str):
        return tuple(value) + (1.0,) * (4 - len(value))
    value = value.lstrip('#')
    channels = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels) + (1.0,)


def material(name):
    """Register a material builder. Materials are created once per scene, on first use."""

    def wrap(fn):
        def get(*args, **kwargs):
            key = name + repr(args) + repr(sorted(kwargs.items()))
            if key not in MATERIALS:
                mat = bpy.data.materials.new(key[:60])
                mat.use_nodes = True
                mat.node_tree.nodes.clear()
                n = Nodes(mat.node_tree)
                out = n.add('OutputMaterial')
                shader = fn(n, *args, **kwargs)
                mat.node_tree.links.new(shader, out.inputs['Surface'])
                MATERIALS[key] = mat
            return MATERIALS[key]

        return get

    return wrap


def principled(n, color, rough=0.6, metal=0.0, normal=None, **extra):
    inputs = {'Base Color': color if isinstance(color, bpy.types.NodeSocket) else rgb(color)}
    inputs.update({'Roughness': rough, 'Metallic': metal})
    if normal:
        inputs['Normal'] = normal
    inputs.update(extra)
    return n.add('BsdfPrincipled', inputs).outputs['BSDF']


@material('plain')
def plain(n, color, rough=0.6, metal=0.0):
    return principled(n, color, rough, metal)


@material('plaster')
def plaster(n, color, bump=0.12):
    uv = n.uv()
    cloud = n.noise(uv, 0.7, 5)
    grain = n.noise(uv, 60, 3)
    base = n.mix(n.math('MULTIPLY', cloud, 0.35), rgb(color), rgb('#8d8576'), 'SOFT_LIGHT')
    return principled(n, base, 0.86, normal=n.bump(grain, bump, 0.004))


@material('slabs')
def slabs(n, a, b, joint, width=1.2, height=0.6, gap=0.004, rough=0.7, offset=0.0, vary=0.4):
    """Stone, tile, brick and paving: anything laid in courses."""
    uv = n.uv()
    brick = n.add(
        'TexBrick',
        {
            'Vector': uv,
            'Color1': rgb(a),
            'Color2': rgb(b),
            'Mortar': rgb(joint),
            'Scale': 1.0,
            'Mortar Size': gap,
            'Mortar Smooth': 0.2,
            'Brick Width': width,
            'Row Height': height,
        },
        offset=offset,
    )
    cloud = n.ramp(n.noise(uv, 1.7, 8, 0.62), [(0.3, '#6e675c'), (0.72, '#ffffff')])
    base = n.mix(vary, brick.outputs['Color'], cloud, 'MULTIPLY')
    fine = n.noise(uv, 45, 4)
    height_map = n.math('ADD', n.math('MULTIPLY', brick.outputs['Fac'], -1.0), n.math('MULTIPLY', fine, 0.18))
    return principled(n, base, rough, normal=n.bump(height_map, 0.35, 0.006))


@material('wood')
def wood(n, dark, light, rough=0.42):
    uv = n.uv((0.55, 9.0, 1))
    island = n.add('NewGeometry').outputs['Random Per Island']
    shifted = n.add('VectorMath', {0: uv, 1: (0, 0, 0)}, operation='ADD')
    combine = n.add('CombineXYZ', {'X': n.math('MULTIPLY', island, 37.0), 'Y': n.math('MULTIPLY', island, 91.0)})
    n.tree.links.new(combine.outputs[0], shifted.inputs[1])
    grain = n.add(
        'TexNoise',
        {'Vector': shifted.outputs[0], 'Scale': 1.6, 'Detail': 9, 'Roughness': 0.62, 'Distortion': 0.7},
    ).outputs['Fac']
    base = n.ramp(grain, [(0.28, dark), (0.72, light)])
    tone = n.ramp(island, [(0.0, '#9b9087'), (1.0, '#ffffff')])
    base = n.mix(0.75, base, tone, 'MULTIPLY')
    return principled(n, base, rough, normal=n.bump(grain, 0.12, 0.004))


@material('concrete')
def concrete(n, color='#a9a59c'):
    uv = n.uv()
    cloud = n.noise(uv, 0.9, 9, 0.66)
    base = n.mix(0.55, rgb(color), n.ramp(cloud, [(0.32, '#77736b'), (0.7, '#ffffff')]), 'MULTIPLY')
    boards = n.add(
        'TexBrick',
        {'Vector': uv, 'Scale': 1.0, 'Mortar Size': 0.003, 'Brick Width': 2.4, 'Row Height': 0.15},
        offset=0.5,
    ).outputs['Fac']
    height = n.math('ADD', n.math('MULTIPLY', boards, -0.6), n.math('MULTIPLY', n.noise(uv, 30, 4), 0.3))
    return principled(n, base, 0.82, normal=n.bump(height, 0.3, 0.006))


@material('marble')
def marble(n, base='#ece9e3', vein='#8f8a82', rough=0.14):
    uv = n.uv()
    warp = n.add('TexNoise', {'Vector': uv, 'Scale': 1.1, 'Detail': 8, 'Distortion': 1.8}).outputs['Fac']
    lines = n.math('ABSOLUTE', n.math('SUBTRACT', warp, 0.5))
    color = n.ramp(lines, [(0.0, vein), (0.018, '#c9c5bd'), (0.07, base)])
    return principled(n, color, rough)


@material('fabric')
def fabric(n, color, scale=170.0):
    uv = n.uv()
    weave = n.noise(uv, scale, 2)
    base = n.mix(0.35, rgb(color), n.ramp(weave, [(0.35, '#8a8279'), (0.65, '#ffffff')]), 'MULTIPLY')
    return principled(
        n, base, 0.95, normal=n.bump(weave, 0.35, 0.003), **{'Sheen Weight': 0.25, 'Sheen Roughness': 0.5}
    )


@material('glass')
def glass(n, tint='#eef4f1', reflect=1.45):
    clear = n.add('BsdfTransparent', {'Color': rgb(tint)}).outputs[0]
    shine = n.add('BsdfGlossy', {'Roughness': 0.0, 'Color': (1, 1, 1, 1)}).outputs[0]
    # Panes have two faces but do not bend light, so undo the flip the node applies on the way out.
    back = n.add('NewGeometry').outputs['Backfacing']
    ior = n.math('ADD', reflect, n.math('MULTIPLY', back, 1 / reflect - reflect))
    fresnel = n.add('Fresnel', {'IOR': ior}).outputs[0]
    return n.add('MixShader', {0: fresnel, 1: clear, 2: shine}).outputs[0]


@material('emit')
def emit(n, color='#ffcf94', strength=8.0):
    return n.add('Emission', {'Color': rgb(color), 'Strength': strength}).outputs[0]


@material('asphalt')
def asphalt(n):
    uv = n.uv()
    grit = n.noise(uv, 55, 3, 0.7)
    cloud = n.noise(uv, 0.35, 6)
    base = n.ramp(n.math('ADD', n.math('MULTIPLY', grit, 0.35), n.math('MULTIPLY', cloud, 0.65)), [(0.3, '#3c3b3a'), (0.75, '#6c6966')])
    return principled(n, base, 0.88, normal=n.bump(grit, 0.5, 0.008))


@material('soil')
def soil(n, a='#4b4a26', b='#77703f'):
    uv = n.uv()
    base = n.ramp(n.noise(uv, 1.4, 9, 0.7), [(0.3, a), (0.72, b)])
    return principled(n, base, 1.0, normal=n.bump(n.noise(uv, 20, 5), 0.6, 0.03))


@material('leaf')
def leaf(n, dark, light, shine=0.45):
    island = n.add('NewGeometry').outputs['Random Per Island']
    color = n.ramp(island, [(0.0, dark), (1.0, light)])
    body = principled(n, color, shine)
    glow = n.add('BsdfTranslucent', {'Color': color}).outputs[0]
    return n.add('MixShader', {0: 0.32, 1: body, 2: glow}).outputs[0]


@material('water')
def water(n):
    uv = n.uv()
    return principled(n, '#17302d', 0.02, normal=n.bump(n.noise(uv, 5, 3), 0.1, 0.02))


# ---------------------------------------------------------------- meshes

FACES = (
    # corner indices, u axis, v axis (axes are x=0, y=1, z=2)
    ((0, 1, 2, 3), 0, 1),
    ((5, 4, 7, 6), 0, 1),
    ((4, 0, 3, 7), 2, 1),
    ((1, 5, 6, 2), 2, 1),
    ((3, 2, 6, 7), 0, 2),
    ((4, 5, 1, 0), 0, 2),
)
CORNERS = np.array(
    [(-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1), (-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1)],
    dtype=float,
) * 0.5


def write_mesh(name, verts, faces, uvs, mat, smooth=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([to_blender(v) for v in verts], [], faces)
    layer = mesh.uv_layers.new(name='UVMap')
    layer.data.foreach_set('uv', np.asarray(uvs, dtype=np.float32).ravel())
    if smooth:
        mesh.polygons.foreach_set('use_smooth', [True] * len(mesh.polygons))
    mesh.materials.append(mat)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


class Batch:
    """Collects boxes and tubes per material, then writes one mesh for each."""

    def __init__(self, name='batch', bevel=0.006):
        self.name, self.bevel, self.bins = name, bevel, {}

    def _bin(self, mat):
        return self.bins.setdefault(mat, ([], [], []))

    def box(self, mat, x, y, z, w, h, d, angle=0.0, grain=False):
        verts, faces, uvs = self._bin(mat)
        size = np.array((w, h, d))
        local = CORNERS * size
        ca, sa = math.cos(angle), math.sin(angle)
        base = len(verts)
        for lx, ly, lz in local:
            verts.append((x + lx * ca + lz * sa, y + ly, z - lx * sa + lz * ca))
        long_axis = int(np.argmax(size))
        world = local + np.array((x, y, z))
        for corners, u, v in FACES:
            if grain and v == long_axis:
                u, v = v, u
            faces.append(tuple(base + c for c in corners))
            uvs.extend((world[c][u], world[c][v]) for c in corners)

    def tube(self, mat, start, end, r0, r1=None, sides=14, caps=True):
        verts, faces, uvs = self._bin(mat)
        r1 = r0 if r1 is None else r1
        a, b = Vector(start), Vector(end)
        axis = (b - a).normalized()
        side = axis.orthogonal().normalized()
        up = axis.cross(side)
        base = len(verts)
        for center, r in ((a, r0), (b, r1)):
            for i in range(sides):
                t = 2 * math.pi * i / sides
                verts.append(tuple(center + side * math.cos(t) * r + up * math.sin(t) * r))
        length = (b - a).length
        for i in range(sides):
            j = (i + 1) % sides
            faces.append((base + i, base + sides + i, base + sides + j, base + j))
            c0, c1 = i / sides * 6.28 * r0, (i + 1) / sides * 6.28 * r0
            uvs.extend(((0, c0), (length, c0), (length, c1), (0, c1)))
        if caps:
            for ring, flip in ((0, False), (sides, True)):
                loop = [base + ring + i for i in range(sides)]
                faces.append(tuple(reversed(loop)) if flip else tuple(loop))
                uvs.extend([(0, 0)] * sides)

    def finish(self):
        made = []
        for mat, (verts, faces, uvs) in self.bins.items():
            obj = write_mesh(self.name, verts, faces, uvs, mat)
            if self.bevel:
                mod = obj.modifiers.new('bevel', 'BEVEL')
                mod.width, mod.segments, mod.limit_method = self.bevel, 1, 'ANGLE'
            made.append(obj)
        self.bins = {}
        return made


def cushion(mat, x, y, z, w, h, d, soft=5.0, tilt=0.0, turn=0.0, res=14):
    """A superellipsoid: sofa seats, pillows, mattresses, pebbles."""
    line = np.linspace(-1, 1, res)
    verts, faces, uvs = [], [], []
    for corners, u, v in FACES:
        # Build each cube side as a grid, then push it onto the superellipsoid.
        c = CORNERS[list(corners)] * 2
        base = len(verts)
        for a in line:
            for b in line:
                s, t = (a + 1) / 2, (b + 1) / 2
                p = (c[0] * (1 - s) + c[1] * s) * (1 - t) + (c[3] * (1 - s) + c[2] * s) * t
                p = p / (np.sum(np.abs(p) ** soft) ** (1 / soft))
                verts.append(p * np.array((w, h, d)) / 2)
        for i in range(res - 1):
            for j in range(res - 1):
                k = base + i * res + j
                quad = (k, k + res, k + res + 1, k + 1)
                faces.append(quad)
                uvs.extend((verts[q][u], verts[q][v]) for q in quad)
    ct, st, cr, sr = math.cos(tilt), math.sin(tilt), math.cos(turn), math.sin(turn)
    placed = []
    for px, py, pz in verts:
        py, pz = py * ct - pz * st, py * st + pz * ct
        px, pz = px * cr + pz * sr, -px * sr + pz * cr
        placed.append((x + px, y + py, z + pz))
    obj = write_mesh('cushion', placed, faces, uvs, mat, smooth=True)
    weld = obj.modifiers.new('weld', 'WELD')
    weld.merge_threshold = 0.0004
    return obj


def lathe(mat, x, y, z, profile, sides=40):
    """Spin a (radius, height) profile: vases, bowls, lampshades, stools."""
    verts, faces, uvs = [], [], []
    for r, h in profile:
        for i in range(sides):
            t = 2 * math.pi * i / sides
            verts.append((x + r * math.cos(t), y + h, z + r * math.sin(t)))
    for k in range(len(profile) - 1):
        for i in range(sides):
            j = (i + 1) % sides
            faces.append((k * sides + i, (k + 1) * sides + i, (k + 1) * sides + j, k * sides + j))
            uvs.extend(((i / sides, k), (i / sides, k + 1), ((i + 1) / sides, k + 1), ((i + 1) / sides, k)))
    return write_mesh('lathe', verts, faces, uvs, mat, smooth=True)


def curtain(mat, x, y0, y1, z, width, along='x', depth=0.07, folds=9):
    cols = folds * 14
    verts, faces, uvs = [], [], []
    for i in range(cols + 1):
        t = i / cols
        off = math.sin(t * folds * 2 * math.pi) * depth + math.sin(t * 11.3) * depth * 0.4
        for y in (y0, y1):
            along_pos = (t - 0.5) * width
            verts.append((x + along_pos, y, z + off) if along == 'x' else (x + off, y, z + along_pos))
    for i in range(cols):
        a = i * 2
        faces.append((a, a + 2, a + 3, a + 1))
        s, e = i / cols * width * 1.6, (i + 1) / cols * width * 1.6
        uvs.extend(((s, y0), (e, y0), (e, y1), (s, y1)))
    return write_mesh('curtain', verts, faces, uvs, mat, smooth=True)


# ---------------------------------------------------------------- plants


def leaves(name, centers, normals, ups, size, mat, aspect=2.2, vary=0.45, seed=1, shape='leaf'):
    """Write thousands of folded leaves as one mesh, each growing along its `up` vector.

    Every leaf is a separate island, so the leaf material can vary its colour.
    """
    rng = np.random.default_rng(seed)
    n = len(centers)
    normals = normals / (np.linalg.norm(normals, axis=1, keepdims=True) + 1e-9)
    side = np.cross(normals, ups)
    side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-9
    tip = np.cross(side, normals)
    s = size * (1 + rng.uniform(-vary, vary, (n, 1)))
    half = s / aspect / 2
    stem = centers
    mid = centers + tip * s * 0.5 - normals * s * 0.05
    end = centers + tip * s - normals * s * (0.22 if shape == 'leaf' else 0.45)
    left, right = mid - side * half + normals * s * 0.06, mid + side * half + normals * s * 0.06
    verts = np.stack((stem, left, end, right, mid), axis=1).reshape(-1, 3)
    base = np.arange(n)[:, None] * 5
    tris = (base + np.array([[0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0]])).reshape(-1)
    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(len(verts))
    swapped = np.column_stack((verts[:, 0], -verts[:, 2], verts[:, 1])).astype(np.float32)
    mesh.vertices.foreach_set('co', swapped.ravel())
    mesh.loops.add(len(tris))
    mesh.loops.foreach_set('vertex_index', tris.astype(np.int32))
    mesh.polygons.add(len(tris) // 3)
    mesh.polygons.foreach_set('loop_start', np.arange(0, len(tris), 3, dtype=np.int32))
    mesh.polygons.foreach_set('use_smooth', np.ones(len(tris) // 3, dtype=bool))
    mesh.update(calc_edges=True)
    mesh.materials.append(mat)
    return mesh


def place(mesh, x=0.0, y=0.0, z=0.0, scale=1.0, turn=0.0):
    obj = bpy.data.objects.new(mesh.name, mesh)
    obj.location = to_blender((x, y, z))
    obj.rotation_euler[2] = turn
    obj.scale = (scale,) * 3 if not isinstance(scale, tuple) else scale
    bpy.context.scene.collection.objects.link(obj)
    return obj


class Tree:
    """A branching tree at the origin. `put` drops linked copies wherever they are needed."""

    def __init__(self, seed, height=8.0, spread=0.62, levels=5, leaf_size=0.16, per_tip=26, radius=0.62,
                 trunk=0.2, bark=None, foliage=None, aspect=2.4, droop=0.0, flowers=None):
        rng = random.Random(seed)
        batch = Batch('branches', bevel=0)
        bark = bark or plain('#5b4a39', 0.95)
        tips = []

        def branch(p, direction, length, r, level):
            bend = Vector((rng.uniform(-1, 1), rng.uniform(-0.3, 0.6) - droop, rng.uniform(-1, 1))) * 0.16
            mid = p + direction * length * 0.5
            heading = (direction + bend).normalized()
            end = mid + heading * length * 0.5
            batch.tube(bark, p, mid, r, r * 0.86, 8 if level > 2 else 5, False)
            batch.tube(bark, mid, end, r * 0.86, r * 0.7, 8 if level > 2 else 5, False)
            if level == 0:
                tips.append((end, heading))
                return
            if level < 2:
                tips.append((end, heading))
            count = 3 if level > 1 else 2 + (rng.random() > 0.5)
            phase = rng.uniform(0, 6.28)
            for i in range(count):
                around = phase + i * 6.283 / count + rng.uniform(-0.4, 0.4)
                axis = heading.orthogonal().normalized()
                other = heading.cross(axis)
                out = axis * math.cos(around) + other * math.sin(around)
                lean = spread * rng.uniform(0.7, 1.25)
                branch(end, (heading * math.cos(lean) + out * math.sin(lean)).normalized(),
                       length * rng.uniform(0.62, 0.84), r * 0.64, level - 1)

        branch(Vector((0, 0, 0)), Vector((0.03, 1, 0.02)).normalized(), height * 0.3, trunk, levels)
        nrng = np.random.default_rng(seed)
        ends = np.array([tuple(t[0]) for t in tips])
        ends = np.repeat(ends, per_tip, axis=0)
        cloud = nrng.normal(size=ends.shape)
        cloud /= np.linalg.norm(cloud, axis=1, keepdims=True)
        reach = nrng.random((len(ends), 1)) ** 0.5 * radius
        centers = ends + cloud * reach * np.array([1, 0.7, 1])
        normals = cloud * 0.5 + np.array([0, 0.9, 0]) + nrng.normal(scale=0.45, size=ends.shape)
        ups = nrng.normal(size=ends.shape) + np.array([0, -0.4 - droop, 0])
        foliage = foliage or leaf('#2c3d1a', '#6f8038')
        self.meshes = [leaves('leaves', centers, normals, ups, leaf_size, foliage, aspect, seed=seed)]
        if flowers:
            pick = nrng.choice(len(centers), min(len(centers), 420), replace=False)
            self.meshes.append(leaves('flowers', centers[pick] + cloud[pick] * 0.05, normals[pick], ups[pick], 0.09, flowers, 1.1, seed=seed + 1))
        for obj in batch.finish():
            self.meshes.append(obj.data)
            bpy.data.objects.remove(obj)

    def put(self, x, y, z, scale=1.0, turn=0.0):
        for mesh in self.meshes:
            place(mesh, x, y, z, scale, turn)


def fronds(seed, count=12, length=1.5, leaflet=0.34, lift=1.1, foliage=None, stems=1, height=0.0, aspect=9.0):
    """Areca palms, ferns and other arching plants."""
    rng = np.random.default_rng(seed)
    centers, normals, ups = [], [], []
    batch = Batch('stems', bevel=0)
    green = plain('#66753a', 0.5)
    for s in range(stems):
        ox, oz = rng.normal(scale=0.12 * (stems > 1), size=2)
        top = height * rng.uniform(0.75, 1.1)
        if height:
            batch.tube(green, (ox, 0, oz), (ox * 1.6, top, oz * 1.6), 0.035, 0.025, 8, False)
        for i in range(count):
            a = i * 2.39996 + rng.uniform(-0.3, 0.3)
            reach = length * rng.uniform(0.75, 1.15)
            rise = lift * rng.uniform(0.6, 1.2)
            out = np.array((math.cos(a), 0, math.sin(a)))
            prev = np.array((ox * 1.6, top, oz * 1.6))
            start = prev.copy()
            for k in range(1, 23):
                t = k / 22
                p = start + out * reach * t + np.array((0, rise * (t - 0.95 * t * t) * 1.5, 0))
                if k % 5 == 0 or k == 22:
                    batch.tube(green, tuple(prev), tuple(p), 0.007, 0.005, 4, False)
                    prev = p
                if k > 3:
                    across = np.cross(out, (0, 1, 0))
                    for sign in (-1, 1):
                        centers.append(p)
                        ups.append(across * sign * 0.9 + out * 0.6 + np.array((0, 0.12 - 0.5 * t, 0)))
                        normals.append(np.array((0, 1, 0)) + across * sign * -0.35)
    foliage = foliage or leaf('#33521f', '#7d9a45')
    meshes = [leaves('fronds', np.array(centers), np.array(normals), np.array(ups), leaflet, foliage, aspect, 0.2, seed)]
    for obj in batch.finish():
        meshes.append(obj.data)
        bpy.data.objects.remove(obj)
    return meshes


def shrub(seed, size=0.6, count=1500, leaf_size=0.1, foliage=None, aspect=1.9):
    rng = np.random.default_rng(seed)
    d = rng.normal(size=(count, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    lump = 1 + 0.22 * np.sin(d[:, :1] * 5 + seed) + 0.18 * np.cos(d[:, 2:] * 6)
    centers = d * lump * size * rng.uniform(0.72, 1.0, (count, 1))
    centers[:, 1] = np.abs(centers[:, 1]) * 0.95
    return leaves('shrub', centers, d + np.array((0, 0.5, 0)), rng.normal(size=d.shape), leaf_size,
                  foliage or leaf('#2f4420', '#74863d'), aspect, seed=seed)


def lawn(x0, x1, z0, z1, density=900, height=0.07, y=0.0, seed=4):
    rng = np.random.default_rng(seed)
    n = int(abs((x1 - x0) * (z1 - z0)) * density)
    centers = np.column_stack((rng.uniform(x0, x1, n), np.full(n, y), rng.uniform(z0, z1, n)))
    lean = rng.normal(scale=0.45, size=(n, 3))
    lean[:, 1] = 0
    direction = np.array((0, 1.0, 0)) + lean
    normals = np.cross(direction, rng.normal(size=(n, 3)))
    return place(leaves('lawn', centers, normals, direction, height, leaf('#4a5f24', '#8f9d4e', 0.6), 9, 0.5, seed))


# ---------------------------------------------------------------- sky, camera, output


def sky(elevation, azimuth, strength=0.12, dust=1.2, air=1.0, sun_size=0.8, sun_intensity=1.0):
    """Physical sky. Azimuth is measured from the street: 0 lights the facade, 90 comes from the right."""
    world = bpy.data.worlds.new('sky')
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes.clear()
    n = Nodes(world.node_tree)
    tex = n.add('TexSky', sky_type='NISHITA')
    tex.sun_elevation = math.radians(elevation)
    tex.sun_rotation = math.radians(180 - azimuth)
    tex.sun_size = math.radians(sun_size)
    tex.sun_intensity = sun_intensity
    tex.dust_density, tex.air_density, tex.ozone_density = dust, air, 1.5
    tex.altitude = 540
    background = n.add('Background', {'Color': tex.outputs[0], 'Strength': strength})
    out = n.add('OutputWorld')
    world.node_tree.links.new(background.outputs[0], out.inputs['Surface'])


def night_sky(zenith='#0e1a33', horizon='#4c5470', strength=0.3):
    world = bpy.data.worlds.new('night')
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes.clear()
    n = Nodes(world.node_tree)
    normal = n.add('TexCoord').outputs['Generated']
    height = n.add('SeparateXYZ', {0: normal}).outputs['Z']
    color = n.ramp(height, [(0.0, horizon), (0.6, zenith)])
    color.node.color_ramp.interpolation = 'EASE'
    background = n.add('Background', {'Color': color, 'Strength': strength})
    out = n.add('OutputWorld')
    world.node_tree.links.new(background.outputs[0], out.inputs['Surface'])


def lamp(x, y, z, power, color='#ffc27a', radius=0.12):
    data = bpy.data.lights.new('lamp', 'POINT')
    data.energy, data.color, data.shadow_soft_size = power, rgb(color)[:3], radius
    obj = bpy.data.objects.new('lamp', data)
    obj.location = to_blender((x, y, z))
    bpy.context.scene.collection.objects.link(obj)
    return obj


def camera(eye, target, lens=28.0, shift=(0.0, 0.0), level=True, focus=None, fstop=8.0):
    """`level` keeps verticals straight, the way architectural photographs are taken."""
    data = bpy.data.cameras.new('camera')
    data.lens, data.sensor_width = lens, 36
    data.clip_start, data.clip_end = 0.05, 2000
    obj = bpy.data.objects.new('camera', data)
    e, t = Vector(to_blender(eye)), Vector(to_blender(target))
    obj.location = e
    if level:
        flat = Vector((t.x, t.y, e.z))
        distance = (flat - e).length
        obj.rotation_euler = (flat - e).to_track_quat('-Z', 'Y').to_euler()
        data.shift_y = (t.z - e.z) / distance * lens / 36
    else:
        obj.rotation_euler = (t - e).to_track_quat('-Z', 'Y').to_euler()
    data.shift_x += shift[0]
    data.shift_y += shift[1]
    if focus:
        data.dof.use_dof = True
        data.dof.focus_distance, data.dof.aperture_fstop = focus, fstop
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.scene.camera = obj
    return obj


def configure(width, height, samples, kelvin=6500, look='AgX - Medium High Contrast'):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    cycles = scene.cycles
    cycles.device = 'CPU'
    cycles.samples = samples
    cycles.use_adaptive_sampling, cycles.adaptive_threshold = True, 0.045
    cycles.use_denoising, cycles.denoiser = True, 'OPENIMAGEDENOISE'
    cycles.max_bounces, cycles.diffuse_bounces, cycles.glossy_bounces = 8, 4, 3
    cycles.transparent_max_bounces, cycles.transmission_bounces = 12, 4
    cycles.sample_clamp_indirect, cycles.sample_clamp_direct = 6, 0
    cycles.caustics_reflective = cycles.caustics_refractive = False
    cycles.blur_glossy = 1.0
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.use_persistent_data = True
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = look
    scene.view_settings.use_white_balance = True
    scene.view_settings.white_balance_temperature = kelvin


def meter(target=0.18, scratch=None, low=-9.0, high=9.0):
    """Render a thumbnail, measure it, and set exposure the way a camera would."""
    scene = bpy.context.scene
    keep = (scene.render.resolution_x, scene.render.resolution_y, scene.cycles.samples)
    scene.render.resolution_x, scene.render.resolution_y = 120, int(120 * keep[1] / keep[0])
    scene.cycles.samples = 24
    path = os.path.join(scratch, 'meter.exr')
    scene.render.image_settings.file_format = 'OPEN_EXR'
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    image = bpy.data.images.load(path, check_existing=False)
    px = np.array(image.pixels[:]).reshape(-1, 4)[:, :3]
    bpy.data.images.remove(image)
    luma = px @ np.array((0.2126, 0.7152, 0.0722))
    average = float(np.exp(np.mean(np.log(np.clip(luma, 1e-5, np.percentile(luma, 97))))))
    scene.view_settings.exposure = max(low, min(high, math.log2(target / average)))
    scene.render.resolution_x, scene.render.resolution_y, scene.cycles.samples = keep


def save(path):
    scene = bpy.context.scene
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def depth(path, columns=480):
    """Measure how far each part of the picture is from the camera, for moving through it on the page.

    Writes nearness (nearest / distance) as a grey PNG and returns the camera the page needs to undo it.
    """
    scene = bpy.context.scene
    cam = scene.camera
    rows = round(columns * scene.render.resolution_y / scene.render.resolution_x)
    tan_x = 18 / cam.data.lens
    tan_y = tan_x * rows / columns
    rise = cam.data.shift_y * 2 * tan_x
    graph = bpy.context.evaluated_depsgraph_get()
    turn, eye = cam.matrix_world.to_3x3(), cam.matrix_world.translation
    ahead = turn @ Vector((0, 0, -1))
    far = np.full((rows, columns), 80.0)
    for j in range(rows):
        y = (1 - (j + 0.5) / rows * 2) * tan_y + rise
        for i in range(columns):
            ray = turn @ Vector((((i + 0.5) / columns * 2 - 1) * tan_x, y, -1))
            hit, point, *_ = scene.ray_cast(graph, eye, ray.normalized())
            if hit:
                far[j, i] = min(80.0, (point - eye).dot(ahead))
    nearest = float(np.percentile(far, 0.2))
    grey = np.minimum(1.0, nearest / far)

    def around(grid, reach):
        padded = np.pad(grid, reach, mode='edge')
        steps = range(2 * reach + 1)
        return np.stack([padded[a : a + rows, b : b + columns] for a in steps for b in steps])

    # Settle leaves and wires on the middle value nearby. Then grow near things a little past their outline and
    # soften the step, so an object keeps its shape and only the wall behind it gives.
    grey = np.median(around(grey, 1), axis=0)
    grey = around(grey, 3).max(axis=0)
    for _ in range(3):
        grey = around(grey, 1).mean(axis=0)
    image = bpy.data.images.new('depth', columns, rows)
    image.colorspace_settings.name = 'Non-Color'
    pixels = np.ones((rows, columns, 4), dtype=np.float32)
    pixels[..., :3] = grey[::-1, :, None]
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw, image.file_format = path, 'PNG'
    image.save()
    return dict(x=round(tan_x, 5), y=round(tan_y, 5), rise=round(rise, 5), nearest=round(nearest, 4))
