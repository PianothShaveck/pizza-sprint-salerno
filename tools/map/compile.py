from common import *
import networkx as nx,random
random.seed(4421)
graph=nx.DiGraph()
roads=[];building=[];land=[];trees=[];poi=[];signals=[];paths=[]
def compact(ps):return [int(round(v)) if abs(v-round(v))<.04 else round(v,1) for p in ps for v in p]
def polygon(g):
 if not g.is_valid: g=g.buffer(0)
 if g.is_empty or g.geom_type!='Polygon': return []
 return compact(list(g.simplify(.65).exterior.coords)[:-1])
for i,t,x,y in n:
 p=xy(x,y)
 if not inside.contains(Point(p)):continue
 if t.get('natural')=='tree':trees.append(p)
 if t.get('highway') in ('traffic_signals','crossing'):signals.append([*p,int(t['highway']=='traffic_signals')])
 if t.get('amenity') in ('restaurant','fast_food') and 'pizza' in t.get('cuisine',''):poi.append([*p,t.get('name')])
for i,(t,ps) in W.items():
 if len(ps)<2:continue
 if not inside.intersects(Point(ps[len(ps)//2])) and not inside.intersects(LineString(ps)):continue
 h=t.get('highway')
 if t.get('building') and len(ps)>3 and ps[0]==ps[-1]:
  P=Polygon(ps); A=P.area
  if A<16 or not inside.contains(P.centroid) or t['building'] in ('roof','construction','ruins','bridge'):continue
  kind=t.get('building')
  ht=random.randint(4,7) if A>250 else random.randint(2,5)
  if A<130 or kind in ['house','detached','hut','bungalow'] or P.centroid.y<-1400:ht=random.randint(1,3)
  if A<60 or kind in ['garage','garages','shed','service']:ht=1
  if kind in ['industrial','warehouse','retail','commercial'] or A>4600:ht=2
  try: ht=int(float(t.get('building:levels',ht)))
  except: pass
  try: ht=round(float(t.get('height','').split(' ')[0])/3.3)
  except: pass
  pts=polygon(P)
  if len(pts)>=6:building.append([i,max(1,min(19,ht)),pts])
 if len(ps)>3 and ps[0]==ps[-1]:
  k=None;l=t.get('landuse');a=t.get('natural');b=t.get('leisure')
  if l in ('forest','grass','meadow','recreation_ground','village_green','farmland','orchard') or a in ('wood','scrub','grassland') or b in ('park','garden','pitch','playground'):k=1
  if a in ('beach','sand'):k=2
  if a=='water' or t.get('waterway')=='riverbank': k=3
  if t.get('amenity')=='parking' or t.get('area:highway') or t.get('man_made')=='pier' or h=='pedestrian' and t.get('area')=='yes': k=4
  if k:
   pts=polygon(Polygon(ps))
   if len(pts)>=6:land.append([k,pts])
 if not h and t.get('railway')=='rail' and not t.get('tunnel'):h='rail'
 if not h and t.get('waterway') in ('river','stream') and not t.get('tunnel'):h='river'
 if not h and t.get('man_made') in ('breakwater','pier'):h='pier'
 if not h or h in ('construction','proposed') or t.get('area')=='yes':continue
 cls=h.replace('_link','')
 if cls in ['primary','secondary','tertiary','unclassified','residential','service','living_street','road','motorway','trunk']:
  one=t.get('oneway') in ('yes','1','-1') or t.get('junction')=='roundabout'
  if t.get('oneway')=='-1':ps=ps[::-1]
  lanes=1 if one else 2
  try: lanes=int(t['lanes'])
  except:pass
  wide=cls in ('primary','secondary','tertiary','trunk','motorway')
  width=(max(5.2 if one else 8.3,3.55*lanes+.7) if wide else (4.6 if one else 6.7)) if cls not in ('service','living_street') else 4.3
  legal=cls not in ('trunk','motorway') and t.get('motorcycle',t.get('motor_vehicle',t.get('vehicle',t.get('access')))) not in ['no','private','customers','delivery','agricultural','bus','permit'] and t.get('service','') not in ['parking_aisle','driveway','emergency_access','drive-through']
  if t.get('tunnel') and not legal: continue
  idx=len(roads)
  roads.append([t.get('name',''),round(width,1),int(one),int(wide),compact(ps)])
  if legal:
   for p,q in zip(ps,ps[1:]):
    if p==q or not inside.covers(LineString([p,q])): continue
    graph.add_edge(p,q,i=idx)
    if not one:graph.add_edge(q,p,i=idx)
 elif h in ('footway','pedestrian','cycleway','path','rail','river','pier','steps','track'):
  paths.append([{'rail':1,'river':2,'pier':3,'pedestrian':4}.get(h,0),compact(list(LineString(ps).simplify(.55).coords))])
print('all',graph.number_of_nodes(),graph.number_of_edges(),'buildings',len(building),'areas',len(land),'roads',len(roads),'trees',len(trees),'crossings',len(signals))
print('scc',sorted([len(c) for c in nx.strongly_connected_components(graph)],reverse=True)[:10])
main=max(nx.strongly_connected_components(graph),key=len)
graph=graph.subgraph(main).copy()
edge=[];points=list(graph.nodes);ids={p:i for i,p in enumerate(points)}
length=0
for p,q,t in list(graph.edges(data=True)):
 idx=t['i'];back=graph.has_edge(q,p)
 if back and ids[p]>ids[q]:continue
 length+=math.dist(p,q);edge.append([ids[p],ids[q],idx,int(back)])
print('main',len(edge),len(points),int(length),'meters')
coast=linemerge([ps for t,ps in W.values() if t.get('natural')=='coastline'])
if coast.geom_type!='LineString':coast=max(coast.geoms,key=lambda g:g.length)
print('coast',coast.coords[0],coast.coords[-1])
data=dict(points=points,edges=edge,roads=roads,paths=paths,buildings=building,land=land,trees=trees,cross=signals,pizzerie=poi,boundary=compact(list(admin.simplify(1).coords)),coast=compact(list(coast.simplify(.7).coords)))
json.dump(data,open('salerno.json','w'),separators=(',',':'),ensure_ascii=False)
