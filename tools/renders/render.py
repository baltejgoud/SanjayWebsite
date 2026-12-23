"""Render one or more shots.

    blender -b -P tools/renders/render.py -- --out <folder> [--scale .25] [--samples 24] [shot ...]

With no shot names, every shot that is not already in the output folder is rendered.
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import kit  # noqa: E402
import shots  # noqa: E402

args = argparse.ArgumentParser()
args.add_argument('--out', required=True)
args.add_argument('--scale', type=float, default=1.0)
args.add_argument('--samples', type=int)
args.add_argument('--force', action='store_true')
args.add_argument('names', nargs='*')
args = args.parse_args(sys.argv[sys.argv.index('--') + 1 :])
os.makedirs(args.out, exist_ok=True)

previous = None
for name in args.names or list(shots.SHOTS):
    path = os.path.join(args.out, name + '.png')
    if os.path.exists(path) and not args.force:
        continue
    shot = shots.SHOTS[name]
    start = time.time()
    kit.reset()
    kit.configure(int(shot.width * args.scale), int(shot.height * args.scale), args.samples or shot.samples, shot.kelvin)
    shot.build()
    kit.meter(shot.exposure, args.out)
    kit.save(path)
    print(f'SHOT {name} {time.time() - start:.0f}s', flush=True)
