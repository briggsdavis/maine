"""
Adds the drive time from the crew's base to the towns in src/site/places.json, as a fourth value in
minutes. Run it again after scripts/places.py, or after moving the base. It takes about 15 minutes.

    python3 scripts/drive-times.py

Only towns within REACH miles of Pittsburgh get one; the site shows no time for the rest. Times come
from the public Valhalla router (OpenStreetMap roads and speed limits, no traffic).
"""

import json
import math
import subprocess
import time
from pathlib import Path

BASE = (-80.0887, 41.1578)  # Grove City, Pennsylvania
PITTSBURGH = (-79.9959, 40.4406)
REACH = 40

path = Path(__file__).parent.parent / "src/site/places.json"
regions = json.loads(path.read_text())


def miles(lon, lat):
    x = (lon - PITTSBURGH[0]) * math.cos(math.radians(lat))
    return math.hypot(x, lat - PITTSBURGH[1]) * 69


def minutes(lon, lat):
    ends = [{"lon": BASE[0], "lat": BASE[1]}, {"lon": lon, "lat": lat}]
    ask = json.dumps({"locations": ends, "costing": "auto"})
    url = "https://valhalla1.openstreetmap.de/route"
    for wait in (3, 10, 30, 0):
        got = subprocess.run(["curl", "-sf", "-m", "30", url, "-d", ask], capture_output=True)
        if not got.returncode:
            return round(json.loads(got.stdout)["trip"]["summary"]["time"] / 60)
        time.sleep(wait)
    return None


towns = [t for r in regions for t in r["towns"]]
near = [t for t in towns if miles(t[1], t[2]) <= REACH]
missed = []
for t in towns:
    del t[3:]
for i, t in enumerate(near):
    took = minutes(t[1], t[2])
    if took is None:
        missed.append(t[0])
    else:
        t.append(took)
    if i % 50 == 0:
        print(i, "of", len(near), t, flush=True)
    time.sleep(0.8)  # it is a free, shared service
path.write_text(json.dumps(regions, separators=(",", ":"), ensure_ascii=False) + "\n")
print(len(near) - len(missed), "of", len(near), "towns have a time. Missed:", missed)
