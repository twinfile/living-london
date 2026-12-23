"""Transit lines with elevation, from the GTFS files the city lists in bake.json -> city/shapes.json

bake.json:  "gtfs": ["https://.../gtfs.zip", ...]   (tools/bake/world.sh downloads them to .geo/<city>/misc/gtfs_<n>.zip)
Rail, metro and tram routes are keyed by route_id, buses by their short name: a vehicle feed that reports the same
route_id has its trains drawn on these lines. When no GTFS zip yields rail shapes, OpenStreetMap route relations fill in."""
import sys, os, re, json, csv, io, zipfile, gzip, pickle, collections, numpy as np, shapely
from shapely.geometry import box
from scipy import ndimage
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from geo import *

GEO, OUT = sys.argv[1:3]
_meta = json.load(open(OUT + '/meta.json')) if os.path.exists(OUT + '/meta.json') else {}
# Height grid comes from the baked tiles: city.json bounds may have moved since the last full bake.
_GH, _GW = int(_meta.get('gh') or GH), int(_meta.get('gw') or GW)
_CELL, _GX0, _GN0 = float(_meta.get('cell') or CELL), float(_meta.get('gx0') if _meta.get('gx0') is not None else GX0), float(_meta.get('gn0') if _meta.get('gn0') is not None else GN0)
_h = gzip.open(OUT + '/height.bin.gz').read()
if _h[:4] == b'LBH2':
    _n = _GH * _GW
    _z = np.frombuffer(_h, 'u1', _n, 4).astype('i4') | (np.frombuffer(_h, 'u1', _n, 4 + _n).astype('i4') << 8)
    _d = ((_z >> 1) ^ -(_z & 1)).astype('i2').astype('i4')
    HG = np.cumsum(np.cumsum(_d).astype('i2').astype('i4').reshape(_GH, _GW), axis=1).astype('i2') / 16
else:
    HG = np.frombuffer(_h, '<i2').reshape(_GH, _GW) / 16

def height(x, n):
    fx = np.clip((np.asarray(x) - _GX0) / _CELL, 0, _GW - 1.001)
    fn = np.clip((np.asarray(n) - _GN0) / _CELL, 0, _GH - 1.001)
    i, j = fx.astype(int), fn.astype(int); a, b = fx - i, fn - j
    return (HG[j, i] * (1 - a) + HG[j, i + 1] * a) * (1 - b) + (HG[j + 1, i] * (1 - a) + HG[j + 1, i + 1] * a) * b

LIMIT = box(X0 - 2000, N0 - 2000, X1 + 2000, N1 + 2000)
rail, bus = {}, {}

def clip_ls(g):
    r = shapely.intersection(g, LIMIT)
    for p in shapely.get_parts(r):
        if p.geom_type == 'LineString' and p.length > 80:
            yield p
        elif p.geom_type in ('MultiLineString', 'GeometryCollection'):
            yield from clip_ls(p)

# GTFS route_type (basic and extended) -> how the line is drawn. Ferries and cable cars are left to their positions.
def kind(t):
    t = int(t or 3)
    if t in (0, 5, 12) or 900 <= t < 1000: return 'lightrail'
    if t == 1 or 400 <= t < 500: return 'subway'
    if t == 2 or 100 <= t < 200: return 'commuter'
    if t in (3, 11) or 200 <= t < 300 or 700 <= t < 900: return 'bus'
    return None
DEFAULT = dict(lightrail='#2a9d5c', subway='#d1495b', commuter='#7a5ea8')
NAMED = dict(red='#c41e3a', blue='#003688', green='#00782a', yellow='#ffd300', orange='#ee7c0e', purple='#9b0056', brown='#b36305', black='#4a4a4a', grey='#8d8d8d', gray='#8d8d8d', pink='#f3a9bb', cyan='#00a0df', magenta='#9b0056', lime='#84b817', maroon='#9b0058')
TFL = {
    'bakerloo': '#B36305', 'central': '#E32017', 'circle': '#FFD300', 'district': '#00782A', 'hammersmith & city': '#F3A9BB',
    'jubilee': '#A0A5A9', 'metropolitan': '#9B0056', 'northern': '#4a4a4a', 'piccadilly': '#003688', 'victoria': '#0098D4',
    'waterloo & city': '#95CDBA', 'dlr': '#00A4A7', 'elizabeth': '#6950A1', 'tram': '#84B817', 'london trams': '#84B817',
    'liberty': '#5D6061', 'lioness': '#FAA61A', 'mildmay': '#0077AD', 'suffragette': '#5BBD72', 'weaver': '#823A62', 'windrush': '#ED1B00',
}

def lift(hexcol):
    r, g, b = int(hexcol[1:3], 16), int(hexcol[3:5], 16), int(hexcol[5:7], 16)
    return '#4a4a4a' if 0.2126 * r + 0.7152 * g + 0.0722 * b < 28 else hexcol

def colour_of(raw, mode, ref='', name='', network=''):
    key = (ref or '').strip().lower()
    net, nm = (network or '').lower(), (name or '').lower()
    head = nm.split(':')[0].strip()
    if 'tram' in net: return TFL['tram']
    if key in TFL: return TFL[key]
    if head in TFL: return TFL[head]
    if head.endswith(' line') and head[:-5] in TFL: return TFL[head[:-5]]
    for token, col in TFL.items():
        if net == token or net.startswith(token + ' ') or net.endswith(' ' + token): return col
    s = (raw or '').strip()
    if re.fullmatch(r'#[0-9A-Fa-f]{6}', s): return lift(s)
    if re.fullmatch(r'[0-9A-Fa-f]{6}', s): return lift('#' + s)
    named = (raw or '').strip().lower()
    return lift(NAMED[named]) if named in NAMED else DEFAULT[mode]

def add_rail_line(rid, name, col, mode, g):
    m = max(2, int(g.length / 40) + 1)
    p = shapely.get_coordinates(shapely.line_interpolate_point(g, np.linspace(0, g.length, m)))
    yy = ndimage.gaussian_filter1d(height(p[:, 0], p[:, 1]) + 0.4, 1.5, mode='nearest')
    R = rail.setdefault(rid, dict(color=col, name=name, type=mode, lines=[]))
    R['lines'].append([round(float(val), 1) for row in zip(p[:, 0], -p[:, 1], yy, np.zeros(len(p), int)) for val in row])

def load_gtfs(zip_path):
    if not os.path.exists(zip_path): return
    z = zipfile.ZipFile(zip_path)
    if 'shapes.txt' not in z.namelist(): print('no shapes.txt in', zip_path, flush=True); return
    rd = lambda f: csv.DictReader(io.TextIOWrapper(z.open(f), 'utf-8-sig'))
    routes = {r['route_id']: r for r in rd('routes.txt')}
    # pick up to 2 representative shapes per (route_short_name, direction_id)
    by_rd = collections.defaultdict(collections.Counter)
    for t in rd('trips.txt'):
        sid = t.get('shape_id')
        if not sid or t['route_id'] not in routes: continue
        r = routes[t['route_id']]
        if not kind(r.get('route_type')): continue
        key = (r.get('route_short_name') or r.get('route_long_name') or t['route_id'], t.get('direction_id') or '0', t['route_id'])
        by_rd[key][sid] += 1
    want = collections.defaultdict(list)
    for (rname, d, rid), cnt in by_rd.items():
        top_sid = cnt.most_common(1)[0][0]
        want[top_sid].append((rname, int(d) if d.isdigit() else 0, rid))

    pts = collections.defaultdict(list)
    for r in rd('shapes.txt'):
        sid = r['shape_id']
        if sid in want:
            pts[sid].append((int(r['shape_pt_sequence']), float(r['shape_pt_lon']), float(r['shape_pt_lat'])))

    seen = collections.defaultdict(list)
    for sid, v in pts.items():
        if len(v) < 2: continue
        a = np.array(sorted(v))
        # quick bbox reject in degrees
        if a[:, 1].max() < W - 0.05 or a[:, 1].min() > E + 0.05 or a[:, 2].max() < S - 0.05 or a[:, 2].min() > N + 0.05:
            continue
        x, n = fwd(a[:, 1], a[:, 2])
        raw = shapely.LineString(np.column_stack([x, n]))
        for seg in clip_ls(raw):
            g = seg.simplify(4)
            for rname, d, rid in want[sid]:
                if any(g.hausdorff_distance(o) < 40 for o in seen[rname, d]) or len(seen[rname, d]) >= 3:
                    continue
                seen[rname, d].append(g)
                r = routes[rid]; mode = kind(r.get('route_type'))
                if mode != 'bus':
                    col = colour_of(r.get('route_color') or '', mode, r.get('route_short_name') or '', r.get('route_long_name') or '')
                    add_rail_line(rid, r.get('route_long_name') or r.get('route_short_name') or rid, col, mode, g)
                else:
                    coords = shapely.get_coordinates(g)
                    L_ = []
                    for cx, cy in coords:
                        L_ += [int(round(cx)), int(round(-cy)), -1]
                    bus.setdefault(rname, []).append([d] + L_)

import glob
gtfs_zips = sorted(glob.glob(GEO + '/misc/gtfs_*.zip'))
for f in gtfs_zips: load_gtfs(f)

URBAN = re.compile(r'overground|docklands|\bdlr\b|\btrams?\b|u-bahn|\bmtr\b', re.I)

def osm_draw_mode(mode, name, ref, network, operator, metro_ops):
    """Branded metro and suburban rail stay thick; leftover train relations draw as commuter."""
    if mode != 'commuter': return mode
    blob = ' '.join(x or '' for x in (name, ref, network, operator))
    if re.search(r'elizabeth|underground', blob, re.I): return 'subway'
    if URBAN.search(blob) or (operator and operator in metro_ops): return 'lightrail'
    return 'commuter'

def load_osm_routes():
    path = GEO + '/osm/layers.pkl'
    if not os.path.exists(path): return []
    routes = pickle.load(open(path, 'rb')).get('rail_route') or []
    metro_ops = {op for _, mode, _, _, _, _, op, _ in routes if mode in ('subway', 'lightrail') and op}
    seen = collections.defaultdict(list)
    for geom, mode, name, ref, col, network, operator, oid in routes:
        mode = osm_draw_mode(mode, name, ref, network, operator, metro_ops)
        # Train service patterns collapse to one ribbon per operator; metro lines keep their ref.
        label = (operator or name or ref) if mode == 'commuter' else (ref or name)
        if not label: continue
        key, cap = (mode, label), 6 if mode == 'commuter' else 12
        g0 = geom if geom.geom_type == 'LineString' else geom
        title = label if mode == 'commuter' else (name or label)
        for raw in (shapely.get_parts(g0) if g0.geom_type != 'LineString' else [g0]):
            for seg in clip_ls(raw):
                g = seg.simplify(4)
                if any(g.hausdorff_distance(o) < 40 for o in seen[key]) or len(seen[key]) >= cap: continue
                seen[key].append(g)
                add_rail_line('osm:' + label, title, colour_of(col, mode, ref, name, network), mode, g)
    return routes

if not rail: load_osm_routes()

def station_rows():
    rows, seen = [], set()
    for zpath in gtfs_zips:
        if not os.path.exists(zpath): continue
        z = zipfile.ZipFile(zpath)
        if 'stops.txt' not in z.namelist(): continue
        stops = list(csv.DictReader(io.TextIOWrapper(z.open('stops.txt'), 'utf-8-sig')))
        parents = [s for s in stops if (s.get('location_type') or '0') == '1']
        use = parents or []
        for s in use:
            try: lat, lon = float(s['stop_lat']), float(s['stop_lon'])
            except (KeyError, ValueError): continue
            if not (W <= lon <= E and S <= lat <= N): continue
            sid = s.get('stop_id') or ''
            if not sid or sid in seen: continue
            seen.add(sid)
            rows.append(dict(id=sid, name=s.get('stop_name') or sid, lat=lat, lon=lon))
    if rows: return rows
    path = GEO + '/osm/layers.pkl'
    if not os.path.exists(path): return []
    for lon, lat, name, col, network, sid in pickle.load(open(path, 'rb')).get('station') or []:
        if sid in seen or not (W <= lon <= E and S <= lat <= N): continue
        seen.add(sid)
        rows.append(dict(id=sid, name=name, lat=lat, lon=lon, color=colour_of(col, 'subway', '', name, network) if col else None, network=network or None))
    return rows

stations = station_rows()
json.dump(dict(rail=rail, bus=bus), open(OUT + '/shapes.json', 'w'), separators=(',', ':'))
json.dump(stations, open(OUT + '/stations.json', 'w'), separators=(',', ':'))
print('shapes baked:', len(rail), 'rail routes,', len(bus), 'bus routes,', len(stations), 'stations', flush=True)
