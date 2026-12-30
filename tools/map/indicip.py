import json
from shapely import Point,Polygon,STRtree,LineString
d=json.load(open('checksclip.json'))
n,w,r=json.load(open('raw.json'))
def xy(lon,lat):return (round((lon-14.76)*84450,1),round((40.67-lat)*111050,1))
def coords(ps):return [xy(x,y) for _,x,y in ps]
boundary=Polygon(list(zip(d['boundary'][::2],d['boundary'][1::2])))
areas=[(i,t,Polygon(coords(ps))) for i,t,ps in w if t.get('amenity')=='parking' and len(ps)>3 and t.get('access','yes') not in ['private','customers','no']]
areas=[(i,t,a) for i,t,a in areas if boundary.contains(a.centroid) and a.area>65]
points=[Point(*xy(x,y)) for i,t,x,y in n if t.get('amenity')=='parking' and t.get('access','yes') not in ['private','customers','no'] and boundary.contains(Point(*xy(x,y)))]
print('park',len(areas),len(points))
tree=STRtree([p[2] for p in areas]+points)
d['parking']=[int(min(999,round(tree.geometries[tree.nearest(p)].distance(p)))) for p in (Point(*q) for q in d['points'])]
for z in [[480,-630],[813,-635],[252,-765],[-275,-976],[-678,-907],[-44,-1209]]:
 p=Point(*z);print(z,tree.geometries[tree.nearest(p)].distance(p))
json.dump(d,open('conparcheggi.json','w'),separators=(',',':'),ensure_ascii=False)
