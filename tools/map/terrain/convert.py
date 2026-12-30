import os, json
from pathlib import Path
import numpy as np
from scipy import ndimage as ndi
import rasterio, rasterio.warp
x0,z0=-10000,-11500
step=40
w,h=601,514
z,x=np.mgrid[z0:z0+h*step:step,x0:x0+w*step:step]
lon,lat=14.76+x/84450,40.67-z/111050
east,north=[np.array(c).reshape((h,w)) for c in rasterio.warp.transform('EPSG:4326','EPSG:32632',lon.ravel(),lat.ravel())]
print('UTM bounds',east.min(),east.max(),north.min(),north.max())
out=np.zeros((h,w),np.float32)
covered=np.zeros((h,w),bool)
for tile in ['w45095_s10','w45010_s10']:
 with rasterio.open(tile+'/'+tile+'.tif') as src:
  south=(src.bounds.top-north)/10-0.5
  right=(east-src.bounds.left)/10-0.5
  mask=(right>=4.5)&(right<src.width-5.5)&(south>=4.5)&(south<src.height-5.5)
  a,b=np.floor([south[mask].min()-5,right[mask].min()-5]).astype(int)
  c,d=np.ceil([south[mask].max()+6,right[mask].max()+6]).astype(int)
  a=max(a,0);b=max(b,0);c=min(c,src.height);d=min(d,src.width)
  raw=src.read(1,window=((a,c),(b,d)))
  print(tile, raw.shape, np.percentile(raw,[0,20,25,30,40,50,60,99,100]))
  raw[raw<0]=0
  filtered=ndi.gaussian_filter(raw,sigma=1.6,mode='nearest')
  out[mask]=ndi.map_coordinates(filtered,[south[mask]-a,right[mask]-b],order=1)
  covered|=mask
assert covered.all()
def at(data,xx,zz):
 return ndi.map_coordinates(data,[[(zz-z0)/step],[(xx-x0)/step]],order=1)[0]
def check(data):
 print('range',data.min(),data.max())
 for name,lo,la in [('Arechi castle',14.7543,40.6853),('Piazza della Concordia',14.7694,40.6745),('Centro storico',14.7589,40.6804),('Stadio Arechi',14.8242,40.6455),('Station',14.7733,40.675),('Sea',14.76,40.67),('Torri',14.7813,40.6733),('Villa comunale',14.7524,40.6776),('Lungomare',14.7625,40.6775)]:
  print(name,round(at(data,(lo-14.76)*84450,(40.67-la)*111050),2))
check(out)
# Blend local filtering near the coast with a lighter pass in the hills to avoid softening distant peaks.
sm=ndi.gaussian_filter(out,0.68)
soft=ndi.gaussian_filter(out,1.08)
y=sm+(soft-sm)*np.clip((100-sm)/90,0,1)
y[out<0.03]=0
check(y)
data=[int(v//10) if v%10==0 else v/10 for v in np.rint(y*10).astype(int).ravel().tolist()]
p=Path('../relief.json')
p.write_text(json.dumps(dict(x=x0,z=z0,step=step,w=w,h=h,data=data),separators=(',',':')))
print(p.stat().st_size)
assert np.max(np.abs(np.asarray(data).reshape(h,w)-y))<0.051
