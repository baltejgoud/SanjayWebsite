"""Exteriors for the three sample listings: a brick house, a verandah house and an apartment block."""
import math
import random

import furniture as f
from bolarum import palette, window_wall
from kit import (Batch, Tree, asphalt, concrete, cushion, emit, fabric, fronds, lamp, lawn, leaf, oxide, place, plain,
                 plaster, shrub, slabs, soil, window, wood)


def street(rng, wall, half=8.5, front=8.4, gate=(1.4, 3.6), height=1.4):
    """Road, footpath, a boundary wall with a gate, and trees behind."""
    g = Batch('street', bevel=0)
    g.box(soil('#5a5430', '#857a4c'), 0, -0.33, -90, 420, 0.35, 196)
    g.box(asphalt(), 0, -0.1, front + 15, 420, 0.1, 27)
    g.finish()
    k = Batch('kerb', bevel=0.01)
    paving = slabs('#b9ae9b', '#a99e8b', '#6f6757', 0.8, 0.8, 0.01, 0.8)
    for i in range(-32, 33):
        k.box(paving, i * 1.6, 0, front + 1.0, 1.585, 0.14, 1.5)
    x, w = gate
    k.box(wall, (-half + x - w / 2) / 2, height / 2, front, x - w / 2 + half, height, 0.24)
    k.box(wall, (half + x + w / 2) / 2, height / 2, front, half - x - w / 2, height, 0.24)
    for side in (-1, 1):
        k.box(wall, side * (half + 11), 0.85, front, 21.6, 1.7, 0.24)
        k.box(wall, side * half, 0.85, 0, 0.24, 1.7, front * 2)
    k.finish()
    broad = [Tree(s, 9.5, 0.62, 5, 0.23, 62, 1.15, 0.26, foliage=leaf(a, b)) for s, a, b in
             ((3, '#2a3b1a', '#69793a'), (8, '#34451f', '#7f8a42'))]
    for i in range(30):
        broad[i % 2].put(-60 + i * 4.2, 0, -16 - rng.uniform(0, 20), rng.uniform(0.7, 1.15), rng.uniform(0, 6))
    for x, z, s in ((-15, -2, 0.95), (-20, 5, 1.0), (15, -3, 0.9), (20, 4, 1.05)):
        broad[rng.randrange(2)].put(x, 0, z, s, rng.uniform(0, 6))
    return broad


def planting(rng, spots, size=(0.6, 1.1)):
    kinds = [shrub(k, 0.55, 1300, 0.1) for k in (1, 2)] + [shrub(7, 0.5, 600, 0.36, leaf('#5d6b34', '#a3a65f'), 14)]
    for x0, x1, z, step in spots:
        for i in range(int((x1 - x0) / step) + 1):
            place(rng.choice(kinds), x0 + i * step, 0, z + rng.uniform(-0.12, 0.12), rng.uniform(*size), rng.uniform(0, 6))


def lights(p, night):
    p['light'] = emit('#ffc98a', 3.0 + 20.0 * night)


def brick(night=0.0):
    """Exposed brick and concrete with a perforated jaali screen."""
    rng, p = random.Random(5), palette()
    lights(p, night)
    red = slabs('#a4573a', '#86412b', '#b9ab98', 0.23, 0.075, 0.01, 0.88, 0.5, 0.4)
    single = plain('#9a4d33', 0.9)
    grey = concrete('#b9b5ac')
    street(rng, red)
    b = Batch('brick', bevel=0.008)
    # Two brick volumes, slipped past each other between concrete slabs.
    b.box(red, -2.6, 1.7, -0.6, 6.0, 3.2, 8.0)
    b.box(red, 3.6, 1.7, -2.6, 5.0, 3.2, 5.0)
    b.box(grey, 0.2, 3.42, -0.4, 12.6, 0.28, 9.6)
    b.box(red, 2.6, 5.05, -1.2, 7.2, 3.0, 7.0)
    b.box(grey, 1.4, 6.68, -1.0, 10.6, 0.28, 8.6)
    b.box(red, 4.6, 7.6, -3.0, 3.0, 1.6, 3.0)
    b.box(grey, 4.6, 8.46, -3.0, 3.4, 0.14, 3.4)
    for x, z in ((-3.4, 2.6), (6.0, 3.6), (1.6, 3.6)):
        b.box(grey, x, 5.05 if x < 0 else 1.7, z, 0.28, 3.0 if x < 0 else 3.2, 0.28)
    # Jaali: bricks laid with gaps, shading the first-floor lounge.
    for row in range(37):
        for i in range(14):
            b.box(single, -0.72 + i * 0.29 + (row % 2) * 0.145, 3.62 + row * 0.08, 2.42, 0.2, 0.07, 0.11)
    b.box(window(night * 1.3), 1.25, 5.05, 2.25, 3.9, 3.0, 0.06)
    window_wall(b, p, 4.65, 5.05, 2.36, 2.7, 2.9)
    window_wall(b, p, -2.6, 1.62, 3.46, 4.05, 2.9)
    b.box(window(night * 1.1, 1.0), -2.6, 1.62, 3.38, 4.05, 2.9, 0.06)
    b.box(window(night * 0.9, 2.0), 4.65, 5.05, 2.32, 2.7, 2.9, 0.04)
    window_wall(b, p, 4.4, 1.62, -0.05, 2.7, 2.9)
    b.box(p['teak'], 1.5, 1.35, 1.6, 1.3, 2.7, 0.12, grain=True)
    b.box(grey, 1.5, 2.85, 2.2, 2.0, 0.12, 1.6)
    b.box(p['frame'], -3.0, 4.5, 3.4, 6.0, 0.04, 0.04)
    for i in range(31):
        b.box(p['frame'], -6.0 + i * 0.2, 4.02, 3.4, 0.016, 0.95, 0.016)
    b.box(grey, 1.5, 0.05, 5.0, 2.4, 0.14, 6.6)
    for i in range(32):
        b.box(p['teak'], -0.36 + i * 0.113, 0.72, 8.4, 0.09, 1.4, 0.06, grain=True)
    b.box(p['light'], -2.6, 3.26, 3.6, 3.6, 0.02, 0.05)
    b.finish()
    if night:
        for x, y, z, power in ((1.5, 2.6, 2.6, 90), (4.4, 3.0, 1.4, 130), (-2.6, 3.1, 4.0, 60), (-3.4, 6.3, 3.2, 110), (1.5, 0.6, 7.4, 26)):
            lamp(x, y, z, power * night)
    lawn(-8.3, 0.2, 3.7, 8.2, 380, 0.08)
    lawn(2.9, 8.3, 0.4, 8.2, 380, 0.08)
    champa = Tree(5, 4.4, 0.72, 4, 0.24, 40, 0.42, 0.1, bark=plain('#8b7f70', 0.9), foliage=leaf('#35521f', '#8aa04c'), aspect=3.0,
                  flowers=leaf('#f3e6c4', '#fffaf0'))
    champa.put(-6.4, 0, 5.4, 1.15, 1)
    champa.put(5.6, 0, 4.6, 1.0, 2.4)
    planting(rng, ((-8, -4.8, 7.7, 0.55), (3.6, 8, 7.7, 0.55), (-5.4, 0.0, 3.95, 0.6), (-5.8, -0.4, 9.3, 1.3)))
    planters = [shrub(k, 0.45, 700, 0.12) for k in (4, 5)]
    for i in range(12):
        place(rng.choice(planters), -5.8 + i * 0.42, 3.56, 3.0, rng.uniform(0.6, 1.0), i)


def tiled_roof(b, tile, ridge, x0, x1, z0, z1, eave, peak):
    """Rows of clay tiles, as overlapping tubes, on both slopes of a gable."""
    middle = (z0 + z1) / 2
    columns = round((x1 - x0) / 0.2)
    for sign, z in ((1, z1), (-1, z0)):
        run, rise = abs(z - middle), peak - eave
        for i in range(columns):
            x = x0 + (i + 0.5) * (x1 - x0) / columns
            for k in range(14):
                t0, t1 = k / 14, (k + 1.12) / 14
                b.tube(tile, (x, eave + rise * t0 + 0.05, z - sign * run * t0), (x, eave + rise * min(t1, 1) + 0.02, z - sign * run * min(t1, 1)),
                       0.105, 0.09, 7, False)
    b.tube(ridge, (x0, peak + 0.05, middle), (x1, peak + 0.05, middle), 0.16, sides=10)


def verandah(night=0.0):
    """A lime-washed house with a clay-tile roof, a deep verandah and a red oxide floor."""
    rng, p = random.Random(9), palette()
    lights(p, night)
    white = plaster('#efe9dc')
    timber = wood('#3b2414', '#6f4629')
    red = oxide()
    tile = slabs('#94573f', '#7a4431', '#5c3326', 0.3, 0.3, 0.01, 0.88, vary=0.6)
    street(rng, white, half=9.5, gate=(0, 3.2), height=0.8)
    b = Batch('verandah', bevel=0.008)
    b.box(slabs('#8d877c', '#7d776d', '#5a554d', 0.6, 0.3, 0.012, 0.8, 0.5), 0, 0.2, 0, 14.6, 0.4, 9.2)
    b.box(red, 0, 0.43, 0, 14.4, 0.06, 9.0)
    b.box(white, 0, 2.1, -1.2, 13.4, 3.3, 6.0)
    # Gable ends.
    for x in (-6.6, 6.6):
        for k in range(12):
            t = k / 12
            b.box(white, x, 3.75 + t * 1.5 + 0.07, -1.2, 0.2, 0.14, 6.0 * (1 - t))
    tiled_roof(b, tile, tile, -7.3, 7.3, -4.9, 2.5, 3.55, 5.5)
    # The verandah has its own lower roof on turned teak columns.
    for i in range(73):
        x = -7.2 + i * 0.2
        for k in range(8):
            t0, t1 = k / 8, (k + 1.12) / 8
            b.tube(tile, (x, 2.75 + 0.75 * t0 + 0.05, 5.0 - 3.2 * t0), (x, 2.75 + 0.75 * min(t1, 1) + 0.02, 5.0 - 3.2 * min(t1, 1)), 0.105, 0.09, 7, False)
    for i in range(37):
        b.box(timber, -7.2 + i * 0.4, 3.0, 3.35, 0.06, 0.08, 0.06)
        b.tube(timber, (-7.2 + i * 0.4, 2.66, 4.9), (-7.2 + i * 0.4, 3.4, 1.9), 0.035, sides=6)
    b.box(timber, 0, 2.62, 4.2, 14.4, 0.2, 0.16, grain=True)
    for x in (-6.9, -4.2, -1.5, 1.5, 4.2, 6.9):
        b.box(p['stone'], x, 0.62, 4.2, 0.34, 0.34, 0.34)
        b.tube(timber, (x, 0.78, 4.2), (x, 2.3, 4.2), 0.115, 0.095, 18)
        b.box(timber, x, 2.42, 4.2, 0.3, 0.2, 0.3)
        b.box(timber, x, 2.5, 4.2, 0.9, 0.08, 0.14, grain=True)
    # Doors and shuttered windows.
    dark = window(night * 1.2)
    for x, w, y, h in ((0, 1.7, 1.6, 2.35), (-3.4, 1.5, 1.85, 1.6), (3.4, 1.5, 1.85, 1.6), (-5.6, 1.0, 1.85, 1.6), (5.6, 1.0, 1.85, 1.6)):
        b.box(dark, x, y, 1.81, w, h, 0.05)
        for side in (-1, 1):
            b.box(timber, x + side * (w / 2 + 0.05), y, 1.86, 0.1, h + 0.2, 0.12)
            for k in range(int(h / 0.075)):
                b.box(timber, x + side * w / 4, y - h / 2 + 0.05 + k * 0.075, 1.88, w / 2 - 0.09, 0.06, 0.025, grain=True)
            for off in (0.02, w / 2 - 0.04):
                b.box(timber, x + side * off, y, 1.89, 0.07, h, 0.05)
        b.box(timber, x, y + h / 2 + 0.05, 1.86, w + 0.3, 0.12, 0.14, grain=True)
        b.box(timber, x, y - h / 2 - 0.03, 1.88, w + 0.3, 0.07, 0.2, grain=True)
    for k in range(3):
        b.box(red, 0, 0.36 - k * 0.14, 4.75 + k * 0.32, 3.0, 0.14, 0.36)
    # The oonjal: a teak swing on brass chains.
    brass = plain('#a87f42', 0.28, 1.0)
    b.box(timber, -4.0, 0.98, 3.1, 2.0, 0.07, 0.72, grain=True)
    for x in (-4.9, -3.1):
        for z in (2.82, 3.38):
            for k in range(20):
                b.tube(brass, (x, 1.0 + k * 0.1, z), (x, 1.09 + k * 0.1, z), 0.014 if k % 2 else 0.007, sides=6)
    b.box(slabs('#b9ae9b', '#a99e8b', '#6f6757', 0.6, 0.6, 0.02, 0.8), 0, 0.02, 6.8, 2.6, 0.08, 3.2)
    at = f.At(b, 0, 0, y=0.46)
    cane = wood('#7a5530', '#b98a55')
    for x, turn in ((3.2, -0.5), (4.6, -0.9)):
        f.armchair(f.At(b, x, 2.8, turn, 0.46), fabric('#a9a08d'), cane)
    f.low_table(f.At(b, 3.75, 3.5, 0, 0.46), p['stone'], timber, 0.6, 0.6, 0.42, True)
    for x, z, k, size in ((-2.1, 2.3, 1, 0.4), (-6.3, 2.5, 2, 0.45), (6.4, 2.4, 3, 0.45), (2.1, 2.3, 4, 0.36)):
        f.potted_shrub(at, x, z, plain('#9a5238', 0.9), k, size)
    b.finish()
    if night:
        for x in (-5.5, -2.8, 0, 2.8, 5.5):
            lamp(x, 2.45, 3.0, 55 * night, radius=0.06)
    for x in (-4.45, -3.55):
        cushion(fabric('#c99a3c' if x < -4 else '#7f9172'), x, 1.16, 2.95, 0.5, 0.42, 0.18, 3.2, -0.35)
    lawn(-9.3, -1.4, 5.0, 8.2, 380, 0.08)
    lawn(1.4, 9.3, 5.0, 8.2, 380, 0.08)
    champa = Tree(12, 4.8, 0.74, 4, 0.25, 44, 0.44, 0.12, bark=plain('#8b7f70', 0.9), foliage=leaf('#35521f', '#8aa04c'), aspect=3.0,
                  flowers=leaf('#f3e6c4', '#fffaf0'))
    champa.put(-7.6, 0, 6.6, 1.1, 1)
    palms = fronds(4, 16, 2.2, 0.55, 2.0, stems=1, height=4.6)
    for x, z, s in ((-11.2, 1, 1.1), (11.4, -3, 1.2)):
        for mesh in palms:
            place(mesh, x, 0, z, s, x)
    planting(rng, ((-9, -1.9, 7.8, 0.6), (2.0, 9, 7.8, 0.6), (-7, -2, 5.05, 0.65), (2, 7, 5.05, 0.65)), (0.5, 0.95))


def apartments(night=0.0):
    """Five storeys with deep, staggered balconies full of plants."""
    rng, p = random.Random(3), palette()
    lights(p, night)
    white, sand, slab = plaster('#e9e4d9'), plaster('#c9b79c'), concrete('#c4c0b7')
    timber = wood('#8a6844', '#c9a47a')
    street(rng, white, half=14, front=11.5, gate=(4, 5.5))
    b = Batch('flats', bevel=0.01)
    floors, rise = 5, 3.25
    b.box(sand, 0, 1.5, -1.5, 20, 3.0, 11)
    for x in (-9.4, -5.6, -1.8, 2.0, 5.8, 9.4):
        b.box(slab, x, 1.5, 5.6, 0.5, 3.0, 0.8)
    b.box(plain('#1b1a18', 0.9), 0, 1.5, 4.06, 19, 2.8, 0.05)
    plants = [shrub(k, 0.45, 560, 0.15) for k in (1, 2)] + [shrub(7, 0.45, 340, 0.42, leaf('#5d6b34', '#aeb06a'), 14)]
    for level in range(floors):
        y = 3.1 + level * rise
        b.box(white, 0, y + rise / 2, -1.5, 20, rise, 10.4)
        b.box(slab, 0, y, 1.0, 21.4, 0.26, 12.6)
        for bay, x in enumerate((-7.6, -2.5, 2.5, 7.6)):
            deep = (bay + level) % 2 == 0
            z = 7.6 if deep else 6.6
            window_wall(b, p, x, y + 1.5, 3.8, 4.05, 2.55)
            glow = (bay * 5 + level * 3) % 7
            b.box(window(night * (1.1 if glow < 4 else 0.15), glow * 0.3), x, y + 1.5, 3.74, 4.05, 2.55, 0.03)
            if night and glow < 5:
                lamp(x + 0.6, y + 2.8, 4.8, 42 * night, radius=0.06)
            if deep:
                b.box(slab, x, y, 6.4, 5.0, 0.26, 2.9)
            b.box(p['rail'], x, y + 0.7, z + 0.1, 4.7, 1.0, 0.014)
            b.box(p['frame'], x, y + 1.22, z + 0.1, 4.8, 0.04, 0.05)
            b.box(slab, x - 0.9, y + 0.34, z - 0.25, 2.7, 0.44, 0.5)
            for i in range(6):
                place(rng.choice(plants), x - 2.05 + i * 0.46, y + 0.55, z - 0.22, rng.uniform(0.7, 1.2), rng.uniform(0, 6))
            if (bay + level) % 3 != 1:
                side = 1 if bay % 2 else -1
                for i in range(9):
                    b.box(timber, x + side * (2.3 - i * 0.14), y + 1.62, 6.0, 0.05, 2.95, 0.2, grain=True)
            b.box(p['light'], x + 0.6, y + 3.0, 4.6, 0.14, 0.02, 0.14)
    for x in (-10.15, -5.05, 0, 5.05, 10.15):
        b.box(white, x, 3.1 + floors * rise / 2, 3.2, 0.24, floors * rise, 6.8)
    top = 3.1 + floors * rise
    b.box(slab, 0, top, 0.6, 21.6, 0.34, 13.4)
    b.box(white, 4, top + 1.3, -3, 6, 2.4, 5)
    for i in range(30):
        b.box(timber, -8.6 + i * 0.32, top + 2.7, 0.5, 0.08, 0.18, 5.4, grain=True)
    for x in (-8.5, 0.5):
        for z in (-2, 3):
            b.box(p['frame'], x, top + 1.35, z, 0.14, 2.5, 0.14)
    for i in range(22):
        b.box(p['dark_teak'], 1.36 + i * 0.255, 0.8, 11.5, 0.16, 1.6, 0.06, grain=True)
    b.finish()
    if night:
        for x in (-7.5, -3.7, 0.1, 3.9, 7.6):
            lamp(x, 2.7, 5.2, 80 * night)
    for i in range(26):
        place(rng.choice(plants), -10 + i * 0.78, top + 0.2, 6.6, rng.uniform(0.8, 1.4), rng.uniform(0, 6))
    garden = Tree(21, 6.4, 0.55, 5, 0.2, 40, 0.8, 0.14, foliage=leaf('#31471f', '#86974a'))
    for x, z, s in ((-11.5, 9, 1.0), (-6.4, 9.2, 0.8), (-1.6, 9.4, 0.7), (9.6, 9.2, 0.85), (12.2, 8, 1.05)):
        garden.put(x, 0, z, s, x)
    planting(rng, ((-13.5, 1.0, 10.8, 0.62), (7.2, 13.5, 10.8, 0.62), (-13, -3, 12.6, 1.4)))
