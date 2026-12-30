import numpy as np,shapely as s, json,itertools,collections
m=json.load(open('salerno.json'))
p=np.array(m['points']);edges=np.array(m['edges']);lines=s.linestrings(p[edges[:,:2].astype(int)]);width=np.asarray([max(6.8 if r[3] and r[0].startswith('Lungomare') else 0,r[1]) for r in m['roads']])[edges[:,2].astype(int)]/2
mask=s.buffer(lines,width+.15,quad_segs=3);index=s.STRtree(mask)
skip=set([93219444,104213919,398179921,670934102,274364814,124048428,51014450,619260920,619260921,619260922])
out=[];fail=[];areas=[0,0];before=[];after=[];mod=0;free=0
for id,h,a in m['buildings']:
 q=s.Polygon(np.asarray(a).reshape(-1,2))
 if id in skip:out.append([id,h,a]);continue
 if not q.is_valid:q=q.buffer(0)
 areas[0]+=q.area
 ids=index.query(q,predicate='intersects')
 if len(ids)==0:
  out.append([id,h,a]);after.append(q);areas[1]+=q.area;continue
 mod+=1
 crop=q.difference(s.union_all(mask[ids]))
 pieces=[]
 for b in s.get_parts(crop):
  if b.geom_type!='Polygon' or b.area<12:continue
  t=s.set_precision(b.simplify(.18,preserve_topology=True),grid_size=.1)
  if t.geom_type!='Polygon' or t.area<12:continue
  pts=[v for xy in list(t.exterior.coords)[:-1] for v in xy]
  if len(pts)<6:continue
  p2=s.Polygon(np.asarray(pts).reshape(-1,2))
  if not p2.is_valid:continue
  after.append(p2);areas[1]+=p2.area;out.append([id,h,pts]);pieces.append(p2)
 if not pieces:fail.append(id)
tree=s.STRtree(after)
ij=tree.query(lines,predicate='intersects')
print('mod',mod,'removed',len(fail),'out',len(out),'area',areas,'still',len(ij[0]));print('isects',ij[0][:20])
m['buildings']=out
json.dump(m,open('checksclip.json','w'),separators=(',',':'),ensure_ascii=False)
