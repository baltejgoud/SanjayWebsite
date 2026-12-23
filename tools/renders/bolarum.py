"""The Bolarum Two: the same geometry as src/scene/architecture.ts, with render-grade materials."""
import math
import random

from kit import (Batch, Tree, asphalt, concrete, curtain, emit, fabric, glass, lamp, lawn, leaf, place,
                 plain, plaster, shrub, slabs, soil, wood)

SIDES = ((-1, 0.38), (1, -0.48))  # residence 01 on the left, 02 on the right, with their setbacks


def palette():
    return dict(
        stone=slabs('#cdbfa8', '#c3b49b', '#8d8069', 1.6, 0.8, 0.004, 0.72),
        concrete=concrete('#b5b0a6'),
        basalt=slabs('#3a3833', '#322f2b', '#23211e', 0.8, 0.8, 0.004, 0.55),
        teak=wood('#4a2c19', '#94623c'),
        dark_teak=wood('#2b1a10', '#53351f'),
        ivory=plaster('#ddd3c0'),
        frame=plain('#191816', 0.35, 0.6),
        bronze=plain('#6d5333', 0.35, 0.8),
        glass=glass('#e6eeea'),
        rail=glass('#cfe0da', 1.5),
        paving=slabs('#b9ae9b', '#a99e8b', '#6f6757', 0.8, 0.8, 0.01, 0.8),
        light=emit('#ffc98a', 14.0),
        linen=fabric('#d8cfbf'),
        sofa=fabric('#8d8473'),
    )


def window_wall(batch, p, x, y, z, width, h, along_z=False):
    count = round(width / 1.35)
    turn = math.pi / 2 if along_z else 0
    batch.box(p['glass'], x, y, z, width, h, 0.012, turn)
    for i in range(count + 1):
        a = (i - count / 2) * width / count
        batch.box(p['frame'], x + (0 if along_z else a), y, z + (a if along_z else 0), 0.075, h, 0.11, turn)
    for dy in (-h / 2, h * 0.32, h / 2):
        batch.box(p['frame'], x, y + dy, z, width, 0.07, 0.09, turn)


def residence(batch, p, side, z, rng, night):
    """One house. `side` mirrors the plan so the pair share a line of symmetry."""
    x, sign = side * 6.23, -side
    box = batch.box
    # Ground floor: stone fins, a two-car bay and a recessed teak entrance.
    box(p['basalt'], x, 0.24, z - 0.3, 10.85, 0.22, 11.4)
    box(p['stone'], x, 0.37, z - 0.24, 11.05, 0.17, 11.6)
    box(p['stone'], x, 2.12, z - 5.8, 10.6, 3.42, 0.3)
    for a in (-5.15, 5.15, -0.85):
        box(p['stone'], x + a, 2.1, z - 2.75, 0.32, 3.4, 6.1)
        box(p['stone'], x + a, 2.12, z + 4.43, 0.42, 3.44, 1.36)
    box(p['ivory'], x, 2.12, z - 2.8, 10.25, 3.38, 0.16)
    box(p['teak'], x - 2.8, 2.1, z + 4.32, 2.15, 3.4, 0.2, grain=True)
    box(p['bronze'], x - 2.02, 1.98, z + 4.47, 0.04, 1.55, 0.07)
    window_wall(batch, p, x + 2.13, 2.1, z - 0.44, 5.8, 3.3)
    window_wall(batch, p, x - 5.13, 2.1, z + 2.1, 3.75, 3.3, True)
    for i in range(4):
        box(p['stone'], x - 3, 0.09 + i * 0.09, z + 6.33 - i * 0.34, 3.7, 0.13, 0.42)
    box(p['teak'], x, 3.76, z, 11.18, 0.15, 11.83, grain=True)
    box(p['stone'], x, 4.02, z, 11.42, 0.47, 12.05)
    # First floor: a deep cantilever with recessed sliding doors.
    box(p['stone'], x, 6.05, z - 5.72, 10.9, 3.8, 0.34)
    for a in (-5.26, 5.26, -0.4):
        box(p['stone'], x + a, 6.04, z - 2.64, 0.35, 3.74, 6.24)
    box(p['ivory'], x, 6.05, z - 1.77, 10.5, 3.7, 0.15)
    box(p['teak'], x + 1.36, 6.05, z + 1.25, 0.18, 3.62, 5.9, grain=True)
    window_wall(batch, p, x - 0.08, 6.04, z + 4.03, 10.4, 3.62)
    for a in (-5.19, 5.19):
        window_wall(batch, p, x + a, 6.04, z + 2.14, 3.75, 3.64, True)
    box(p['stone'], x + sign * 5.28, 6.08, z + 3.1, 0.8, 3.91, 5.82)
    box(p['stone'], x - sign * 5.42, 6.04, z + 5.63, 0.52, 3.92, 0.76)
    box(p['stone'], x - sign * 5.42, 6.04, z - 0.1, 0.52, 3.92, 0.78)
    box(p['teak'], x, 7.87, z, 11.18, 0.15, 11.9, grain=True)
    box(p['stone'], x, 8.17, z, 11.42, 0.52, 12.05)
    # Teak sun screens and glass balustrades.
    for i in range(16):
        box(p['teak'], x + sign * (4.81 - i * 0.224), 6.03, z + 5.7, 0.09, 3.65, 0.42, -0.22 * sign, True)
    for i in range(11):
        box(p['teak'], x - sign * 5.34, 6.03, z + 0.38 + i * 0.218, 0.4, 3.64, 0.075, grain=True)
    box(p['rail'], x - sign * 2, 4.82, z + 5.8, 6.38, 1.13, 0.02)
    for y in (4.3, 5.38):
        box(p['frame'], x - sign * 2, y, z + 5.8, 6.4, 0.043, 0.065)
    box(p['rail'], x - sign * 5.34, 4.81, z + 3.36, 0.02, 1.09, 4.4)
    box(p['frame'], x - sign * 5.34, 5.38, z + 3.36, 0.06, 0.045, 4.4)
    box(p['stone'], x - sign * 3.88, 4.43, z + 5.96, 3.42, 0.55, 0.87)
    # Roof pavilion and pergola.
    box(p['concrete'], x, 8.55, z - 5.74, 11.2, 0.48, 0.26)
    box(p['stone'], x + sign * 2.4, 9.38, z - 2.57, 4.1, 2.12, 4.22)
    box(p['teak'], x + sign * 2.4, 9.41, z - 0.43, 3.64, 1.91, 0.12, grain=True)
    box(p['basalt'], x + sign * 2.4, 10.49, z - 2.57, 4.45, 0.14, 4.55)
    px = x - sign * 1.57
    for a in (-3, 3):
        for b in (-2, 2):
            box(p['frame'], px + a, 9.49, z + 0.74 + b, 0.125, 2.26, 0.125)
    for b in (-2, 2):
        box(p['frame'], px, 10.63, z + 0.74 + b, 6.66, 0.22, 0.18)
    for i in range(21):
        box(p['teak'], px - 3.24 + 0.324 * i, 10.77, z + 0.74, 0.1, 0.16, 4.65, grain=True)
    box(p['stone'], px, 8.66, z + 4.4, 6.9, 0.52, 0.77)
    # Boundary wall, gates and forecourt.
    box(p['stone'], x - 5.29, 1.02, 9.18, 3.5, 2.12, 0.56)
    box(p['stone'], x - 0.9, 1.03, 9.15, 1.46, 2.17, 0.64)
    for i in range(58):
        box(p['bronze'] if i % 7 == 0 else p['dark_teak'], x + 0.02 + i * 0.109, 0.91, 9.17, 0.07, 1.69, 0.1, grain=True)
    for xx, width in ((x + 3.12, 6.45), (x - 2.59, 1.94)):
        for h in (0.16, 1.63):
            box(p['frame'], xx, h, 9.09, width, 0.115, 0.09)
    for j in range(17):
        box(p['teak'], x - 3.52 + j * 0.109, 0.92, 9.19, 0.08, 1.69, 0.09, grain=True)
    for j in range(12):
        for k in range(8):
            box(p['paving'], x - 4.9 + j * 0.91, 0.05, 6 + k * 0.79 - 2.4, 0.89, 0.14, 0.77)
    # What you glimpse through the glass.
    for level in (0.45, 4.26):
        box(p['sofa'], x - 3.2, level + 0.3, z + 0.3, 1.0, 0.6, 2.8)
        box(p['sofa'], x - 3.62, level + 0.62, z + 0.3, 0.25, 0.7, 2.8)
        box(p['dark_teak'], x - 1.7, level + 0.24, z + 0.3, 1.2, 0.08, 1.2)
        box(p['dark_teak'], x + 3.4, level + 1.1, z - 1.4, 2.4, 2.2, 0.35, grain=True)
    for a, w in ((-4.5, 0.9), (0.75, 0.8), (4.3, 0.9)):
        curtain(p['linen'], x + a, 4.3, 7.75, z + 3.75, w, folds=5, depth=0.05)
    # Lights.
    for a in (-5, -3, 0, 3, 5):
        for y in (3.67, 7.78):
            box(p['light'], x + a, y, z + 5.25, 0.12, 0.03, 0.12)
    box(p['light'], x - 0.22, 7.785, z + 4.32, 9.46, 0.02, 0.03)
    for a in (-5.55, -3.94, -1.48):
        box(p['frame'], x + a, 0.43, 9.78, 0.09, 0.82, 0.09)
        box(p['light'], x + a, 0.84, 9.78, 0.095, 0.1, 0.095)
    if night:
        for lx, ly, lz, power in ((-2.6, 6.9, 1.6, 330), (3.2, 6.9, 1.6, 330), (2.4, 3.0, -1.6, 260), (-3.2, 3.1, 1.6, 220),
                                  (2.2, 3.3, 4.6, 120), (-2.8, 3.3, 5.4, 90)):
            lamp(x + lx, ly, z + lz, power * night)
        lamp(px, 10.2, z + 0.8, 70 * night)
        for a in (-5.55, -3.94, -1.48):
            lamp(x + a, 0.9, 10.0, 14 * night, radius=0.05)


def site(p, seed=11):
    """Road, planting and the tree belt that screens the horizon."""
    rng = random.Random(seed)
    ground = Batch('ground', bevel=0)
    ground.box(soil('#5a5430', '#857a4c'), 0, -0.33, -90, 420, 0.35, 215)
    ground.box(asphalt(), 0, -0.1, 27, 420, 0.1, 31)
    ground.box(soil(), 0, -0.2, 90, 420, 0.3, 95)
    ground.finish()
    kerb = Batch('kerb', bevel=0.01)
    for i in range(-32, 33):
        kerb.box(p['paving'], i * 1.6, 0.0, 10.35, 1.585, 0.13, 1.46)
        kerb.box(p['concrete'], i * 1.6, -0.03, 11.2, 1.585, 0.19, 0.2)
    kerb.box(p['concrete'], 0, 1, -9.6, 27, 2, 0.25)
    for x in (-13.25, 0, 13.25):
        kerb.box(p['concrete'], x, 0.9, 0, 0.23, 1.8, 19.2)
    for side in (-1, 1):
        kerb.box(p['stone'], side * 31, 0.85, 9.3, 35, 1.7, 0.25)
    kerb.finish()

    broad = [Tree(s, 9.5, 0.62, 5, 0.23, 62, 1.15, 0.26, foliage=leaf(a, b)) for s, a, b in
             ((3, '#2a3b1a', '#69793a'), (8, '#34451f', '#7f8a42'))]
    garden = Tree(21, 5.2, 0.55, 4, 0.16, 110, 0.62, 0.09, foliage=leaf('#31471f', '#86974a'))
    champa = Tree(5, 4.2, 0.72, 4, 0.24, 34, 0.42, 0.1, bark=plain('#8b7f70', 0.9), foliage=leaf('#35521f', '#8aa04c'),
                  aspect=3.0, flowers=leaf('#f3e6c4', '#fffaf0'))
    bush = [shrub(s, 0.55, 1500, 0.1) for s in (1, 2, 3)]
    grasses = [shrub(s, 0.42, 900, 0.32, leaf('#5d6b34', '#a3a65f'), 14) for s in (4, 5)]

    for i in range(34):
        broad[i % 2].put(-72 + i * 4.4 + rng.uniform(-2, 2), 0, -20 - rng.uniform(0, 22), rng.uniform(0.7, 1.15), rng.uniform(0, 6))
    for x, z, s in ((-19.5, 1, 0.95), (-23, -7, 1.15), (-29, 4.5, 1.05), (19.5, -2, 0.9), (24, 3, 1.1), (31, -4, 1.2)):
        broad[rng.randrange(2)].put(x, 0, z, s, rng.uniform(0, 6))
    for side, z in SIDES:
        x = side * 6.23
        champa.put(x - 5.0, 0.1, 7.7, 0.95, side)
        garden.put(x + 4.55, 0.1, 7.4, 0.62, side * 2)
        garden.put(x - side * 3.94 * -1, 8.5, z + 1.0, 0.5, 1 + side)
        for j in range(9):
            place(bush[j % 3], x - 6.2 + j * 0.42, 0.02, 9.75 + rng.uniform(-0.05, 0.12), rng.uniform(0.5, 0.95), rng.uniform(0, 6))
        for j in range(8):
            place(rng.choice(bush + grasses), x + side * (2.4 + j * 0.42), 4.62, z + 5.98, rng.uniform(0.45, 0.85), rng.uniform(0, 6))
            place(rng.choice(bush + grasses), x + side * (-1.5 + j * 0.86), 8.85, z + 4.4, rng.uniform(0.55, 1.0), rng.uniform(0, 6))
        for j in range(16):
            place(rng.choice(bush), side * (14.2 + j * 1.05), 0, 8.6 + rng.uniform(-0.4, 0.4), rng.uniform(0.9, 1.7), rng.uniform(0, 6))
    lawn(-24, -13.6, 3, 9, 260, 0.13)
    lawn(13.6, 24, 3, 9, 260, 0.13)


def scene(night=0.0):
    p = palette()
    p['light'] = emit('#ffc98a', 3.0 + 22.0 * night)
    site(p)
    for side, z in SIDES:
        batch = Batch('residence', bevel=0.007)
        residence(batch, p, side, z, random.Random(37), night)
        batch.finish()
