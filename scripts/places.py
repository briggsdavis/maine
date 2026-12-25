"""
Builds src/site/places.json: every town, Pittsburgh neighborhood and zip code the service area
map can reach, grouped into the big areas the site lists them under.

    python3 scripts/places.py <folder>

The folder holds these public files, unzipped:
  2024_Gaz_place_national.txt, 2024_Gaz_cousubs_national.txt, 2024_Gaz_zcta_national.txt
      www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/
  zs.txt      .../maps-data/data/rel2020/zcta520/tab20_zcta520_cousub20_natl.txt
  subest.csv  www2.census.gov/programs-surveys/popest/datasets/2020-2023/cities/totals/sub-est2023.csv
  hoods.json  Pittsburgh neighborhoods (PGHWebNeighborhoods, City of Pittsburgh GIS) as GeoJSON
"""

import csv
import json
import math
import re
import sys
from collections import defaultdict
from pathlib import Path

src = Path(sys.argv[1])
PGH = (-79.9959, 40.4406)
# a little inside the edges of the map in src/site/map.tsx
WEST, EAST, SOUTH, NORTH = -82.84, -77.15, 38.28, 42.55
STATES = {"42": "", "39": "Ohio", "54": "West Virginia", "24": "Maryland", "36": "New York", "51": "Virginia"}

# Allegheny County goes by its parts of town; everywhere else goes by county.
ALLEGHENY = {
    "North Hills": """Ross, Shaler, McCandless, Hampton, Franklin Park, West View, Bellevue, Avalon, Ben Avon,
        Ben Avon Heights, Emsworth, Millvale, Etna, Sharpsburg, Aspinwall, O'Hara, Fox Chapel, Reserve, Pine,
        Marshall, Richland, Bradford Woods, Indiana, West Deer, Ohio, Kilbuck, Blawnox, Aleppo, Sewickley,
        Sewickley Heights, Sewickley Hills, Edgeworth, Leetsdale, Leet, Bell Acres, Glen Osborne, Haysville,
        Glenfield""",
    "South Hills": """Mount Lebanon, Bethel Park, Upper St. Clair, Dormont, Castle Shannon, Brentwood,
        Baldwin, Whitehall, Pleasant Hills, Scott, Green Tree, Jefferson Hills, South Park, Bridgeville,
        Heidelberg, Mount Oliver, South Fayette, West Mifflin""",
    "Eastern Suburbs": """Penn Hills, Monroeville, Plum, Wilkinsburg, Forest Hills, Churchill, Edgewood, Swissvale,
        Braddock, North Braddock, Braddock Hills, Rankin, Turtle Creek, North Versailles, East Pittsburgh,
        East McKeesport, Wilkins, Chalfant, Pitcairn, Wall, Wilmerding, Verona, Oakmont, Trafford""",
    "Western Suburbs": """Moon, Robinson, Carnegie, Crafton, Coraopolis, McKees Rocks, Kennedy, Stowe, Ingram,
        Neville, North Fayette, Findlay, Collier, Crescent, Oakdale, Rosslyn Farms, Thornburg, Pennsbury Village,
        McDonald""",
    "Mon Valley": """McKeesport, Munhall, Homestead, West Homestead, Whitaker, Duquesne, Clairton, White Oak,
        Glassport, Port Vue, Liberty, Lincoln, Dravosburg, Versailles, South Versailles, Elizabeth, Forward,
        West Elizabeth""",
    "Allegheny Valley": """Harrison, Tarentum, Brackenridge, Springdale, Cheswick, Harmar, East Deer, Fawn, Frazer""",
}
PART = {n.strip(): part for part, names in ALLEGHENY.items() for n in names.split(",")}
ORDER = ["City of Pittsburgh", "North Hills", "South Hills", "Eastern Suburbs", "Western Suburbs",
         "Mon Valley", "Allegheny Valley"]

# The city's 90 neighborhoods, with the split ones joined, best known first.
JOIN = {
    "Squirrel Hill": ["Squirrel Hill North", "Squirrel Hill South"],
    "Lawrenceville": ["Lower Lawrenceville", "Central Lawrenceville", "Upper Lawrenceville"],
    "Oakland": ["North Oakland", "Central Oakland", "South Oakland", "West Oakland"],
    "South Side": ["South Side Flats", "South Side Slopes"],
    "Point Breeze": ["Point Breeze", "Point Breeze North"],
    "Homewood": ["Homewood North", "Homewood South", "Homewood West"],
    "Observatory Hill": ["Perry North"],
    "Perry Hilltop": ["Perry South"],
    "Hill District": ["Crawford-Roberts", "Middle Hill", "Upper Hill", "Terrace Village", "Bedford Dwellings"],
    "Downtown": ["Central Business District"],
    "North Side": ["Allegheny Center", "Central Northside", "East Allegheny", "North Shore", "Allegheny West"],
}
PARTS = {p: whole for whole, parts in JOIN.items() for p in parts}
KNOWN = """Shadyside, Squirrel Hill, Lawrenceville, Bloomfield, Highland Park, Point Breeze, East Liberty,
    Oakland, North Side, South Side, Mount Washington, Brookline, Beechview, Greenfield, Regent Square,
    Downtown, Strip District, Morningside, Stanton Heights, Friendship, Garfield, Polish Hill, Troy Hill,
    Brighton Heights, Observatory Hill, Carrick, Overbrook, Westwood, Banksville, Hazelwood"""
KNOWN = [n.strip() for n in KNOWN.split(",")]


def on_map(lon, lat):
    return WEST < lon < EAST and SOUTH < lat < NORTH


def table(name, sep="\t"):
    with open(src / name, encoding="utf-8-sig") as f:
        rows = csv.reader(f, delimiter=sep)
        head = [h.strip() for h in next(rows)]
        for r in rows:
            yield dict(zip(head, (c.strip() for c in r)))


def points(name):
    return {r["GEOID"]: (float(r["INTPTLONG"]), float(r["INTPTLAT"])) for r in table(name)}


def clean(name):
    name = re.sub(r"\s*\(.*\)$", "", name)
    kind = re.search(r" (township|town|city|borough|village|municipality)$", name)
    base = name[: kind.start()] if kind else name
    if base in ("Penn Hills", "Mount Lebanon", "McCandless", "Upper St. Clair"):
        return base.replace("Mount", "Mt.")
    return f"{base} Township" if kind and kind[1] == "township" else base


areas = defaultdict(lambda: {"towns": [], "zips": []})

# towns
counties, rows = {}, []
with open(src / "subest.csv", encoding="latin1") as f:
    for r in csv.DictReader(f):
        if r["STATE"] in STATES:
            if r["SUMLEV"] == "050":
                counties[r["STATE"] + r["COUNTY"]] = r["NAME"]
            elif r["SUMLEV"] in ("061", "157"):
                rows.append(r)


def area_of(county, town=""):
    if county == "42003":
        return "City of Pittsburgh" if town == "Pittsburgh city" else PART[re.sub(r" (township|borough|city|municipality)$", "", town)]
    state = STATES[county[:2]]
    return counties[county] + (f", {state}" if state else "")


cousubs, places = points("2024_Gaz_cousubs_national.txt"), points("2024_Gaz_place_national.txt")
best = {}  # a town in two counties goes under the one most of it is in
for r in rows:
    st, pop = r["STATE"], int(r["POPESTIMATE2023"])
    mcd = r["SUMLEV"] == "061"
    # Pennsylvania's towns are all county subdivisions; elsewhere those are only the townships
    if mcd != (st == "42") and not (mcd and st in ("39", "36") and re.search("town(ship)?$", r["NAME"])):
        continue
    if r["NAME"].startswith("Balance") or r["PLACE"] == "99990" or r["NAME"] == "Pittsburgh city":
        continue
    if pop < (0 if r["COUNTY"] == "003" and st == "42" else 5000 if mcd and st != "42" else 200):
        continue
    county = st + r["COUNTY"]
    at = cousubs.get(county + r["COUSUB"]) if mcd else places.get(st + r["PLACE"])
    if not at or not on_map(*at):
        continue
    key = (st, mcd, r["COUSUB"] if mcd else r["PLACE"])
    # townships of the same name in different counties have different codes, so this is one town
    if key not in best or best[key][0] < pop:
        best[key] = (pop, county, r["NAME"], at)
for pop, county, name, at in sorted(best.values(), key=lambda b: -b[0]):
    towns = areas[area_of(county, name)]["towns"]
    label = clean(name)
    if all(t[0] != label for t in towns):
        towns.append([label, *at])

# the city's neighborhoods
hoods = []
for f in json.load(open(src / "hoods.json"))["features"]:
    g, name = f["geometry"], f["properties"]["hood"].strip()
    if not name:
        continue
    ring = max((p[0] for p in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"])), key=len)
    a = cx = cy = 0
    for (x0, y0, *_), (x1, y1, *_) in zip(ring, ring[1:] + ring[:1]):
        x0, x1, y0, y1 = x0 + 80, x1 + 80, y0 - 40, y1 - 40
        c = x0 * y1 - x1 * y0
        a, cx, cy = a + c, cx + (x0 + x1) * c, cy + (y0 + y1) * c
    hoods.append([PARTS.get(name, name).replace("Mt.", "Mount"), cx / (3 * a) - 80, cy / (3 * a) + 40])
hoods.sort(key=lambda h: (KNOWN.index(h[0]) if h[0] in KNOWN else 99, h[0]))
assert not set(KNOWN) - {h[0] for h in hoods}, set(KNOWN) - {h[0] for h in hoods}
areas["City of Pittsburgh"]["towns"] = hoods

# zips, each under the area most of its land is in
zctas = points("2024_Gaz_zcta_national.txt")
for campus in ("15260", "15282", "15290"):  # zips of a single campus or office
    del zctas[campus]
share = defaultdict(lambda: defaultdict(int))
for r in table("zs.txt", "|"):
    z, sub = r["GEOID_ZCTA5_20"], r["GEOID_COUSUB_20"]
    if z in zctas and sub[:5] in counties and on_map(*zctas[z]):
        share[z][area_of(sub[:5], r["NAMELSAD_COUSUB_20"])] += int(r["AREALAND_PART"])
for z in sorted(share):
    areas[max(share[z], key=share[z].get)]["zips"].append([z, *zctas[z]])


def away(item):
    pts = item[1]["towns"] or item[1]["zips"]
    lon, lat = (sum(p[i] for p in pts) / len(pts) for i in (1, 2))
    return math.hypot((lon - PGH[0]) * 0.76, lat - PGH[1])


out = [
    {"name": n, **{k: [[p[0], round(p[1], 3), round(p[2], 3)] for p in a[k]] for k in ("towns", "zips")}}
    for n, a in sorted(areas.items(), key=lambda i: (ORDER.index(i[0]) if i[0] in ORDER else 99, away(i)))
]
path = Path(__file__).parent.parent / "src/site/places.json"
path.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False) + "\n")
print(len(out), "areas,", sum(len(a["towns"]) for a in out), "towns,", sum(len(a["zips"]) for a in out), "zips")
