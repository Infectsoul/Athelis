'use strict';
const RS=(()=>{
const BUDGET=48e6,MAXPX=16e6,Q=4,proto=CanvasRenderingContext2D.prototype.drawImage;
let fast=false,total=0,nid=1,store=new Map(),seen=new Map();
const ids=new WeakMap();
const idOf=o=>{let i=ids.get(o);if(!i){i=nid++;ids.set(o,i)}return i};
const isVec=s=>{if(!(s instanceof HTMLImageElement))return false;const u=s.src;return u.startsWith('blob:')||/\.svg(\?|$)/.test(u)};
function keep(k,bc){
 store.set(k,bc);total+=bc.width*bc.height;
 while(total>BUDGET&&store.size>1){const f=store.keys().next().value,v=store.get(f);total-=v.width*v.height;store.delete(f)}}
function get(k){const v=store.get(k);if(v){store.delete(k);store.set(k,v)}return v}
function mkc(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function exact(ctx,img,sx,sy,sw,sh,dx,dy,dw,dh,filt){
 const m=ctx.getTransform(),a=m.a,b=m.b,c=m.c,d=m.d,px=a*dx+c*dy+m.e,py=b*dx+d*dy+m.f;
 if(!isFinite(px)||!isFinite(py))return false;
 const ix=Math.floor(px),iy=Math.floor(py),fx=Math.round((px-ix)*Q)/Q,fy=Math.round((py-iy)*Q)/Q;
 const k=idOf(img)+'|'+a.toFixed(4)+'|'+b.toFixed(4)+'|'+c.toFixed(4)+'|'+d.toFixed(4)+'|'+sx+','+sy+','+sw+','+sh+'|'+dw+','+dh+'|'+fx+','+fy+'|'+filt;
 let bc=get(k);
 if(!bc){
  if(!seen.has(k)){if(seen.size>6000)seen.clear();seen.set(k,1);return false}
  const xs=[0,a*dw,c*dh,a*dw+c*dh],ys=[0,b*dw,d*dh,b*dw+d*dh];
  const ox=Math.floor(Math.min(...xs)+fx)-2,oy=Math.floor(Math.min(...ys)+fy)-2,w=Math.ceil(Math.max(...xs)+fx)-ox+2,h=Math.ceil(Math.max(...ys)+fy)-oy+2;
  if(!(w>0&&h>0)||w*h>MAXPX)return false;
  bc=mkc(w,h);bc._ox=ox;bc._oy=oy;
  const g=bc.getContext('2d');g.setTransform(a,b,c,d,fx-ox,fy-oy);if(filt!=='none')g.filter=filt;
  proto.call(g,img,sx,sy,sw,sh,0,0,dw,dh);
  keep(k,bc);seen.delete(k)}
 const sv=ctx.getTransform(),f=ctx.filter;
 ctx.setTransform(1,0,0,1,0,0);if(f!=='none')ctx.filter='none';
 proto.call(ctx,bc,ix+bc._ox,iy+bc._oy);
 if(f!=='none')ctx.filter=f;ctx.setTransform(sv);return true}
function quick(ctx,img,sx,sy,sw,sh,dx,dy,dw,dh,filt){
 const m=ctx.getTransform(),a=m.a,b=m.b,c=m.c,d=m.d,s1=Math.hypot(a,b),s2=Math.hypot(c,d);
 const tw=Math.max(1,Math.ceil(dw*s1)),th=Math.max(1,Math.ceil(dh*s2));
 if(!isFinite(tw)||!isFinite(th)||tw*th>MAXPX)return false;
 const k='q'+idOf(img)+'|'+sx+','+sy+','+sw+','+sh+'|'+tw+','+th+'|'+filt;
 let bc=get(k);
 if(!bc){
  bc=mkc(tw,th);const g=bc.getContext('2d');if(filt!=='none')g.filter=filt;
  proto.call(g,img,sx,sy,sw,sh,0,0,tw,th);keep(k,bc)}
 if(b===0&&c===0&&a>0&&d>0){
  const px=Math.round(a*dx+m.e),py=Math.round(d*dy+m.f),f=ctx.filter;
  ctx.setTransform(1,0,0,1,0,0);if(f!=='none')ctx.filter='none';
  proto.call(ctx,bc,px,py);
  if(f!=='none')ctx.filter=f;ctx.setTransform(m);return true}
 const f=ctx.filter;if(f!=='none')ctx.filter='none';
 proto.call(ctx,bc,0,0,tw,th,dx,dy,dw,dh);
 if(f!=='none')ctx.filter=f;return true}
function wrap(ctx){
 if(ctx._rs)return;ctx._rs=1;
 ctx.drawImage=function(img,...r){
  const n=r.length;
  if(n===2||n===4||n===8){
   const nw=img.naturalWidth||img.width,nh=img.naturalHeight||img.height;
   let sx=0,sy=0,sw=nw,sh=nh,dx,dy,dw,dh;
   if(n===2){dx=r[0];dy=r[1];dw=nw;dh=nh}
   else if(n===4){dx=r[0];dy=r[1];dw=r[2];dh=r[3]}
   else{sx=r[0];sy=r[1];sw=r[2];sh=r[3];dx=r[4];dy=r[5];dw=r[6];dh=r[7]}
   if(nw>0&&nh>0&&dw>0&&dh>0&&sw>0&&sh>0&&isFinite(dx+dy)){
    const filt=this.filter,cv=img instanceof HTMLCanvasElement;
    if(fast){
     if(isVec(img)||(!cv&&filt!=='none')||(cv&&!img._nc&&sw*sh>4e4&&Math.hypot(this.getTransform().a,this.getTransform().b)*dw<sw*.6)){
      if(quick(this,img,sx,sy,sw,sh,dx,dy,dw,dh,filt))return}}
    else if(!cv&&(isVec(img)||filt!=='none')){
     if(exact(this,img,sx,sy,sw,sh,dx,dy,dw,dh,filt))return}}}
  return proto.call(this,img,...r)}}
function clear(){store.clear();seen.clear();total=0}
return{wrap,clear,setFast:v=>{v=!!v;if(v!==fast){fast=v;clear()}},get fast(){return fast}}})();
