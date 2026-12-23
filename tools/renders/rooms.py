"""Interiors. Each room is a stage set: a shell, a garden beyond the glass, and furniture.

The window is on the left wall (-x) unless noted; the camera looks towards the far wall (-z).
"""
import math
import random

import furniture as f
from kit import (Batch, Tree, bpy, emit, fabric, fronds, glass, lamp, lawn, leaf, marble, material, place, plain,
                 plaster, shrub, slabs, soil, to_blender, water, wood)


@material('art')
def art(n, a, b, c, scale=1.3):
    uv = n.uv()
    field = n.add('TexNoise', {'Vector': uv, 'Scale': scale, 'Detail': 1.5, 'Distortion': 0.6}).outputs['Fac']
    color = n.ramp(field, [(0.42, a), (0.44, b), (0.56, b), (0.58, c)])
    color.node.color_ramp.interpolation = 'LINEAR'
    return n.add('BsdfPrincipled', {'Base Color': color, 'Roughness': 0.9}).outputs[0]


def style():
    """Pale stone, teak and linen."""
    return dict(
        floor=slabs('#d3c8b6', '#ccc0ac', '#a89d89', 1.2, 1.2, 0.002, 0.28, vary=0.25),
        wall=plaster('#e6dfd2'),
        ceiling=plaster('#eeebe4', 0.05),
        feature=slabs('#cdbfa8', '#c3b49b', '#8d8069', 1.6, 0.8, 0.004, 0.72),
        teak=wood('#5a371f', '#a06e45'),
        dark=wood('#2b1a10', '#53351f'),
        frame=plain('#191816', 0.35, 0.6),
        brass=plain('#a87f42', 0.28, 1.0),
        top=marble('#e9e5dd', '#8f8a82'),
        cloth=fabric('#cfc6b5'),
        accent=fabric('#54694f'),
        second=fabric('#b98a3e'),
        rug=fabric('#bfb39c', 60),
        sheet=fabric('#eeeae2'),
        drape=fabric('#e2dacb'),
        pot=plain('#8d877c', 0.85),
        glass=glass('#eef4f1'),
        art=art('#d9cfbd', '#54694f', '#b98a3e'),
        sun=(30, -70),
    )


def garden(rng_seed=3, distance=7.0, wall=True, x=-1, foliage=('#33481f', '#86974a')):
    """What you see through the left-hand glass."""
    rng = random.Random(rng_seed)
    ground = Batch('garden', bevel=0)
    ground.box(soil(), x * 32, -0.2, 0, 60, 0.3, 120)
    if wall:
        ground.box(plaster('#cfc4b0'), x * (distance + 3.2), 1.0, 0, 0.25, 2.1, 60)
    ground.finish()
    lawn(min(x * 2.6, x * (distance + 3)), max(x * 2.6, x * (distance + 3)), -9, 7, 420, 0.08, -0.05, rng_seed)
    tall = Tree(rng_seed, 6.5, 0.6, 5, 0.2, 44, 0.85, 0.16, foliage=leaf(*foliage))
    for i in range(7):
        tall.put(x * (distance + 4.2 + rng.uniform(0, 5)), 0, -13 + i * 3.6, rng.uniform(0.8, 1.25), rng.uniform(0, 6))
    small = Tree(rng_seed + 9, 3.6, 0.7, 4, 0.2, 40, 0.42, 0.08, foliage=leaf('#35521f', '#8aa04c'), aspect=2.8)
    small.put(x * (distance - 0.6), 0, -1.6, 1.0, 1.3)
    bushes = [shrub(s, 0.55, 900, 0.13) for s in (1, 2)] + [shrub(7, 0.5, 500, 0.4, leaf('#4f6430', '#9aa75a'), 12)]
    for i in range(22):
        place(rng.choice(bushes), x * (distance + 2.4 + rng.uniform(-0.5, 0.4)), 0, -11 + i * 0.85, rng.uniform(0.7, 1.4), rng.uniform(0, 6))


def portal(x, y, z, w, h, wall='left'):
    data = bpy.data.lights.new('portal', 'AREA')
    data.shape = 'RECTANGLE'
    data.cycles.is_portal = True
    obj = bpy.data.objects.new('portal', data)
    obj.location = to_blender((x, y, z))
    if wall == 'left':
        data.size, data.size_y, obj.rotation_euler = h, w, (0, -math.pi / 2, 0)
    elif wall == 'far':
        data.size, data.size_y, obj.rotation_euler = w, h, (-math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(obj)


def shell(b, s, w, d, h, window, back=True):
    """Floor, ceiling and walls. `window` = (z0, z1, sill, head) cut into the left wall."""
    z0, z1, sill, head = window
    b.box(s['floor'], 0, -0.1, 0, w + 0.6, 0.2, d + 0.6)
    b.box(s['ceiling'], 0, h + 0.1, 0, w + 0.6, 0.2, d + 0.6)
    b.box(s['wall'], w / 2 + 0.1, h / 2, 0, 0.2, h, d + 0.4)
    b.box(s['wall'], 0, h / 2, -d / 2 - 0.1, w + 0.4, h, 0.2)
    if back:
        b.box(s['wall'], 0, h / 2, d / 2 + 0.1, w + 0.4, h, 0.2)
    x = -w / 2 - 0.1
    if z0 > -d / 2:
        b.box(s['wall'], x, h / 2, (z0 - d / 2) / 2, 0.2, h, z0 + d / 2)
    if z1 < d / 2:
        b.box(s['wall'], x, h / 2, (z1 + d / 2) / 2, 0.2, h, d / 2 - z1)
    if sill > 0:
        b.box(s['wall'], x, sill / 2, (z0 + z1) / 2, 0.2, sill, z1 - z0)
    if head < h:
        b.box(s['wall'], x, (head + h) / 2, (z0 + z1) / 2, 0.2, h - head, z1 - z0)
    portal(x + 0.12, (sill + head) / 2, (z0 + z1) / 2, z1 - z0, head - sill)


def glazing(b, s, x, z0, z1, y0, y1, bays, rails=()):
    b.box(s['glass'], x, (y0 + y1) / 2, (z0 + z1) / 2, 0.01, y1 - y0, z1 - z0)
    for i in range(bays + 1):
        b.box(s['frame'], x, (y0 + y1) / 2, z0 + (z1 - z0) * i / bays, 0.09, y1 - y0, 0.05)
    for y in (y0 + 0.02, y1 - 0.02, *rails):
        b.box(s['frame'], x, y, (z0 + z1) / 2, 0.09, 0.05, z1 - z0)


def living(s, seed=3):
    w, d, h = 6.6, 7.6, 5.7
    b = Batch('living')
    shell(b, s, w, d, h, (-3.3, 2.9, 0, h - 0.35))
    glazing(b, s, -w / 2 - 0.05, -3.3, 2.9, 0, h - 0.35, 5, (2.6,))
    garden(seed)
    b.box(s['feature'], -0.3, h / 2, -d / 2 + 0.03, 4.4, h, 0.08)
    at = f.At(b, 0, 0)
    # A low teak console with objects, under the stone wall.
    at.box(s['teak'], -0.3, 0.36, -d / 2 + 0.34, 3.4, 0.36, 0.46, True)
    for x in (-1.15, -0.3, 0.55):
        at.box(s['dark'], x, 0.36, -d / 2 + 0.576, 0.006, 0.34, 0.004)
    f.vase(at, plain('#5e5a52', 0.7), -1.6, 0.54, -d / 2 + 0.34, 0.42, 0.13)
    f.vase(at, plain('#d8cfbf', 0.8), -1.25, 0.54, -d / 2 + 0.38, 0.24, 0.1)
    f.books(at, ('#a4482f', '#e0d9cb', '#33403a'), 0.4, 0.54, -d / 2 + 0.34)
    f.bowl(at, s['brass'], 0.95, 0.54, -d / 2 + 0.34, 0.15)
    f.frame_art(at, s['art'], s['dark'], -0.3, 1.95, -d / 2 + 0.09, 1.5, 1.15)
    # The gallery that overlooks the room.
    b.box(s['ceiling'], w / 2 - 0.75, 2.95, -0.2, 1.7, 0.3, d)
    b.box(s['teak'], w / 2 - 0.75, 2.78, -0.2, 1.7, 0.04, d, grain=True)
    b.box(glass('#e4eeea', 1.5), w / 2 - 1.56, 3.6, -0.2, 0.014, 1.0, d)
    b.box(s['teak'], w / 2 - 1.56, 4.13, -0.2, 0.06, 0.05, d, grain=True)
    f.rug(f.At(b, -0.3, -0.35), s['rug'], 3.6, 2.9)
    f.sofa(f.At(b, 1.6, -0.35, -math.pi / 2), s['cloth'], s['dark'], 2.9, 1.0,
           ((s['accent'], -0.95), (s['second'], -0.45), (s['accent'], 1.0)))
    f.armchair(f.At(b, -1.55, -1.35, 0.95), s['accent'], s['teak'])
    f.armchair(f.At(b, -1.75, 0.35, 1.85), s['accent'], s['teak'])
    table = f.At(b, 0.0, -0.35, math.pi / 2)
    f.low_table(table, s['top'], s['dark'], 1.35, 0.8, 0.33)
    f.books(table, ('#c9b489', '#445a4c'), -0.35, 0.355, 0.05)
    f.bowl(table, plain('#3c3a35', 0.6), 0.22, 0.355, -0.08)
    f.potted_palm(at, -2.6, -d / 2 + 0.75, s['pot'], 5, 1.15, 0.8)
    f.floor_lamp(at, s['brass'], 2.55, -2.4)
    for x, y, z in ((-0.5, 2.9, -0.3), (0.05, 3.35, -0.75), (0.2, 2.6, 0.2)):
        f.pendant(at, x, y, z, h, s['brass'], s['frame'], 'globe', 5, 10)
    f.drapes(at, s['drape'], -w / 2 + 0.16, 3.2, h - 0.2, 0.9)
    f.drapes(at, s['drape'], -w / 2 + 0.16, -3.45, h - 0.2, 0.55)
    b.finish()
    return dict(eye=(2.15, 1.35, 3.55), target=(-0.75, 1.95, -1.6), lens=19)


def kitchen(s, seed=6):
    w, d, h = 7.6, 5.6, 3.1
    b = Batch('kitchen', bevel=0.003)
    shell(b, s, w, d, h, (-1.9, 2.2, 0, 2.75))
    glazing(b, s, -w / 2 - 0.05, -1.9, 2.2, 0, 2.75, 4)
    garden(seed)
    at = f.At(b, 0, 0)
    back = -d / 2
    # Tall units, worktop run and open shelf.
    for i in range(3):
        at.box(s['teak'], 2.0 + i * 0.62, 1.2, back + 0.31, 0.612, 2.4, 0.62, True)
        at.box(s['frame'], 2.0 + i * 0.62 + (0.26 if i % 2 == 0 else -0.26), 1.15, back + 0.63, 0.012, 0.5, 0.02)
    at.box(s['teak'], 2.62, 2.75, back + 0.29, 1.86, 0.7, 0.58, True)
    for i in range(7):
        at.box(s['teak'], -2.35 + i * 0.6, 0.46, back + 0.31, 0.592, 0.72, 0.6, True)
    at.box(s['dark'], -0.55, 0.05, back + 0.28, 4.2, 0.1, 0.5)
    at.box(s['top'], -0.55, 0.88, back + 0.32, 4.26, 0.04, 0.66)
    at.box(s['top'], -0.55, 1.3, back + 0.015, 4.26, 0.8, 0.03)
    at.box(s['teak'], -0.55, 1.76, back + 0.16, 4.26, 0.045, 0.3, True)
    at.box(emit('#ffdcae', 7), -0.55, 1.733, back + 0.24, 4.1, 0.006, 0.02)
    at.box(plain('#141414', 0.08), 0.35, 0.905, back + 0.33, 0.76, 0.012, 0.5)
    at.tube(s['brass'], (-1.35, 0.9, back + 0.12), (-1.35, 1.22, back + 0.12), 0.013)
    at.tube(s['brass'], (-1.35, 1.22, back + 0.12), (-1.35, 1.22, back + 0.36), 0.011)
    for i, x in enumerate((-2.3, -2.05, -1.8, 0.75, 1.0, 1.25)):
        f.vase(at, plain(('#d9d3c6', '#7d8a78', '#b98a5e')[i % 3], 0.6), x, 1.785, back + 0.16, 0.16 + (i * 7 % 3) * 0.05, 0.065)
    for i, x in enumerate((-1.2, -1.0, -0.8)):
        f.bowl(at, plain('#ded7c9', 0.5), x, 1.785 + 0, back + 0.17, 0.08)
    # Island with stools.
    at.box(s['top'], -0.3, 0.9, -0.55, 2.7, 0.06, 1.0)
    for x in (-1.62, 1.02):
        at.box(s['top'], x, 0.45, -0.55, 0.06, 0.9, 1.0)
    at.box(s['feature'], -0.3, 0.46, -0.72, 2.56, 0.82, 0.6)
    f.bowl(at, s['teak'], 0.35, 0.93, -0.55, 0.2)
    for i, (dx, dz) in enumerate(((0, 0), (0.09, 0.03), (-0.07, 0.06), (0.02, -0.08))):
        at.soft(plain('#d98a1f' if i % 2 else '#e3b437', 0.45), 0.35 + dx, 1.0, -0.55 + dz, 0.09, 0.08, 0.09, 2)
    f.vase(at, plain('#6b7a6c', 0.5), -1.05, 0.93, -0.6, 0.3, 0.1)
    place(shrub(5, 0.24, 90, 0.16, leaf('#4c6a35', '#93a85d'), 2.4), -1.05, 1.24, -0.6)
    for x in (-1.15, -0.3, 0.55):
        f.stool(f.At(b, x, 0.22), s['teak'], s['frame'])
        f.pendant(at, x, 1.95, -0.55, h, s['frame'] if x else s['brass'], s['frame'], 'dome', 9, 12)
    t = f.At(b, -2.35, 1.35, 0.0)
    t.box(s['teak'], 0, 0.735, 0, 1.0, 0.04, 1.9, True)
    for x in (-0.38, 0.38):
        for z in (-0.8, 0.8):
            t.tube(s['teak'], (x, 0, z), (x * 0.94, 0.72, z * 0.94), 0.02, 0.03)
    for side in (-1, 1):
        for z in (-0.48, 0.42):
            f.dining_chair(f.At(b, -2.35 + side * 0.72, 1.35 + z, -side * math.pi / 2), s['teak'], s['accent'])
    f.vase(t, plain('#cfc8ba', 0.6), 0, 0.76, 0.1, 0.24, 0.09)
    place(shrub(9, 0.2, 70, 0.14, leaf('#50703a', '#a2b56a'), 2.2), -2.35, 1.0, 1.45)
    b.finish()
    return dict(eye=(2.95, 1.4, 2.6), target=(-0.75, 1.22, -1.5), lens=20)


def bedroom(s, seed=8):
    w, d, h = 5.6, 5.4, 3.0
    b = Batch('bedroom')
    shell(b, s, w, d, h, (-2.0, 1.9, 0, 2.7))
    glazing(b, s, -w / 2 - 0.05, -2.0, 1.9, 0, 2.7, 4)
    garden(seed, 6.5)
    # The teak fins on the facade, seen from inside.
    for i in range(12):
        b.box(s['teak'], -w / 2 - 1.15, 1.4, -2.3 + i * 0.235, 0.34, 3.1, 0.07, 0.12, True)
    b.box(s['feature'], -w / 2 - 0.75, -0.08, 0, 1.3, 0.14, 6)
    at = f.At(b, 0.35, 0)
    back = -d / 2
    for i in range(21):
        at.box(s['teak'], -2.1 + i * 0.21, 1.3, back + 0.03, 0.2, 2.6, 0.05, True)
    at.box(s['dark'], 0, 0.72, back + 0.11, 2.9, 0.75, 0.1, True)
    at.soft(s['cloth'], -0.5, 0.86, back + 0.2, 1.02, 0.62, 0.13, 8)
    at.soft(s['cloth'], 0.5, 0.86, back + 0.2, 1.02, 0.62, 0.13, 8)
    f.rug(f.At(b, 0.35, 0.05), s['rug'], 3.5, 2.6)
    f.bed(f.At(b, 0.35, back + 1.38), s['dark'], s['sheet'], s['accent'], s['second'])
    for x in (-1.35, 1.35):
        f.bedside(at, s['teak'], x, back + 0.4)
        f.pendant(at, x, 1.35, back + 0.42, h, s['brass'], s['frame'], 'globe', 4, 7)
    f.books(at, ('#8c3f2b', '#ded6c6'), 1.3, 0.49, back + 0.42)
    f.vase(at, plain('#77866f', 0.6), -1.4, 0.49, back + 0.42, 0.2, 0.07)
    # Bench at the foot of the bed.
    at.soft(s['second'], 0, 0.42, 0.15, 1.45, 0.13, 0.44, 9)
    for x in (-0.6, 0.6):
        at.box(s['teak'], x, 0.18, 0.15, 0.05, 0.36, 0.38, True)
    f.armchair(f.At(b, -1.75, 1.0, 2.1), s['cloth'], s['teak'])
    f.potted_palm(f.At(b, 0, 0), -2.25, back + 0.6, s['pot'], 11, 0.85, 0.6)
    f.drapes(f.At(b, 0, 0), s['drape'], -w / 2 + 0.14, 2.2, 2.9, 0.75)
    f.drapes(f.At(b, 0, 0), s['drape'], -w / 2 + 0.14, -2.1, 2.9, 0.5)
    b.finish()
    return dict(eye=(2.45, 1.35, 2.55), target=(-0.35, 1.05, -1.4), lens=20)


def bath(s, seed=4):
    w, d, h = 4.4, 4.4, 3.0
    b = Batch('bath', bevel=0.003)
    shell(b, s, w, d, h, (-1.9, 0.9, 0.0, 2.7))
    glazing(b, s, -w / 2 - 0.05, -1.9, 0.9, 0.0, 2.7, 2)
    garden(seed, 4.4)
    at = f.At(b, 0, 0)
    back = -d / 2
    b.box(s['feature'], 0, h / 2, back + 0.02, w, h, 0.05)
    at.spin(plain('#efece6', 0.18), -0.95, 0, -0.95, [(0, 0.02), (0.4, 0.0), (0.56, 0.12), (0.68, 0.56), (0.7, 0.58), (0.665, 0.58), (0.52, 0.16), (0, 0.14)])
    at.tube(s['brass'], (-0.95, 0, back + 0.32), (-0.95, 0.95, back + 0.32), 0.014)
    at.tube(s['brass'], (-0.95, 0.95, back + 0.32), (-0.95, 0.9, back + 0.56), 0.012)
    f.stool(f.At(b, 0.05, -0.9), s['teak'], s['teak'], 0.42)
    at.soft(s['sheet'], 0.05, 0.46, -0.9, 0.3, 0.08, 0.22, 8)
    # Floating vanity on the right wall.
    at.box(s['teak'], w / 2 - 0.28, 0.62, -0.5, 0.54, 0.34, 2.1, True)
    at.box(s['top'], w / 2 - 0.29, 0.81, -0.5, 0.58, 0.04, 2.16)
    for z in (-1.0, 0.0):
        f.bowl(at, plain('#efece6', 0.2), w / 2 - 0.3, 0.83, z, 0.2)
        at.tube(s['brass'], (w / 2 - 0.02, 1.08, z), (w / 2 - 0.2, 1.08, z), 0.012)
        at.box(plain('#e9ecec', 0.02, 1.0), w / 2 - 0.012, 1.68, z, 0.015, 1.05, 0.72)
        f.pendant(at, w / 2 - 0.2, 1.75, z + 0.5, h, s['brass'], s['frame'], 'globe', 4, 6)
    f.potted_palm(at, -1.6, 0.55, s['pot'], 17, 0.8, 0.5)
    f.potted_shrub(at, 0.95, back + 0.4, s['pot'], 3, 0.34)
    b.finish()
    return dict(eye=(1.0, 1.4, 2.05), target=(-0.35, 1.1, -1.4), lens=19)


def courtyard(s, seed=5):
    b = Batch('court', bevel=0.008)
    w, d, h = 6.4, 7.0, 6.4
    paving = s.get('paving', slabs('#b9ae9b', '#a99e8b', '#6f6757', 0.9, 0.6, 0.012, 0.75, 0.5))
    b.box(paving, 0, -0.1, 0, w + 3, 0.2, d + 5)
    b.box(s['feature'], 0, h / 2, -d / 2 - 0.15, w + 0.6, h, 0.3)
    # A glazed passage on the right, a planted wall on the left.
    b.box(s['wall'], -w / 2 - 0.15, h / 2, 0, 0.3, h, d + 4)
    b.box(s['feature'], w / 2 + 0.15, 4.7, 0, 0.5, 3.4, d + 4)
    b.box(s['teak'], w / 2 + 0.6, 2.95, 0, 1.4, 0.06, d + 4, grain=True)
    glazing(b, s, w / 2 + 0.05, -d / 2, d / 2 + 1, 0, 2.92, 6)
    b.box(s['wall'], w / 2 + 3.6, 1.5, 0, 0.2, 3.2, d + 4)
    b.box(s['floor'], w / 2 + 2, -0.05, 0, 3.6, 0.14, d + 4)
    b.box(s['wall'], w / 2 + 2, 3.1, 0, 3.6, 0.2, d + 4)
    for z in (-2.2, 0.2, 2.4):
        b.box(emit('#ffcf94', 10), w / 2 + 1.7, 2.98, z, 0.1, 0.02, 0.1)
        lamp(w / 2 + 1.7, 2.7, z, 22)
    # Water channel, planter and the champa tree.
    b.box(s['dark'] if 'basin' not in s else s['basin'], -w / 2 + 0.75, 0.12, -0.6, 1.1, 0.24, 5.2)
    b.box(water(), -w / 2 + 0.75, 0.235, -0.6, 0.94, 0.03, 5.04)
    b.box(s['feature'], 0.35, 0.22, -1.2, 2.1, 0.44, 2.1)
    b.box(soil('#2c2419', '#4a3b28'), 0.35, 0.44, -1.2, 1.9, 0.04, 1.9)
    tree = Tree(seed, 5.0, 0.7, 4, 0.27, 40, 0.42, 0.11, bark=plain('#8f8474', 0.9), foliage=leaf('#35521f', '#8fa552'),
                aspect=3.0, flowers=leaf('#f3e6c4', '#fffaf0'))
    tree.put(0.35, 0.44, -1.2, 1.0, 0.8)
    rng = random.Random(seed)
    ferns = [fronds(k, 15, 0.7, 0.2, 0.55) for k in (2, 3)]
    for i in range(14):
        a = i / 14 * 6.283
        for mesh in ferns[i % 2]:
            place(mesh, 0.35 + math.cos(a) * 0.72, 0.44, -1.2 + math.sin(a) * 0.72, rng.uniform(0.45, 0.75), a)
    for i in range(17):
        for mesh in ferns[i % 2]:
            place(mesh, -w / 2 + 0.12, 0.2, -3.2 + i * 0.36, rng.uniform(0.7, 1.15), i)
    climber = leaf('#30491f', '#6f8a40', 0.35)
    for i in range(16):
        place(shrub(60 + i, 0.5, 420, 0.13, climber), -w / 2 - 0.12, 1.0 + rng.random() ** 1.4 * 4.6, -3.2 + i * 0.4, rng.uniform(0.7, 1.35), i)
    at = f.At(b, 0, 0)
    f.potted_palm(at, -1.35, -d / 2 + 0.6, s['pot'], 9, 1.2, 0.9)
    f.potted_shrub(at, 2.4, -d / 2 + 0.6, s['pot'], 2, 0.42)
    bench = f.At(b, 2.0, 0.75, -math.pi / 2)
    bench.box(s['teak'], 0, 0.42, 0, 1.9, 0.07, 0.46, True)
    for x in (-0.7, 0.7):
        bench.box(s['feature'], x, 0.19, 0, 0.18, 0.38, 0.4)
    bench.soft(s['accent'], -0.55, 0.56, -0.05, 0.5, 0.2, 0.36, 4)
    b.finish()
    return dict(eye=(1.55, 1.5, 6.0), target=(-0.2, 2.3, -1.5), lens=22, sky=(52, -60))


def terrace(s, seed=2):
    b = Batch('terrace', bevel=0.006)
    b.box(s.get('deck', s['teak']), 0, -0.2, 0, 12, 0.2, 9)
    for i in range(60):
        b.box(s['teak'], 0, -0.05, -4.4 + i * 0.148, 12, 0.05, 0.14, grain=True)
    # Pergola.
    for x in (-3.4, 3.4):
        for z in (-2.9, 1.9):
            b.box(s['frame'], x, 1.4, z, 0.12, 2.8, 0.12)
    for z in (-2.9, 1.9):
        b.box(s['frame'], 0, 2.86, z, 7.4, 0.2, 0.14)
    for i in range(26):
        b.box(s['teak'], -3.6 + i * 0.288, 3.04, -0.5, 0.075, 0.16, 5.6, grain=True)
    # Parapet, planting and the canopy beyond.
    b.box(s['feature'], 0, 0.2, -4.2, 12, 0.7, 0.6)
    b.box(glass('#e4eeea', 1.5), 0, 0.98, -4.45, 12, 0.9, 0.016)
    b.box(s['feature'], -5.8, 0.4, 0, 0.5, 1.1, 9)
    rng = random.Random(seed)
    kinds = [shrub(k, 0.42, 700, 0.1) for k in (1, 2)] + [shrub(7, 0.45, 420, 0.42, leaf('#5d6b34', '#aeb06a'), 14)]
    for i in range(26):
        place(rng.choice(kinds), -5.8 + i * 0.46, 0.5, -4.2 + rng.uniform(-0.08, 0.08), rng.uniform(0.6, 1.0), rng.uniform(0, 6))
    for i in range(16):
        place(rng.choice(kinds), -5.8, 0.85, -4 + i * 0.5, rng.uniform(0.6, 1.0), rng.uniform(0, 6))
    canopy = [Tree(k, 9, 0.62, 5, 0.24, 46, 1.1, 0.24, foliage=leaf('#2c3f1c', '#74843d')) for k in (3, 8)]
    for i in range(26):
        canopy[i % 2].put(-34 + i * 2.8, -7.6, -15 - rng.uniform(0, 26), rng.uniform(0.8, 1.2), rng.uniform(0, 6))
    ground = Batch('far', bevel=0)
    ground.box(soil(), 0, -7.8, -180, 700, 0.3, 380)
    ground.finish()
    at = f.At(b, 0, 0)
    f.rug(f.At(b, 0, -0.7), s['rug'], 3.8, 2.8)
    f.sofa(f.At(b, 0.2, -1.95), s['cloth'], s['teak'], 3.0, 0.95, ((s['accent'], -1.0), (s['second'], -0.55), (s['accent'], 0.95)))
    f.armchair(f.At(b, -2.0, -0.4, 1.35), s['cloth'], s['teak'])
    f.armchair(f.At(b, 2.3, -0.3, -1.4), s['cloth'], s['teak'])
    t = f.At(b, 0.15, -0.55)
    f.low_table(t, s['top'], s['dark'], 1.05, 1.05, 0.34, True)
    f.bowl(t, s['brass'], 0.2, 0.345, 0.05, 0.14)
    for x, y in ((-0.2, 0.09), (-0.08, 0.13), (-0.27, 0.06)):
        t.spin(plain('#efe6d2', 0.5), x, 0.345, 0.12 - x, [(0, 0), (0.03, 0), (0.03, y), (0, y)])
    f.potted_palm(at, -2.95, -2.7, s['pot'], 8, 1.1, 0.7)
    f.potted_palm(at, 3.0, -2.75, s['pot'], 12, 1.0, 0.6)
    for x in (-2.4, -0.8, 0.8, 2.4):
        f.pendant(at, x, 2.32, -0.6, 2.95, s['brass'], s['frame'], 'globe', 5, 12)
    b.finish()
    return dict(eye=(1.9, 1.5, 4.2), target=(-0.25, 1.35, -2.4), lens=22, sky=(2.2, 160))


# ---- Palettes ------------------------------------------------------------
