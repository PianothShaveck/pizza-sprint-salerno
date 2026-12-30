import json,math
from collections import Counter,defaultdict
from shapely import Point,LineString,Polygon,MultiLineString,box
from shapely.ops import linemerge,polygonize,unary_union
from shapely.prepared import prep
n,w,r=json.load(open('raw.json'))
def xy(lon,lat):return (round((lon-14.76)*84450,1),round((40.67-lat)*111050,1))
def coords(ps):return [xy(x,y) for _,x,y in ps]
W={i:(t,coords(ps)) for i,t,ps in w}
if __name__=='__main__':
 print(r[0][1],len(r[0][2]),[(i,role) for k,i,role in r[0][2] if i not in W])
 print(Counter(t.get("highway") for t,ps in W.values()))
admin=linemerge([W[i][1] for k,i,role in r[0][2] if k=='w' and i in W and role=='outer'])
if __name__=='__main__':
 print(admin.bounds,admin.is_ring,admin.geom_type)
 if admin.geom_type!='LineString':
  for a in admin.geoms:print(a.length,a.coords[0],a.coords[-1])
city=Polygon(admin)
inside=prep(city)
if __name__=='__main__':
 print(city.area)
 coast=linemerge([ps for t,ps in W.values() if t.get('natural')=='coastline'])
 for a in coast.geoms if coast.geom_type!='LineString' else [coast]:print('costa',a.length,a.coords[0],a.coords[-1])
 for i,(t,ps) in W.items():
  if t.get('highway') and t.get('name','') in ['Via Roma','Lungomare Trieste','Lungomare Cristoforo Colombo','Lungomare Guglielmo Marconi']:print(i,t['name'],t['highway'],t.get('oneway'),t.get('lanes'),ps[0],ps[-1], int(LineString(ps).length))
