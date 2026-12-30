import osmium as o,json
n=[];w=[];r=[]
for i in o.FileProcessor("sud.pbf").with_locations().with_filter(o.filter.EmptyTagFilter()):
 if i.is_node():
  if 14.66<i.lon<14.93 and 40.55<i.lat<40.79:n.append([i.id,dict(i.tags),i.lon,i.lat])
 elif i.is_way():
  if not len(i.nodes): continue
  a=i.nodes[0]
  if a.location.valid() and 14.64<a.lon<14.97 and 40.54<a.lat<40.8:w.append([i.id,dict(i.tags),[[p.ref,p.lon,p.lat] for p in i.nodes if p.location.valid()]])
 elif i.is_relation() and i.tags.get('name')=='Salerno' and i.tags.get('admin_level')=='8':
  print(i.id,i.tags, flush=True)
  r.append([i.id,dict(i.tags),[[s.type,s.ref,s.role] for s in i.members]])
print(len(n),len(w),len(r))
json.dump([n,w,r],open("raw.json","w"),separators=(',',':'),ensure_ascii=False)
