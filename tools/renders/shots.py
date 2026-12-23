"""Every image on the site, by name."""
from dataclasses import dataclass
from typing import Callable

import bolarum
import houses
import kit
import rooms


@dataclass
class Shot:
    build: Callable
    width: int = 1440
    height: int = 960
    samples: int = 22
    exposure: float = 0.2  # target mid-grey; lower is moodier
    kelvin: int = 6500  # white balance; lower is cooler


SHOTS = {}
SAMPLE = dict(width=1200, height=800)  # the sample listings need less detail


def shot(name, **options):
    def wrap(fn):
        SHOTS[name] = Shot(fn, **options)
        return fn

    return wrap


# ---- The street, across one day. The camera never moves, so the site can fade between hours.


def street(elevation, azimuth, night=0.0, **sky):
    def build():
        bolarum.scene(night)
        if elevation is None:
            kit.night_sky()
        else:
            kit.sky(elevation, azimuth, **sky)
        kit.camera((-15.0, 1.65, 26.0), (-1.9, 8.3, 0), 26)

    return build


HOURS = {
    'dawn': (dict(elevation=2.5, azimuth=78, night=0.5, dust=2.5), 0.15),
    'morning': (dict(elevation=22, azimuth=62, dust=1.4), 0.21),
    'noon': (dict(elevation=66, azimuth=8), 0.24),
    'afternoon': (dict(elevation=36, azimuth=-52), 0.22),
    'golden': (dict(elevation=10, azimuth=-66, dust=2.2), 0.19),
    'dusk': (dict(elevation=-1.8, azimuth=-108, night=0.32, dust=2.4), 0.12),
    'night': (dict(elevation=None, azimuth=0, night=0.5), 0.05),
}
for hour, (light, exposure) in HOURS.items():
    shot('street-' + hour, width=1920, height=1200, samples=44, exposure=exposure)(street(**light))

# ---- Rooms.


def room(build_room, palette, **options):
    def build():
        s = palette()
        view = build_room(s, **options)
        elevation, azimuth = view.get('sky', s['sun'])
        kit.sky(elevation, azimuth, dust=1.6)
        kit.camera(view['eye'], view['target'], view['lens'])

    return build


LIGHT = {'courtyard': (0.24, 6000), 'terrace': (0.15, 6000), 'verandah': (0.22, 5700)}


def rooms_for(prefix, palette, size=None, **sets):
    for name, build_room in sets.items():
        options = {}
        if isinstance(build_room, tuple):
            build_room, options = build_room
        exposure, kelvin = LIGHT.get(name, (0.27, 5000))
        shot(f'{prefix}-{name}', exposure=exposure, kelvin=kelvin, **(size or {}))(room(build_room, palette, **options))


rooms_for('r01', rooms.residence_01, living=rooms.living, kitchen=rooms.kitchen, bedroom=rooms.bedroom,
          bath=rooms.bath, courtyard=rooms.courtyard, terrace=rooms.terrace)
rooms_for('r02', rooms.residence_02, living=(rooms.living, dict(seed=14)), kitchen=(rooms.kitchen, dict(seed=15)),
          bedroom=(rooms.bedroom, dict(seed=16)), courtyard=(rooms.courtyard, dict(seed=12)), terrace=(rooms.terrace, dict(seed=6)))
rooms_for('brick', rooms.brick_house, SAMPLE, living=(rooms.living, dict(tall=False, seed=21)),
          bedroom=(rooms.bedroom, dict(screens=False, seed=22)), courtyard=(rooms.courtyard, dict(seed=23)))
rooms_for('verandah', rooms.verandah_house, SAMPLE, living=(rooms.living, dict(tall=False, seed=31)),
          bedroom=(rooms.bedroom, dict(screens=False, seed=32)))
rooms_for('flat', rooms.apartment, SAMPLE, living=(rooms.living, dict(tall=False, seed=41, upstairs=True)),
          kitchen=(rooms.kitchen, dict(seed=42, upstairs=True)),
          bedroom=(rooms.bedroom, dict(screens=False, seed=43, upstairs=True)))


# ---- Houses, each from its best side.


def exterior(name, build_house, eye, target, lens, sun, dust=1.6, size=None):
    """Each house twice from one spot: in daylight, and after dark with the lights on."""

    def day():
        build_house()
        kit.sky(*sun, dust=dust)
        kit.camera(eye, target, lens)

    def night():
        build_house(0.5)
        kit.night_sky()
        kit.camera(eye, target, lens)

    size = size or {}
    shot(name, exposure=0.2, **size)(day)
    shot(name + '-night', exposure=0.055, **size)(night)


exterior('r01-gate', bolarum.scene, (-14.8, 1.6, 19.5), (-6.0, 6.6, 1), 25, (24, -48))
exterior('r02-gate', bolarum.scene, (15.2, 1.6, 20.0), (6.4, 6.6, 1), 25, (18, 52))
exterior('brick-front', houses.brick, (-9.5, 1.65, 17.0), (0.4, 4.6, 0), 27, (26, -50), size=SAMPLE)
exterior('verandah-front', houses.verandah, (8.8, 1.6, 15.2), (-0.4, 3.0, 0), 26, (16, 58), 2.0, size=SAMPLE)
exterior('flat-front', houses.apartments, (-17, 1.7, 31), (0.4, 11.6, 0), 24, (28, -46), size=SAMPLE)


@shot('verandah-porch', exposure=0.22, kelvin=5700, **SAMPLE)
def porch():
    houses.verandah()
    kit.sky(20, 40, dust=1.6)
    kit.camera((6.3, 1.5, 3.55), (-3.5, 1.5, 2.95), 21)


# ---- 360 degree views for the virtual tour.


def panorama(build_room, palette, facing, **options):
    def build():
        s = palette()
        view = build_room(s, **options)
        elevation, azimuth = view.get('sky', s['sun'])
        kit.sky(elevation, azimuth, dust=1.6)
        kit.panorama(view['center'], facing)

    return build


for prefix, palette in (('r01', rooms.residence_01), ('r02', rooms.residence_02)):
    for name, build_room, kelvin, exposure, options in (
        ('living', rooms.living, 5000, 0.24, {}),
        ('courtyard', rooms.courtyard, 6000, 0.2, dict(enclosed=True)),
    ):
        shot(f'{prefix}-{name}-360', width=2560, height=1280, samples=24, exposure=exposure, kelvin=kelvin)(
            panorama(build_room, palette, 0, **options))
