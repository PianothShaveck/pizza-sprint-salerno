import {postcard,discover,nearestPlace} from './luoghi.js'
import {dist} from './corsa.js'
import {icon,metric} from './ui.js'

export class Album{
 constructor(places,config,onDiscovery){
  this.places=places;this.config=config;this.onDiscovery=onDiscovery;
  this.badge=document.querySelector('#albumCount');
  this.toast=document.querySelector('#post');
  this.count();this.reset()
 }
 count(){
  this.discovered=this.places.filter(p=>this.config.found[p.id]).length;
  this.badge.textContent=this.progress
 }
 get progress(){return this.discovered+'/'+this.places.length}
 reset(){
  this.next=0;this.toast.hidden=true;this.queue=[];this.until=0
 }
 step(ride){
  if(ride.odometer<this.next||this.discovered===this.places.length)return;
  this.next=ride.odometer+2;
  const place=discover(this.places,ride,this.config.found);
  if(!place)return;
  this.config.found[place.id]=true;
  this.count();
  this.queue.push(place);
  this.onDiscovery(place)
 }
 notify(ride,time,clear,compact){
  if(!clear||time>this.until)this.toast.hidden=true;
  if(!clear||!this.toast.hidden||!this.queue.length)return;
  const place=this.queue.shift();
  // In a shift the road, clock and live customer request take priority.
  // Share the manoeuvre reward slot and keep the full print in the album.
  if(compact){compact('Cartolina · '+this.progress,0);return}
  this.toast.innerHTML=postcard(place)+'<b>+1 · '+this.progress+'</b>';
  this.toast.hidden=false;this.until=time+(ride.free?2100:1500)
 }
 list(ride){
  const found=this.config.found;
  const closest=nearestPlace(this.places,ride,found);
  const items=this.places.map((p,i)=>{
   const have=found[p.id];
   return '<button class="stamp '+(have?'owned':'')+'" data-act="sight" data-id="'+i+'" aria-label="'+p.name+(have?', raccolta':', da scoprire')+'">'+
    (have?postcard(p):'<span>'+icon('picture')+'<b>'+p.name+'</b><small>'+metric(dist(ride,p))+'</small></span>')+'</button>'
  });
  const button=closest?'<button class="row nearest" data-act="sight" data-id="'+this.places.indexOf(closest)+'">'+icon('gps')+'<span>'+closest.name+'</span><b>'+metric(dist(ride,closest))+'</b>'+icon('right')+'</button>':'';
  return '<p>'+(closest?'Passa vicino ai luoghi per raccogliere le cartoline.':'Collezione completa!')+'</p>'+
   button+'<div class="stamps">'+items.join('')+'</div>'
 }
 detail(i,inRide){
  const p=this.places[i],have=this.config.found[p.id];
  return '<div class="print '+(have?'owned':'')+'">'+postcard(p)+'</div><p class="center">'+
   (have?'Raccolta':'Da scoprire')+' · <span id="sightStreet"></span></p>'+
   '<div class="end"><button class="disc" data-act="album" aria-label="Album">'+icon('left')+'</button>'+
   '<button class="primary" data-act="visit" data-id="'+i+'">'+icon('gps')+(inRide?'Segna tappa':'Vai in scooter')+'</button></div>'
 }
}
