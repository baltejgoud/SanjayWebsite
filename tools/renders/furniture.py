"""Furniture and small objects. Everything is placed through `At`, a local frame on the floor."""
import math

from kit import cushion, curtain, emit, fronds, lamp, lathe, leaf, place, plain, shrub


class At:
    def __init__(self, batch, x, z, turn=0.0, y=0.0):
        self.batch, self.x, self.y, self.z, self.turn = batch, x, y, z, turn
        self.c, self.s = math.cos(turn), math.sin(turn)

    def point(self, x, y, z):
        return (self.x + x * self.c + z * self.s, self.y + y, self.z - x * self.s + z * self.c)

    def box(self, mat, x, y, z, w, h, d, grain=False, angle=0.0):
        self.batch.box(mat, *self.point(x, y, z), w, h, d, self.turn + angle, grain)

    def tube(self, mat, a, b, r0, r1=None, sides=12):
        self.batch.tube(mat, self.point(*a), self.point(*b), r0, r1, sides)

    def soft(self, mat, x, y, z, w, h, d, soft=6.0, tilt=0.0, turn=0.0):
        cushion(mat, *self.point(x, y, z), w, h, d, soft, tilt, self.turn + turn)

    def spin(self, mat, x, y, z, profile):
        lathe(mat, *self.point(x, y, z), profile)


def sofa(at, cloth, legs, width=2.6, depth=0.98, pillows=(), chaise=0):
    at.box(cloth, 0, 0.24, 0, width, 0.2, depth)
    seats = max(2, round(width / 0.95))
    w = (width - 0.36) / seats
    for i in range(seats):
        x = -width / 2 + 0.18 + w * (i + 0.5)
        at.soft(cloth, x, 0.42, 0.06, w * 1.01, 0.22, depth - 0.18, 8)
        at.soft(cloth, x, 0.66, -depth / 2 + 0.25, w * 1.0, 0.46, 0.25, 5, -0.17)
    at.soft(cloth, 0, 0.45, -depth / 2 + 0.08, width, 0.66, 0.2, 12)
    for side in (-1, 1):
        at.soft(cloth, side * (width / 2 - 0.08), 0.38, 0, 0.2, 0.5, depth, 10)
        for z in (-depth / 2 + 0.1, depth / 2 - 0.1):
            at.tube(legs, (side * (width / 2 - 0.12), 0, z), (side * (width / 2 - 0.12), 0.15, z), 0.016)
    if chaise:
        x = chaise * (width / 2 - w / 2 - 0.1)
        at.box(cloth, x, 0.24, depth * 0.85, w + 0.1, 0.2, 0.95)
        at.soft(cloth, x, 0.42, depth * 0.85, w + 0.08, 0.22, 1.0, 8)
    for i, (mat, x) in enumerate(pillows):
        at.soft(mat, x, 0.72, -depth / 2 + 0.45, 0.48, 0.44, 0.17, 3.2, -0.3, 0.18 * (-1) ** i)


def armchair(at, cloth, wood):
    for side in (-1, 1):
        at.box(wood, side * 0.36, 0.52, 0.02, 0.05, 0.045, 0.72, True)
        at.box(wood, side * 0.36, 0.26, 0.33, 0.045, 0.52, 0.05, True)
        at.box(wood, side * 0.36, 0.34, -0.3, 0.045, 0.7, 0.05, True)
    at.box(wood, 0, 0.27, 0.3, 0.7, 0.05, 0.05, True)
    at.box(wood, 0, 0.27, -0.28, 0.7, 0.05, 0.05, True)
    at.soft(cloth, 0, 0.38, 0.03, 0.66, 0.17, 0.68, 7, -0.06)
    at.soft(cloth, 0, 0.67, -0.29, 0.66, 0.56, 0.17, 6, -0.26)


def low_table(at, top, base, w=1.3, d=0.75, h=0.34, round_top=False):
    if round_top:
        r = w / 2
        at.spin(top, 0, h, 0, [(0, -0.03), (r - 0.02, -0.03), (r, -0.015), (r - 0.01, 0), (0, 0)])
        at.spin(base, 0, 0, 0, [(r * 0.55, 0), (r * 0.5, h * 0.5), (r * 0.55, h - 0.03)])
        return
    at.box(top, 0, h, 0, w, 0.045, d, True)
    for x in (-w / 2 + 0.16, w / 2 - 0.16):
        at.box(base, x, h / 2 - 0.01, 0, 0.05, h - 0.03, d - 0.12)


def rug(at, mat, w, d):
    at.box(mat, 0, 0.012, 0, w, 0.022, d)


def books(at, colors, x, y, z, turn=0.2):
    for i, color in enumerate(colors):
        at.box(plain(color, 0.7), x, y + 0.016 + i * 0.032, z, 0.29 - i * 0.02, 0.03, 0.21 - i * 0.012, angle=turn * (i % 2 - 0.4))


def vase(at, mat, x, y, z, h=0.3, r=0.09):
    at.spin(mat, x, y, z, [(0, 0), (r * 0.62, 0), (r * 0.95, h * 0.28), (r, h * 0.45), (r * 0.72, h * 0.75),
                           (r * 0.36, h * 0.9), (r * 0.44, h), (r * 0.36, h * 0.98), (r * 0.28, h * 0.88)])


def bowl(at, mat, x, y, z, r=0.17):
    at.spin(mat, x, y, z, [(0, 0), (r * 0.42, 0), (r * 0.8, r * 0.22), (r, r * 0.52), (r * 0.95, r * 0.52),
                           (r * 0.74, r * 0.26), (0, r * 0.08)])


def potted_palm(at, x, z, pot, seed=1, scale=1.0, height=0.7):
    at.spin(pot, x, 0, z, [(0, 0), (0.17, 0), (0.24, 0.2), (0.25, 0.42), (0.22, 0.43), (0.21, 0.36), (0, 0.36)])
    px, py, pz = at.point(x, 0.32, z)
    for mesh in fronds(seed, 9, 1.0, 0.32, 0.95, stems=4, height=height):
        place(mesh, px, py, pz, scale, seed)


def potted_shrub(at, x, z, pot, seed=1, size=0.36, y=0.0, foliage=None, leaf_size=0.16):
    at.spin(pot, x, y, z, [(0, 0), (0.15, 0), (0.2, 0.3), (0.21, 0.34), (0.18, 0.34), (0, 0.3)])
    px, py, pz = at.point(x, y + 0.32, z)
    place(shrub(seed, size, 340, leaf_size, foliage or leaf('#27431f', '#5f8742', 0.3), 1.7), px, py, pz, 1, seed)


def pendant(at, x, y, z, ceiling, shade, cord, kind='dome', glow=9.0, power=14):
    at.tube(cord, (x, y + 0.12, z), (x, ceiling, z), 0.004, sides=6)
    if kind == 'globe':
        at.soft(emit('#ffdcae', glow), x, y, z, 0.24, 0.24, 0.24, 2.0)
    elif kind == 'tube':
        at.spin(shade, x, y - 0.12, z, [(0.045, 0), (0.045, 0.34), (0.0, 0.34)])
        at.spin(emit('#ffd19a', glow * 2), x, y - 0.115, z, [(0, 0), (0.04, 0)])
    else:
        at.spin(shade, x, y - 0.08, z, [(0.23, 0), (0.21, 0.06), (0.14, 0.15), (0.035, 0.2), (0.02, 0.24)])
        at.spin(emit('#ffd19a', glow * 1.5), x, y - 0.05, z, [(0, 0), (0.07, 0)])
    lamp(*at.point(x, y - 0.18, z), power, radius=0.08)


def floor_lamp(at, metal, x, z, h=1.62, shade=None):
    at.spin(metal, x, 0, z, [(0, 0), (0.15, 0), (0.15, 0.02), (0.012, 0.025)])
    at.tube(metal, (x, 0, z), (x, h, z), 0.011)
    at.spin(shade or emit('#ffd9ab', 3.2), x, h - 0.24, z, [(0.2, 0), (0.155, 0.28)])
    lamp(*at.point(x, h - 0.1, z), 16, radius=0.1)


def dining_chair(at, wood, cloth):
    for x in (-0.2, 0.2):
        at.tube(wood, (x * 1.1, 0, 0.22), (x, 0.45, 0.19), 0.013, 0.019, 8)
        at.tube(wood, (x * 1.15, 0, -0.26), (x, 0.45, -0.2), 0.013, 0.019, 8)
        at.tube(wood, (x, 0.45, -0.2), (x * 1.08, 0.8, -0.27), 0.019, 0.014, 8)
    at.soft(cloth, 0, 0.465, 0, 0.47, 0.075, 0.46, 7)
    for i in range(7):
        t = (i - 3) / 3
        at.box(wood, t * 0.21, 0.755, -0.285 + 0.055 * t * t, 0.078, 0.13, 0.02, angle=t * -0.42)


def stool(at, wood, metal, h=0.66):
    at.spin(wood, 0, h - 0.04, 0, [(0, 0), (0.17, 0), (0.185, 0.02), (0.175, 0.04), (0, 0.034)])
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        at.tube(metal, (math.cos(a) * 0.2, 0, math.sin(a) * 0.2), (math.cos(a) * 0.12, h - 0.03, math.sin(a) * 0.12), 0.009, sides=8)


def bed(at, frame, sheet, throw, accent, w=1.9, length=2.1):
    at.box(frame, 0, 0.17, 0, w + 0.14, 0.2, length + 0.1, True)
    at.soft(sheet, 0, 0.4, 0, w, 0.3, length, 14)
    at.soft(sheet, 0, 0.5, 0.26, w + 0.12, 0.2, length - 0.5, 9)
    at.soft(throw, 0, 0.545, length / 2 - 0.42, w + 0.17, 0.17, 0.62, 9)
    for x in (-w * 0.25, w * 0.25):
        at.soft(sheet, x, 0.68, -length / 2 + 0.2, w * 0.43, 0.46, 0.2, 3.4, -0.42)
        at.soft(sheet, x * 0.98, 0.64, -length / 2 + 0.4, w * 0.4, 0.4, 0.18, 3.4, -0.6)
    at.soft(accent, 0, 0.64, -length / 2 + 0.62, w * 0.36, 0.28, 0.15, 3.4, -0.62)


def bedside(at, wood, x, z=-0.8, h=0.46):
    at.box(wood, x, h - 0.1, z, 0.5, 0.2, 0.42, True)
    at.box(wood, x, h + 0.015, z, 0.54, 0.025, 0.45, True)


def frame_art(at, mat, border, x, y, z, w, h, along='x'):
    if along == 'x':
        at.box(border, x, y, z, w + 0.05, h + 0.05, 0.03)
        at.box(mat, x, y, z + 0.012, w, h, 0.02)
    else:
        at.box(border, x, y, z, 0.03, h + 0.05, w + 0.05)
        at.box(mat, x + 0.012 * (1 if x < 0 else -1), y, z, 0.02, h, w)


def drapes(at, cloth, x, z, h, width, along='z', y=0.02):
    px, py, pz = at.point(x, y, z)
    curtain(cloth, px, py, h, pz, width, along, 0.06, max(4, round(width * 6)))
