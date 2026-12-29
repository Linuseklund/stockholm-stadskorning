"""Generate local metric city geometry from the Stockholm BBBike OSM PBF."""
import osmium as o,json,math,collections
from shapely.geometry import Polygon,LineString,box
from shapely.ops import polygonize,unary_union
from shapely import make_valid
def pt(p):
 return (round((p.lon-18.064)*56930,1),round((59.332-p.lat)*111410,1))
bbox=box(-4600,-4000,6200,3950)
def inside(p):
 return -4600<p[0]<6200 and -4000<p[1]<3950
def num(s):
 try:return int(float(s.split(';')[0].replace(' m','')))
 except:return 0
roads=[]; buildings=[]; green=[]; water=[]; coast=[]; trees=[];poi={};cross=collections.Counter(); stats=collections.Counter()
def pack(p):return [round(c,1) for a in p for c in a]
def polys(p,arr):
 if p.geom_type=='Polygon' and p.area>15:
  arr.append([pack(p.exterior.coords[:-1])]+[pack(r.coords[:-1]) for r in p.interiors])
 elif hasattr(p,'geoms'):
  for part in p.geoms:polys(part,arr)
hw=['motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','service']
for w in o.FileProcessor("raw/stockholm.pbf").with_locations().with_areas():
 t=w.tags
 if w.is_node():
  k=t.get('highway')
  if k not in ('crossing','stop','traffic_signals','give_way','bus_stop','speed_camera') and t.get('natural')!='tree':continue
  p=pt(w)
  if not inside(p):continue
  if k:
   if k=='crossing' and t.get('crossing')=='unmarked':continue
   if k=='crossing' and (t.get('crossing')=='traffic_signals' or t.get('crossing:signals')=='yes'):k='traffic_signals'
   poi[w.id]=(k,t.get('direction',t.get('traffic_signals:direction','')),p)
  else:trees.append(p)
 elif w.is_way():
  h=t.get('highway','').replace('_link','')
  if h not in hw:continue
  try:points=[pt(n) for n in w.nodes]
  except:continue
  if len(points)<2 or not any(map(inside,points)):continue
  if t.get('area')=='yes' or t.get('service') in ('parking_aisle','driveway') or t.get('access') in ('private','no') or t.get('motor_vehicle') in ('no','private') or t.get('motorcar')=='no':continue
  one=t.get('oneway') in ('yes','1','-1') or t.get('junction')=='roundabout' or h=='motorway'
  lanes=num(t.get('lanes','')) or (2 if h in hw[:3] else 1) * (1 if one else 2)
  speed=num(t.get('maxspeed',''))
  if h=='living_street':speed=-1
  if t.get('oneway')=='-1':points.reverse()
  tunnel=t.get('tunnel','no')!='no' and t.get('tunnel')!='building_passage'
  mark=[]
  for i,n in enumerate(w.nodes):
   if n.ref in poi:
    k,d,_=poi[n.ref];cross[k]+=1
    mark.append([i if t.get('oneway')!='-1' else len(points)-1-i,k,1 if d=='forward' else -1 if d=='backward' else 0])
  r=[pack(points),t.get('name',''),hw.index(h),int(one),min(7,lanes),speed,mark, int(tunnel),int(t.get('bridge','no')!='no'),int(t.get('junction')=='roundabout')]
  roads.append(r);stats[h]+=1
 elif w.is_area():
  b='building' in t
  sea=t.get('natural')=='water' or t.get('waterway')=='riverbank'
  park=t.get('leisure') in ('park','garden') or t.get('natural') in ('wood','grassland','scrub') or t.get('landuse') in ('forest','grass','cemetery','recreation_ground','meadow')
  if not (b or sea or park):continue
  for ring in w.outer_rings():
   if not sea and not inside(pt(ring[0] if hasattr(ring,'__getitem__') else next(iter(ring)))):continue
   outline=[pt(n) for n in ring]
   if len(outline)<4:continue
   if b:
    height=num(t.get('height','')) or num(t.get('building:levels',''))*3.35
    if t['building'] in ('garage','garages','shed','roof','hut','carport'):height=3
    if t['building']=='roof':continue
    p=Polygon(outline)
    if p.area<15:continue
    buildings.append([pack(p.simplify(.35).exterior.coords[:-1]),round(height),int(t['building'] in ('church','cathedral'))])
   else:
    poly=Polygon(outline,[[pt(n) for n in hole] for hole in w.inner_rings(ring) if len(hole)>3])
    if not poly.intersects(bbox):continue
    polys(make_valid(poly).intersection(bbox).simplify(.55),water if sea else green)
print('water',len(water),len(buildings),stats,len(trees),cross)

# Recover shorelines even where the full lake extends outside the extract.
from shapely.geometry import Point
coast=[]

lake=set()
for r in o.FileProcessor("raw/stockholm.pbf",o.osm.RELATION):
 if r.id==1433877:lake.update(m.ref for m in r.members if m.type=='w')
for w in o.FileProcessor("raw/stockholm.pbf").with_locations().with_filter(o.filter.EntityFilter(o.osm.WAY)):
 if w.id not in lake and w.tags.get('natural')!='coastline':continue
 try:p=LineString([pt(n) for n in w.nodes])
 except:continue
 if p.intersects(bbox):coast.append(p)
line=unary_union([l.intersection(bbox) for l in coast]+[bbox.boundary])
for p in polygonize(line):
 if p.area>200000:print(int(p.area),p.bounds,tuple(map(int,p.representative_point().coords[0])))
 if any(p.contains(Point(x,y)) for x,y in [(1150,940),(-4060,970),(-1830,800)]):
  print('selected')
  if p.area<40000000:polys(p.simplify(.4),water)
json.dump(dict(roads=roads,b=buildings,parks=green,water=water,trees=trees,bus=[p for k,d,p in poi.values() if k=='bus_stop']),open('public/city.json','w'),separators=(',',':'),ensure_ascii=False)
