"""Every picture on the site, by name."""
from dataclasses import dataclass
from typing import Callable

import bolarum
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


def shot(name, **options):
    def wrap(fn):
        SHOTS[name] = Shot(fn, **options)
        return fn

    return wrap


# ---- The street. One camera at three hours, so the page can fade between them. src/film/film.ts ends its
# live model on this same camera.


def street(night=0.0, **sky):
    def build():
        bolarum.scene(night)
        kit.sky(**sky) if sky else kit.night_sky()
        kit.camera((-15.0, 1.65, 26.0), (-1.9, 8.3, 0), 26)

    return build


LARGE = dict(width=1920, height=1200, samples=44)
shot('street-golden', exposure=0.19, **LARGE)(street(elevation=10, azimuth=-66, dust=2.2))
shot('street-dusk', exposure=0.12, **LARGE)(street(0.32, elevation=-1.8, azimuth=-108, dust=2.4))
shot('street-night', exposure=0.05, **LARGE)(street(0.5))

# ---- Each house from its own gate.


def gate(eye, target, elevation, azimuth):
    def build():
        bolarum.scene()
        kit.sky(elevation, azimuth, dust=1.6)
        kit.camera(eye, target, 25)

    return build


shot('r01-gate')(gate((-14.8, 1.6, 19.5), (-6.0, 6.6, 1), 24, -48))
shot('r02-gate')(gate((15.2, 1.6, 20.0), (6.4, 6.6, 1), 18, 52))

# ---- The rooms of Residence 01.


def room(build_room):
    def build():
        s = rooms.style()
        view = build_room(s)
        elevation, azimuth = view.get('sky', s['sun'])
        kit.sky(elevation, azimuth, dust=1.6)
        kit.camera(view['eye'], view['target'], view['lens'])

    return build


for name, build_room, exposure, kelvin in (
    ('living', rooms.living, 0.27, 5000),
    ('kitchen', rooms.kitchen, 0.27, 5000),
    ('bedroom', rooms.bedroom, 0.27, 5000),
    ('bath', rooms.bath, 0.27, 5000),
    ('courtyard', rooms.courtyard, 0.24, 6000),
    ('terrace', rooms.terrace, 0.15, 6000),
):
    shot('r01-' + name, exposure=exposure, kelvin=kelvin)(room(build_room))
