'use strict';
const PLAY=(()=>{
const PPM=30,STEP=1/60,TICK=1/30,MATCH=120,RANGE=120,SPEED=3.45,JUMP=5,RADIUS=15,COLR=15,CONJR=100,SUMMON=1,LIMB=15,F0=[32,0],F1=[1,22],F2=[2,23],F3=[4,15],F4=[8,12],F5=[16,3];
const TOOLS=[0,24,28,32,1,2,10,3,4,6,18,19,20];
const INERT=new Set([5,8,9,18,19,20,21,25,26,27,36,37,38,41,42,43,44,47,48,49,50,51,52,53,55,56,58,64,66,70,71,72,73,74,75,76,77,78,79,81,82,83,84,85,86,87,88,91,92,93,94,96,98,99].filter(i=>i!==26&&i!==27&&i!==88));
const NAILS={
 11:{key:'b',col:'#e53935',red:1,cyc:0},
 12:{key:'m',col:'#e53935',red:1,mot:1,cyc:0},
 13:{key:'k',col:'#e53935',red:1,mot:-1,cyc:0},
 22:{key:'c',col:'#fdd835',lim:.1,cyc:1},
 14:{key:'v',col:'#1e88e5',cyc:1},
 15:{key:'n',col:'#1e88e5',mot:1,cyc:1},
 16:{key:'j',col:'#1e88e5',mot:-1,cyc:1}};
const NORDER=[11,22,14,15,16];
const RED=new Set([11,12,13,112,113]),MOT={12:-.4,15:-.4,13:.4,16:.4,112:-20,113:20};
const NKEY={};NORDER.forEach(k=>NKEY[NAILS[k].key]=k);
const SH={ms:['Mouse_Statique',6,34,20],mc:['Mouse_Course',4,12,24],md:['Mouse_Duck',4,11,24],ss:['Shaman_Statique',6,34,20],sc:['Shaman_Course',4,12,24],sd:['Shaman_Duck',4,11,24],sp:['Shaman_PreInvoc',6,34,20],si:['Shaman_Invoc',4,10,24]};
const KEYS={left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS']};
const KEYS1={left:['ArrowLeft'],right:['ArrowRight'],up:['ArrowUp'],down:['ArrowDown']};
const KEYS2={left:['KeyA'],right:['KeyD'],up:['KeyW'],down:['KeyS']};
const SHK=Object.keys(SH);
let BEST=null;
const IMG={};
const num=(v,d=0)=>{v=parseFloat(v);return isNaN(v)?d:v};
const asN=v=>v===undefined||v===null?NaN:Number(v),asN0=v=>{const n=asN(v);return isNaN(n)?0:n},asI=v=>{const n=asN(v);return isNaN(n)?0:n|0};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const big=(v,m)=>Math.min(m,Math.max(-m,v));
const DRIVE=6,FREE=new Set([0,24,54,88]),INV=new Set([32,62,80]),PCD=1000,PBOX=26,APPLE_R=50,NAIL_R=2.5,CONJ=10,CONJ_LIFE=10,CONJ_COL='#324650';
const OSTEP=.03332;
const dampEq=v=>{v=v||0;if(!v)return 0;const f=Math.min(1,Math.max(0,1-v*OSTEP));return(1-Math.pow(f,STEP/OSTEP))/STEP};
const sigOf=o=>{const t=JSON.stringify(o);let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return t.length+':'+h};
const MODES=[['normal','Normal',120],['survivor','Survivor',90],['racing','Racing',60],['bootcamp','Bootcamp',360],['defilante','Defilante',120]];
const cfg={role:'mouse',mode:'normal',custom:'2:00',tp:false,cp:false,hideInv:true,hideOff:false,frame:false,ghost:false,free:false,fz:1,fx:0,fy:0,sumT:1,mvs:false,keep:false,fly:false,rats:false,rinv:false,rauto:false,rsplit:0,opt:false};
const DEFB=new Set([6,15,16,32]),BONUS_SPEED=5,BONUS_JUMP=7,BONUS_R=15,AIE_N=85.97,AIE_C=71.66,AIE_E=1.2,AIE_IN=180,AIE_IC=580,AIE_JUMPWIN=80,DUCKIN=4,DUCKOUT=2,DUCKAIR=.12,DUCKAIN=2,DUCKAOUT=1;
let KP=null;
const sheet=(k,ch)=>{const n=SH[k][0]+(ch?'_Fromage':'');let i=IMG[n];if(!i){i=IMG[n]=new Image();i.src='assets/spritesheet/'+n+'.png'}return i};
let started=false,B=null,loading=null,P=null,raf=0,isOpen=false,tv=null,tv2=null,wm=null,pm=null;
const ptr=o=>B.getPointer(o);
const $p=id=>document.getElementById(id);
const vec=(x,y)=>{tv.Set(x,y);return tv};
const vec2=(x,y)=>{tv2.Set(x,y);return tv2};

function loadB2(){
 if(B)return Promise.resolve();
 if(loading)return loading;
 loading=new Promise((res,rej)=>{
  const s=document.createElement('script');
  s.src='js/lib/b2flash.js';
  s.onload=()=>{try{window.Box2D().then(m=>{B=m;tv=new B.b2Vec2(0,0);tv2=new B.b2Vec2(0,0);wm=new B.b2WorldManifold();res()})}catch(e){rej(e)}};
  s.onerror=()=>rej(new Error('Box2D'));
  document.body.appendChild(s)});
 loading.catch(()=>{loading=null});
 return loading}

function polyShape(pts){const sh=new B.b2PolygonShape();sh.SetPts(pts);return sh}
function boxShape(hx,hy){const s=new B.b2PolygonShape();s.SetAsBox(hx,hy);return s}
function cirShape(r,ox,oy){const s=new B.b2CircleShape();s.set_m_radius(r);if(ox||oy)s.set_m_p(vec(ox,oy));return s}
function mkBody(dynamic,x,y,ang,o){
 o=o||{};
 const d=new B.b2BodyDef();
 d.set_type(dynamic?B.b2_dynamicBody:B.b2_staticBody);
 d.set_position(new B.b2Vec2(x,y));d.set_angle(ang||0);
 if(o.fixedRot)d.set_fixedRotation(true);
 if(o.ld)d.set_linearDamping(dampEq(o.ld));
 if(o.ad)d.set_angularDamping(dampEq(o.ad));
 if(o.bullet)d.set_bullet(true);
 if(o.gs!==undefined)d.set_gravityScale(o.gs);
 const b=P.W.CreateBody(d);B.destroy(d);return b}
function mkFix(body,shape,o,info){
 const f=new B.b2FixtureDef();
 f.set_shape(shape);f.set_density(o.d||0);if(o.sensor)f.set_isSensor(true);
 f.set_friction(o.f===undefined?.3:o.f);f.set_restitution(o.r===undefined?0:o.r);
 const fl=f.get_filter();fl.set_categoryBits(o.cat);fl.set_maskBits(o.mask);
 const fx=body.CreateFixture(f);B.destroy(f);
 if(info)P.FX.set(ptr(fx),info);
 return fx}


const jkey=(a,b)=>a<b?a+':'+b:b+':'+a;
function addJ(o){
 const V=p=>new B.b2Vec2(p[0]/PPM,p[1]/PPM),loc=(b,p)=>{const v=b.GetLocalPoint(V(p));return[v.get_x(),v.get_y()]};
 const A=o.A,Bd=o.Bd,sp={t:o.t,A,Bd,la:loc(A,o.a),lb:loc(Bd,o.b||o.a)};
 if(o.t==='rev'){sp.lim=o.lim;sp.lo=o.lo;sp.hi=o.hi;sp.mot=o.mot;sp.spd=o.spd;sp.mt=o.mt}
 else if(o.t==='pri'){sp.ax=o.ax;sp.ref=o.ref===undefined?o.ref:o.ref+groundAng(Bd)-groundAng(A);sp.lim=o.lim;sp.lo=o.lo;sp.hi=o.hi;sp.mot=o.mot;sp.spd=o.spd;sp.mf=o.mf}
 else if(o.t==='dis'){sp.len=o.len;sp.hz=o.hz;sp.dr=o.dr;sp.rope=o.rope}
 else if(o.t==='pul'){sp.g1=[o.g1[0]/PPM,o.g1[1]/PPM];sp.g2=[o.g2[0]/PPM,o.g2[1]/PPM];sp.ratio=o.ratio}
 if(o.ls&&!o.cc)linkStatic(A,Bd);
 sp.cc=!!o.cc;
 const jw=P.W.AddJoint(sp);
 if(o.ls){A.Refilter();Bd.Refilter()}
 return jw}
function groundAng(b){return b!==P.W0&&P.statP.has(B.getPointer(b))?b.GetAngle():0}
function dropJ(body){}
function installFilter(){
 const f=new B.JSContactFilter();
 f.ShouldCollide=(pa,pb)=>{
  const fa=B.wrapPointer(pa,B.b2Fixture),fb=B.wrapPointer(pb,B.b2Fixture),ta=fa.GetFilterData(),tb=fb.GetFilterData(),ga=ta.get_groupIndex();
  if(ga===tb.get_groupIndex()&&ga!==0){if(ga<0)return false}
  else if((ta.get_maskBits()&tb.get_categoryBits())===0||(ta.get_categoryBits()&tb.get_maskBits())===0)return false;
  const ba=B.getPointer(fa.GetBody()),bb=B.getPointer(fb.GetBody());
  if(P.statP.has(ba)&&P.noStat.has(bb)||P.statP.has(bb)&&P.noStat.has(ba))return false;
  if(P.ob.size&&(P.ob.has(ba)||P.ob.has(bb))){const ra=P.BR.get(ba),rb=P.BR.get(bb);if(P.ob.has(ba)&&rb&&rb.k==='m'||P.ob.has(bb)&&ra&&ra.k==='m')return false}
  return true};
 P.W.SetContactFilter(f);P.cf=f}
function linkStatic(A,Bd){
 const a=B.getPointer(A),b=B.getPointer(Bd);
 if(P.statP.has(a)&&!P.statP.has(b)&&Bd!==P.W0)P.noStat.add(b);
 else if(P.statP.has(b)&&!P.statP.has(a)&&A!==P.W0)P.noStat.add(a)}
function build(role,secs){
 if(P&&P.W)B.destroy(P.W);
 const at=S.map.at,g=String(at.G||'0,10').split(',');
 const W=new B.b2World(new B.b2Vec2(num(g[0]),num(g[1],10)),[-40,-40,num(S.map.w,800)/PPM+40,num(S.map.h,400)/PPM+28]);
 const old=P;
 P={role,W,frz:new Set(),noNail:new Set(),ob:new Set(),grav:num(g[1],10),FX:new Map(),BR:new Map(),objs:[],nails:[],nm:0,fx:[],portals:{},GB:[],dyn:[],dynBy:[],water:[],segs:[],jvis:[],cheese:[],holes:[],keys:new Set(),sel:null,rot:0,nail:null,ghost:false,summon:null,names:{},
  state:'run',left:secs,total:secs,el:0,cp:null,mdown:false,fr:0,vw:[0,0,0,0],sg:null,acc:0,last:performance.now(),oc:1000,toast:null,mx:0,my:0,cursorIn:false,hasCheese:false,cn:0,bonus:[],vanish:[],plus:0,plusTotal:0,defil:'defilante' in at,aie:'aie' in at,
  tools:(at.shaman_tools||'').split(',').filter(x=>x!=='').map(Number).filter(x=>!isNaN(x)),cam:{x:0,y:0,s:1},bg:S.bgRand,conj:new Map(),cl:null,mice:[],rec:null,sig:sigOf(S.map),
  t0:performance.now()};
 if(!P.tools.length)P.tools=TOOLS.slice();
 if('conju' in at){const keep=P.tools.includes(54);P.tools=[0,24,88];if(keep)P.tools.push(54)}
 else if('P' in at){if(!P.tools.includes(26))P.tools.push(26);if(!P.tools.includes(27))P.tools.push(27)}
 if(old)P.view=old.view;
 P.W0=mkBody(false,0,0,0);
 P.statP=new Set();P.noStat=new Set();
 installFilter();P.W.SetContactAdd(portalAdd);
 pm=JSON.parse(JSON.stringify(S.map));
 buildGrounds();
 buildJoints();
 buildScene();
 vanishStep();
 buildMouse();
 P.rec={x:[],y:[],f:[]};
 if(cfg.rats&&cfg.rauto){const sp=spawnPos('mouse');spawnRat(sp[0],sp[1],false)}
 return P}

function buildGrounds(){
 const L=S.map.S||[];
 L.forEach((it,i)=>{
  const at=it.at,t=+at.T|0,X=num(at.X),Y=num(at.Y),Wd=clamp(num(at.L,10),10,10000),Hd=clamp(num(at.H,10),10,10000);
  if(at.v!==undefined&&String(at.v).trim()!==''&&!isNaN(Number(at.v)))P.vanish.push({i,v:Math.trunc(Number(at.v)),at});
  if(t===9||t===15){P.water.push({x:X,y:Y,w:Wd,h:Hd,t,at});P.GB[i]=null;return}
  const d=GPD(t),hasP=at.P!==undefined,p=String(at.P||'').split(','),an=k=>{const v=p[k];return v===undefined?NaN:(String(v).trim()===''?0:Number(v))};
  const dynm=hasP&&an(0)===1,mass=hasP?(isNaN(an(1))?0:big(an(1),1e18)):0,rot=hasP&&!isNaN(an(4))?an(4):0,fixr=hasP&&an(5)===1,ld=hasP&&!isNaN(an(6))?big(an(6),1e18):0,ad=hasP&&!isNaN(an(7))?big(an(7),1e18):0;
  let rest=d[1],f=d[0],nanR=false;
  if(hasP){f=an(2);if(isNaN(f))f=.2;if(f<0)f=0;f=big(f,1e30);const pr=p[3];nanR=pr!==undefined&&String(pr).trim()!==''&&isNaN(Number(pr));if(nanR)rest=NaN;else{rest=an(3);if(isNaN(rest))rest=d[1];if(rest<0)rest=0;rest=big(rest,1e30)}}
  let hy=null;
  if(at.friction!==undefined){const q=String(at.friction).split(','),l=Number(q[0]),r=Number(q[1]),rs=q[1]===undefined?'':String(q[1]).trim();
   if(isNaN(l)||rs!==''&&isNaN(r))hy=[1e18,0,1];
   else if(l!==0)hy=[big(l,1e18),isNaN(r)?4:big(r,1e18)]}
  if(!hy&&t===20)hy=[20,4];
  if(at.name)P.names[at.name]=i;
  const cv=parseInt(at.c,10)||0,flt=cv===1?F3:cv===2?F4:cv===3?F5:cv?F0:(t===8?F4:F3);
  const circ=t===13;
  const frozen=dynm&&(mass<0||an(1)===Infinity),body=mkBody(dynm&&!frozen,X/PPM,Y/PPM,rot*Math.PI/180,{fixedRot:fixr,ld,ad,gs:at.grav===undefined?undefined:big(num(at.grav,1),1e9)});
  const fo=sn=>({d:dynm?30:0,f,r:rest,cat:flt[0],mask:flt[1],sensor:sn}),fin=sn=>({k:'g',i,t,f,hy,sensor:sn,col:'col' in at});
  if(t===21){
   const h=clamp(Hd/2,7,15),rc=(hx,hy,ox,oy)=>polyShape([[ox-hx,oy-hy],[ox+hx,oy-hy],[ox+hx,oy+hy],[ox-hx,oy+hy]]);
   mkFix(body,rc(Wd/60,5/60,0,(Hd-5)/60),fo(false),fin(false));
   mkFix(body,rc(5/60,h/60,(Wd-5)/60,(Hd-h)/60),fo(false),fin(false));
   mkFix(body,rc(5/60,h/60,(5-Wd)/60,(Hd-h)/60),fo(false),fin(false));
   mkFix(body,rc((Wd-8)/60,h/60,0,(Hd-h-5)/60),fo(true),fin(true))}
  else mkFix(body,circ?cirShape(Wd/PPM):boxShape(Wd/2/PPM,Hd/2/PPM),fo(false),fin(false));
  P.GB[i]=body;
  if((t===12||t===13)&&noColor(at.o))P.noNail.add(ptr(body));
  if(frozen){setBodyMass(body,-1,-.1);P.frz.add(ptr(body))}
  if(!dynm)P.statP.add(B.getPointer(body));
  if(dynm&&mass>0)setBodyMass(body,mass,mass/10);
  if(dynm){
   const clone={tag:'S',at:{...at}},rec={i,body,it:clone,x0:X,y0:Y,a0:rot*Math.PI/180,fg:'N' in at||t===21};
   P.dyn.push(rec);P.dynBy[i]=rec;P.BR.set(ptr(body),{k:'dg',rec});
   pm.S[i]=clone}});
 P.dcol=[];
 (S.map.D||[]).forEach((it,i)=>{const q=MR.decoBox(it,i);if(!q)return;const w=q.x1-q.x0,h=q.y1-q.y0;if(!(w>0&&h>0))return;const body=mkBody(false,(q.x0+q.x1)/2/PPM,(q.y0+q.y1)/2/PPM,0);mkFix(body,boxShape(w/2/PPM,h/2/PPM),{d:0,f:.3,r:q.r,cat:F3[0],mask:F3[1],sensor:false},{k:'g',i:-1,t:0,f:.3,sensor:false});P.statP.add(B.getPointer(body));P.dcol.push(q)});
 pm.O=[];
 (pm.D||[]).forEach(it=>{
  if(it.tag==='DS'||it.tag==='DC'||it.tag==='DC2')it.at.X='-9999';
  else if(it.tag==='F')P.cheese.push({it,x:num(it.at.X),y:num(it.at.Y),got:0});
  else if(it.tag==='T')P.holes.push({x:num(it.at.X),y:num(it.at.Y)})})}

function noColor(o){if(o===undefined)return true;o=String(o).trim();if(o==='')return true;if(/^f{8,}$/i.test(o))return true;const n=Number('0x'+o);return isFinite(n)&&(n|0)===-1}
function gpos(i){const g=(S.map.S||[])[i];return g?[num(g.at.X),num(g.at.Y)]:null}

function lpt(b,v){const q=b.GetLocalPoint(v);return[q.get_x(),q.get_y()]}
function buildJoints(){
 const W=P.W,nS=(S.map.S||[]).length,pt=(at,k)=>{const v=at[k];if(v===undefined)return null;const q=String(v).split(',');return[asI(q[0]),asI(q[1])]};
 (pm.J||[]).forEach(j=>{
  const at=j.at,t=j.tag,gi=s=>asI(at['M'+s]),ok=s=>{const i=gi(s);return i>=0&&i<nS};
  if(!ok(1)||!ok(2))return;
  const bd=s=>P.GB[gi(s)]||P.W0,anch=s=>pt(at,'P'+s)||gpos(gi(s));
  const A=bd(1),Bd=bd(2),a=anch(1),b=anch(2),V=p=>new B.b2Vec2(p[0]/PPM,p[1]/PPM);
  const mvr=at.MV,mv=mvr?String(mvr).split(','):[],n0=asN(mv[0]),n1=asN(mv[1]),hasM=!!mvr&&!isNaN(n0)&&!isNaN(n1),l1=asN(at.LIM1),l2=asN(at.LIM2),hasL=!isNaN(l1)||!isNaN(l2),lo=isNaN(l1)?0:l1,hi=isNaN(l2)?0:l2;
  let jt=null,lA=a,lB=b,vis=false;
  if(t==='JD'){
   if(!a||!b)return;
   vis=true;
   if(A!==Bd)jt=addJ({ls:1,t:'dis',A,Bd,a,b,hz:asN0(at.HZ),dr:asN0(at.AMP)})}
  else if(t==='JR'){
   const c=pt(at,'P1')||gpos(gi(2))||gpos(gi(1));if(!c)return;
   lA=lB=c;vis=true;
   if(A!==Bd)jt=addJ({ls:1,t:'rev',A,Bd,a:c,lim:hasL,lo,hi,mot:hasM,spd:n1,mt:n0})}
  else if(t==='JP'){
   const c=a||b;if(!c)return;
   lA=lB=c;vis=true;
   if(A!==Bd){
    const q=at.AXIS===undefined?null:String(at.AXIS).split(','),ax=q?asI(q[0]):0,ay=q?asI(q[1]):0;
    jt=addJ({ls:1,t:'pri',A,Bd,a:c,ax:[ax,ay],ref:asN0(at.A),lim:hasL,lo,hi,mot:hasM,spd:n1,mf:n0})}}
  else if(t==='JPL'){
   const g1=pt(at,'P3'),g2=pt(at,'P4');
   if(!a||!b||!g1||!g2)return;
   lA=a;lB=b;j._pul=[g1,g2];vis=true;
   const rr=asN(at.R);
   if(A!==Bd)jt=addJ({ls:0,cc:1,t:'pul',A,Bd,a,b,g1,g2,ratio:isNaN(rr)?1:rr})}
  if(vis&&'c' in at&&(t==='JD'||at.c)){
   P.jvis.push({t,A,Bd,la:lA?lpt(A,V(lA)):null,lb:lB?lpt(Bd,V(lB)):null,...JT.cOf(at,t),pul:j._pul,
    ax:lA?[lA[0],lA[1]]:null,bx:lB?[lB[0],lB[1]]:null})}})}

function buildScene(){
 const at=S.map.at;
 const pend=[];
 (S.map.O||[]).forEach((it,i)=>{
  const q=String(it.at.P||'').split(/[,%]/),ang=num(q[0]),ghost=q[1]==='1';
  const id0=parseInt(it.at.C,10)||0,id=MR.canon(id0);
  if(id===26||id===27||id===88||INERT.has(id))return;
  if('defilante' in at&&DEFB.has(id0)){
   P.bonus.push({id,x:num(it.at.X),y:num(it.at.Y),got:0,idx:i,item:{tag:'O',at:{...it.at,P:'0,0'}}});
   if(id===6)P.plusTotal++;
   return}
  if(NAILS[id]||id===112||id===113){
   const mv=num(it.at.Mv);
   pend.push(()=>placeNail(id,num(it.at.X),num(it.at.Y),mv?{mv,mp:it.at.Mp===undefined?1e6:num(it.at.Mp,1e6)}:{}));
   return}
  spawnObj(id0,num(it.at.X),num(it.at.Y),ang,{ghost,item:it,mapIdx:i})});
 pend.forEach(f=>f());
 const lay=[],z0=P.dynBy[0]?'0':'';
 for(const fg of[0,1])S.layers.forEach(l=>{if(l.vis)l.items.forEach(it=>segsOf(it).forEach(s=>{
  if(s.fg===fg)lay.push({a:s.a.slice(),b:s.b.slice(),c:s.c,w:s.w,al:s.al,fg,m1:lgOn(lgOf(l,it))?lgIds(lgOf(l,it))[0]:z0,m2:lgOn(lgOf(l,it))?lgIds(lgOf(l,it))[1]:z0})}))});
 P.segs=lay;buildSegIndex(lay);P.mapW=S.map.w;P.mapH=S.map.h;P.bgAt=at;initScr()}

function spawnPos(role){
 const D=S.map.D||[],pick=tag=>{const l=D.filter(d=>d.tag===tag);if(!l.length)return null;const d=l[(Math.random()*l.length)|0];return[num(d.at.X),num(d.at.Y)+3]};
 let p=null;
 if(role==='shaman')p=pick('DC')||pick('DC2');
 if(!p)p=pick('DS');
 if(p)return p;
 const ds=dsGet(),w=S.map.w,h=S.map.h;
 if(ds.t==='m'&&ds.pts.length)return ds.pts[(Math.random()*ds.pts.length)|0].slice();
 if(ds.t==='r')return[ds.r[0]+Math.random()*ds.r[2],ds.r[1]+Math.random()*ds.r[3]];
 if(ds.t==='x')return[40+Math.random()*Math.max(1,w-80),ds.v];
 if(ds.t==='y')return[ds.v,Math.random()*h];
 const hl=D.find(d=>d.tag==='T');
 return hl?[num(hl.at.X),num(hl.at.Y)-12]:[400,200]}

function setBodyMass(body,mass,I){
 const md=new B.b2MassData();
 md.set_mass(mass);md.set_I(I);md.set_center(new B.b2Vec2(0,0));body.SetMassData(md);B.destroy(md)}
function setMass(m,mass){setBodyMass(m.body,mass,100)}
function setMC(m,on){
 m.mc=on;
 const f=m.fix.s.m_filter,c=on?F2:F1;
 f.categoryBits=c[0];f.maskBits=c[1];
 P.W.w.Refilter(m.fix.s)}
function newMouse(sp,kmap){
 const b=mkBody(true,sp[0]/PPM,sp[1]/PPM,0,{fixedRot:true});
 const m={dd:0,f10:0,body:b,face:1,ground:false,gf:.3,cj:true,jt:0,air:false,still:4,cw:0,sv:-1,sa:0,dl:false,dr:false,dh:false,jreq:false,zone:false,ducking:false,duckAct:false,rel:false,dk:false,hf:0,duckF:0,jf:0,dead:false,invoc:0,at:0,fr:['ms',0],fk:'',moving:false,hn:null,hnT:false,tp:null,bu:0,ld:0,ad:0,pb:-1,pbT:0,ag:false,pk:null,jpt:-1e9,chz:false,cnn:0,won:false,jg:true,kmap};
 const mcOn='C' in S.map.at;
 m.mc=mcOn;m.cf=false;m.ct=0;
 m.fix=mkFix(b,cirShape(COLR/PPM,0,-3/PPM),{d:2,f:.2,r:.2,cat:mcOn?F2[0]:F1[0],mask:mcOn?F2[1]:F1[1]},{k:'m'});
 setBodyMass(b,20,100);
 b.SetSleepingAllowed(false);
 P.BR.set(ptr(b),{k:'m'});
 return m}
function buildMouse(){
 const soul='A' in S.map.at,sp=spawnPos(P.role),m=newMouse(sp,soul?KEYS1:KEYS);
 P.mice=[m];P.mouse=m;P.spawn=sp;P.soul=soul;
 if(soul){
  let sp2=spawnPos('mouse');
  if(Math.hypot(sp2[0]-sp[0],sp2[1]-sp[1])<2)sp2=[sp[0]+20,sp[1]];
  const m2=newMouse(sp2,KEYS2);
  P.mice.push(m2);
  addJ({t:'dis',A:m.body,Bd:m2.body,a:sp,b:sp2,len:20/PPM,hz:.8,dr:.2})}}
const mains=()=>P.mice.filter(q=>!q.extra);
function applyKeys(){
 const a=cfg.rsplit===1?KEYS1:cfg.rsplit===2?KEYS2:KEYS,b=cfg.rsplit===1?KEYS2:cfg.rsplit===2?KEYS1:KEYS;
 P.mice.forEach(q=>{if(q.extra)q.kmap=P.soul?KEYS:b;else if(!P.soul)q.kmap=a;q.dl=false;q.dr=false;q.dh=false;q.dk=false})}
function spawnRat(x,y,ch){
 if(!P||P.state!=='run'||!cfg.rats)return;
 const m=newMouse([x,y],KEYS);
 m.extra=true;m.chz=!!ch;m.cnn=ch?1:0;
 P.mice.push(m);applyKeys()}
function cullRats(){
 P.mice=P.mice.filter(q=>{
  if(!q.extra||!q.rm)return true;
  P.BR.delete(ptr(q.body));P.W.DestroyBody(q.body);return false})}
function clearRats(){
 if(!P)return;
 P.mice.forEach(q=>{if(q.extra)q.rm=1});cullRats()}
function fly(){
 P.mice.forEach(m=>{
  if(m.extra||m.dead)return;
  const v=m.body.GetLinearVelocity();
  m.body.SetLinearVelocity(vec(v.get_x(),-JUMP));
  useM(m);aieReset(m);saveM(m);
  m.cj=false;m.sv=-1;m.air=true;m.jf=(Math.random()*SH.mc[2])|0});
 useM(P.mice[0])}
function useM(m){P.mouse=m;P.hasCheese=m.chz;P.cn=m.cnn}
function saveM(m){m.chz=P.hasCheese;m.cnn=P.cn}
function eachM(fn){
 const l=P.mice;let stop=false;
 for(let i=0;i<l.length&&!stop;i++){const m=l[i];useM(m);if(fn(m,i)===true)stop=true;saveM(m)}
 useM(l[0]);return stop}

const BOXP={90:[50,.4,.1],63:[15,.4,.2]};
function objDef(id,it,idx){
 const bx=(hx,hy,d,f,r,ox,oy,a)=>({k:'b',hx,hy,d,f,r,ox:ox||0,oy:oy||0,a:a||0}),ci=(rad,d,f,r)=>({k:'c',rad,d,f,r});
 const bp=(w,h,ox,oy,d,f,r)=>bx(w/60,h/60,d,f,r,ox/30,oy/30),o={hw:15};
 switch(id){
  case 1:o.sh=[bx(.5,.5,30,.8,.2)];break;
  case 2:o.sh=[bx(1,1,30,.8,.2)];o.hw=30;break;
  case 96:o.sh=[bx(.825,.825,30,.8,.2)];o.hw=25;break;
  case 61:o.sh=[bx(.7,.7,30,.8,.2),bx(.8,.1,0,20,.2,0,-.8),bx(.8,.1,0,20,.2,0,.8),bx(.1,.8,0,0,.2,-.8,0),bx(.1,.8,0,0,.2,.8,0)];o.hw=25;o.mass=1000;o.I=100;break;
  case 3:o.sh=[bx(1.66,.1666,50,.4,.1)];o.hw=50;break;
  case 4:o.sh=[bx(3.33,.1666,50,.4,.1)];o.hw=100;break;
  case 45:o.sh=[bx(1.666,.166,50,0,.1)];o.hw=50;break;
  case 46:o.sh=[bx(1.666,.166,50,20,.1)];o.hw=50;break;
  case 60:o.sh=[bx(.833,.166,50,.4,.1)];o.hw=25;break;
  case 67:o.sh=[bx(5,.166,50,.4,.1)];o.hw=150;break;
  case 6:case 23:o.sh=[ci(.5,10,.1,.9)];break;
  case 65:o.sh=[ci(10/30,10,.1,.9)];o.hw=10;break;
  case 54:o.sh=[bx(1,1,30,0,.2)];o.hw=30;break;
  case 39:case 40:o.sh=[bx(.5,.5,30,.8,.2)];break;
  case 10:o.sh=[bx(.5,.5,50,.2,0)];o.mass=1000;o.I=100;break;
  case 17:case 85:case 18:case 19:case 20:o.sh=[ci(id===85?.458:.5,1,.2,.2)];o.mass=1000;o.I=100;o.bullet=1;o.cannon={17:270,85:270,18:90,19:0,20:180}[id];break;
  case 28:case 29:case 30:case 31:case 59:o.sh=[ci(.5,50,10,.5)];o.mass=300;o.I=100;o.ld=.4;o.ad=.2;o.fixVy=-.8;break;
  case 32:case 62:o.sh=[ci(.5,10,.1,.2)];o.inv=1;o.drive=id===62?'f':'a';break;
  case 80:o.sh=[ci(.2,10,.1,.2)];o.hw=6;o.inv=1;o.drive='a';break;
  case 33:o.sh=[ci(.32,10,.1,.2)];o.hw=10;break;
  case 34:o.sh=[ci(.2,10,.1,.2)];o.hw=6;break;
  case 89:o.sh=[ci(.38,10,.1,.2)];o.hw=11;break;
  case 95:o.sh=[ci(.25,10,.1,.2)];o.hw=8;break;
  case 97:o.sh=[ci(.15,10,.1,.2)];o.hw=5;break;
  case 35:o.sh=[bx(12/30,4/30,50,.4,.5)];o.hw=12;o.bullet=1;break;
  case 7:o.sh=[{k:'p',pts:[[-1.66,0],[1.66,0],[1.66,.33],[-1.66,.33]],d:50,f:1,r:0},{k:'p',pts:[[-1.33,0],[-.33,-.33],[.33,-.33],[1.33,0]],d:10,f:0,r:1.5}];o.hw=50;break;
  case 57:o.sh=[bx(1,.5,30,.8,.2)];o.hw=30;o.ld=10;o.pri=1;break;
  case 68:{const t=.16666;o.sh=[bx(1,t,30,.8,.2,0,.86603,0),bx(1,t,30,.8,.2,.5,0,Math.PI/3),bx(1,t,30,.8,.2,-.5,0,2*Math.PI/3)];o.hw=30;o.mk=2;break}
  case 69:{const t=.16666;o.sh=[bx(1,t,50,.4,.1,0,0,0),bx(.5+t,t,50,.4,.1,1,.5,Math.PI/2),bx(.5,t,50,.4,.1,.5,1,0),bx(.5+t,t,50,.4,.1,-1,-.5,-Math.PI/2),bx(.5,t,50,.4,.1,-.5,-1,0)];o.hw=36;break}
  default:{
   const a=MR.info(MR.objPath(it||{at:{C:String(id)}},idx||0)),w=a.st===1?a.w:30,h=a.st===1?a.h:30,p=BOXP[id]||[10,.3,.2];
   o.sh=[bx(w/2/PPM,h/2/PPM,p[0],p[1],p[2])];o.hw=w/2}}
 return o}

function spawnObj(id,x,y,deg,o){
 o=o||{};
 const sk=id;id=MR.canon(id);
 if(INERT.has(id)&&!(id>=18&&id<=20))return null;
 if(id===26||id===27){P.portals[id]={x,y};return null}
 if(id===88)return null;
 if(id===0||id===24){
  P.fx.push({k:id===0?'arrow':'spirit',x,y,rot:deg*Math.PI/180,t:0,life:id===0?1.8:.5});
  if(id===24)popBlast(x,y);
  return null}
 const d=objDef(id,o.item,o.mapIdx);
 if(!d)return null;
 const soft=!!(o.ghost||o.phase),fl=d.inv?(soft?F3:F4):(soft?F4:F3),body=mkBody(!(parseInt((S.map.at||{}).mgoc,10)<0),x/PPM,y/PPM,deg*Math.PI/180,{ld:d.ld,ad:d.ad,bullet:d.bullet});
 d.sh.forEach(s=>{
  let shape;
  if(s.k==='b'){
   if(s.ox||s.oy||s.a){const cs=Math.cos(s.a),sn=Math.sin(s.a);shape=polyShape([[-s.hx,-s.hy],[s.hx,-s.hy],[s.hx,s.hy],[-s.hx,s.hy]].map(q=>[s.ox+q[0]*cs-q[1]*sn,s.oy+q[0]*sn+q[1]*cs]))}
   else shape=boxShape(s.hx,s.hy)}
  else if(s.k==='c')shape=cirShape(s.rad);
  else shape=polyShape(s.pts.map(p=>p));
  mkFix(body,shape,{d:s.d,f:s.f,r:s.r,cat:fl[0],mask:fl[1]},{k:'o',id,f:s.f})});
 if(d.mass){
  setBodyMass(body,d.mass,d.I||100)}
 if(d.mk){
  const md=new B.b2MassData();
  body.GetMassData(md);
  const m0=md.get_mass(),cx=md.get_center().get_x(),cy=md.get_center().get_y(),cc=cx*cx+cy*cy,ic=md.get_I()-m0*cc;
  md.set_mass(m0*d.mk);md.set_I(ic+m0*d.mk*cc);
  body.SetMassData(md);B.destroy(md)}
 {
  const mg=parseInt((S.map.at||{}).mgoc,10);
  if(mg>0){const m0=body.GetMass()||1,i0=body.GetInertia()||100;setBodyMass(body,mg,i0*mg/m0)}
  else if(mg<0)setBodyMass(body,-1,-.1)}
 const rec={id,body,def:d,item:{tag:'O',at:{C:String(sk),X:String(x),Y:String(y),P:deg+',0'}},idx:o.mapIdx!==undefined?o.mapIdx:P.oc++,ghost:false,phase:!!o.phase,dead:false,vg:d.inv?!soft:soft,drive:d.drive,a0:deg*Math.PI/180,fvx:d.fixVx,fvy:d.fixVy,zone:false,bu:0,ld:0,ad:0};
 if(o.item)rec.item.at={...o.item.at};
 if(id===54)rec.item.glace=1;
 if(id===40){rec.flip=Math.random()<.5;rec.item.flip=rec.flip;rec.fvx=rec.flip?-1:1;rec.exp=5}
 if(id===63)P.ob.add(ptr(body));
 if(id===80)body.SetAngularVelocity(-1);
 P.objs.push(rec);P.BR.set(ptr(body),{k:'o',rec});
 if(d.pri){const ra=deg*Math.PI/180;addJ({t:'pri',A:P.W0,Bd:body,a:[x,y],ax:[Math.cos(ra),Math.sin(ra)]})}
 if(d.cannon!==undefined){
  const a=(d.cannon+deg)*Math.PI/180;let vx=20*Math.cos(a),vy=20*Math.sin(a);
  if(vy<0&&!('bh' in S.map.at))vy=0;
  body.SetLinearVelocity(vec(vx,vy))}
 return rec}

function relinkNail(n,r){
 const i=n.ch.findIndex(q=>q.r===r);
 if(i<0)return true;
 const w=n.top.body.GetWorldPoint(vec(n.lx,n.ly)),pt=[w.get_x()*PPM,w.get_y()*PPM],prev=i>0?n.ch[i-1].b:(n.red?P.W0:null),nx=n.ch[i+1];
 if(nx&&prev){const jo={...nx.jo,A:nx.b,Bd:prev,a:pt};addJ(jo);nx.jo=jo}
 n.ch.splice(i,1);
 n.rs=n.rs.filter(q=>q!==r);
 const rest=n.ch.filter(q=>q.b!==P.W0&&!(q.r&&q.r.dead));
 if(!rest.length||!n.red&&rest.length<2)return false;
 if(n.top===r){
  const q=rest.find(c=>!c.r)||rest[0],lp=q.b.GetLocalPoint(vec(pt[0]/PPM,pt[1]/PPM));
  n.top=q.r||{body:q.b,dead:false};n.lx=lp.get_x();n.ly=lp.get_y();n.a0=q.b.GetAngle()}
 return true}
function removeObj(r){
 if(r.dead)return;
 r.dead=true;P.ob.delete(ptr(r.body));P.BR.delete(ptr(r.body));
 const keep=[];
 P.nails.forEach(n=>{
  if(n.ch&&n.id!==66&&(n.top===r||n.rs.includes(r))){if(relinkNail(n,r))keep.push(n);return}
  if(n.top===r||n.rs.includes(r))return;
  keep.push(n)});
 P.nails=keep;
 dropJ(r.body);P.W.DestroyBody(r.body)}

function bodyList(){
 const l=[];
 P.objs.forEach(r=>{if(!r.dead&&!r.ghost)l.push(r.body)});
 P.dyn.forEach(d=>l.push(d.body));
 P.mice.forEach(q=>l.push(q.body));
 return l}
function explode(x,y){
 const R=100/PPM,cx=x/PPM,cy=y/PPM;
 bodyList().forEach(b=>{
  const c=b.GetWorldCenter(),dx=c.get_x()-cx,dy=c.get_y()-cy,d=Math.hypot(dx,dy);
  if(d>R)return;
  const f=12*(1-d/R),n=d<.001?[0,-1]:[dx/d,dy/d];
  if(P.mice.some(q=>q.body===b)){b.SetLinearVelocity(vec(n[0]*f,n[1]*f));return}
  const k=f*b.GetMass();
  b.ApplyLinearImpulse(vec(n[0]*k,n[1]*k-(d<.001?0:k*.15)),b.GetWorldCenter(),true)})}

function nailAnchor(r,mode){
 const hw=(r.def.hw-2)/PPM,lx=mode===2?-hw:mode===3?hw:0,w=r.body.GetWorldPoint(vec(lx,0));
 return[w.get_x()*PPM,w.get_y()*PPM]}
const AMASK=new Map(),AMS=480;
function artMask(r){
 const it=r.item;
 if(!it)return null;
 const k=[it.at.C,r.idx,it.glace?1:0].join('|');
 let m=AMASK.get(k);
 if(m!==undefined)return m;
 if(!MR.get(MR.objPath(it,r.idx)))return null;
 const cv=document.createElement('canvas');cv._nc=1;cv.width=cv.height=AMS;
 const g=cv.getContext('2d',{willReadFrequently:true});
 MR.drawOne(g,'O',{...it,at:{...it.at,X:String(AMS/2),Y:String(AMS/2),P:'0,0'}},r.idx,1);
 try{const d=g.getImageData(0,0,AMS,AMS).data;let x0=AMS,y0=AMS,x1=-1,y1=-1;for(let v=0;v<AMS;v++)for(let u=0;u<AMS;u++)if(d[(v*AMS+u)*4+3]>8){if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v}if(x1<0)return null;const h=AMS/2;m=[x0-h,y0-h,x1+1-h,y1+1-h]}catch(e){m=null}
 AMASK.set(k,m);
 return m}
function nailHits(x,y,red){
 const out=[],p=vec(x/PPM,y/PPM),seen=new Set();
 const add=(b,e)=>{const k=ptr(b);if(seen.has(k))return;seen.add(k);out.push({b,...e})};
 const hit=bd=>{for(let f=bd.GetFixtureList();ptr(f)!==0;f=f.GetNext())if(!f.IsSensor()&&f.TestPoint(p))return true;
  return false};
 const art=r=>{const m=artMask(r);if(!m)return hit(r.body);
  const l=r.body.GetLocalPoint(vec(x/PPM,y/PPM)),u=l.get_x()*PPM,v=l.get_y()*PPM;
  return u>=m[0]&&v>=m[1]&&u<=m[2]&&v<=m[3]};
 P.GB.forEach((bd,i)=>{if(bd&&!P.noNail.has(ptr(bd))&&(bd.GetType()===B.b2_dynamicBody||P.frz.has(ptr(bd)))&&hit(bd))add(bd,{g:i})});
 P.objs.forEach(r=>{if(!r.dead&&art(r))add(r.body,{r})});
 return out}
function nailRec(id,pt,hits,made){
 const tb=made.find(h=>h.r)||made.find(h=>h.b!==P.W0)||made[0],top=tb.r||{body:tb.b,dead:false},lp=top.body.GetLocalPoint(pt);
 P.nails.push({id:id>100?11:id,a0:top.body.GetAngle(),hid:'mc' in (S.map.at||{})&&P.el<5,top,lx:lp.get_x(),ly:lp.get_y(),gs:hits.filter(h=>h.g!==undefined).map(h=>h.g),rs:hits.filter(h=>h.r).map(h=>h.r)})}
function placeNail(id,x,y,o){
 o=o||{};
 const red=RED.has(id),hits=nailHits(x,y,red);
 let prev,start;
 if(red){prev={b:P.W0};start=0}
 else{if(hits.length<2)return false;prev=hits[0];start=1}
 const pt=new B.b2Vec2(x/PPM,y/PPM),made=[],chain=red?[]:[{b:hits[0].b,r:hits[0].r,jo:null}];
 for(let k=start;k<hits.length;k++){
  const A=hits[k],Bd=prev,cnt=id===12||id===13||id===15||id===16;
  if(cnt){if(P.nm>10)break;P.nm++}
  const jo={t:'rev',A:A.b,Bd:Bd.b,a:[pt.get_x()*PPM,pt.get_y()*PPM]};
  if(id===22){jo.lim=true;jo.lo=-.1;jo.hi=.1}
  else if(red&&Bd.b!==P.W0){jo.lim=true;jo.lo=0;jo.hi=0}
  const sp=o.mv!==undefined?o.mv:MOT[id];
  if(sp!==undefined){jo.mot=true;jo.spd=sp;jo.mt=o.mp!==undefined?o.mp:1e6}
  addJ(jo);made.push(A);prev=A;chain.push({b:A.b,r:A.r,jo})}
 if(!made.length)return start===hits.length?false:true;
 nailRec(id,pt,hits,made);
 P.nails[P.nails.length-1].ch=chain;P.nails[P.nails.length-1].red=red;
 return true}
function balloonJoin(r,x,y){
 const pt=new B.b2Vec2(x/PPM,y/PPM);
 let h=null;
 for(const q of P.mice){if(h)break;if(q.dead)continue;for(let f=q.body.GetFixtureList();ptr(f)!==0;f=f.GetNext())if(!f.IsSensor()&&f.TestPoint(pt)){h={b:q.body};break}}
 if(!h)h=nailHits(x,y).find(q=>q.r!==r);
 if(!h)return false;
 const bw=r.body.GetWorldPoint(vec(0,20/PPM));
 addJ({t:'dis',A:h.b,Bd:r.body,a:[x,y],b:[bw.get_x()*PPM,bw.get_y()*PPM],len:50/PPM,rope:true});
 nailRec(66,pt,[h],[h]);
 const n=P.nails[P.nails.length-1];
 n.line={b:r.body,lb:[0,20/PPM]};n.rs.push(r);
 return true}

function key(n){return P.mouse.kmap[n].some(c=>P.keys.has(c))}
function apples(){
 const l=[];
 P.objs.forEach(r=>{if(!r.dead&&r.id===39){const q=r.body.GetPosition();l.push([q.get_x()*PPM,q.get_y()*PPM])}});
 return l}
function canPlace(id,x,y){
 if(FREE.has(id))return true;
 const p=P.mouse.body.GetPosition();
 if(Math.hypot(x-p.get_x()*PPM,y-p.get_y()*PPM)<=RANGE)return true;
 return apples().some(a=>Math.hypot(x-a[0],y-a[1])<APPLE_R)}
function conjCell(x,y){return[Math.floor(x/CONJ),Math.floor(y/CONJ)]}
function conjIn(cx,cy){
 const X=cx*CONJ+CONJ/2,Y=cy*CONJ+CONJ/2;
 if(X<0||X>800||Y<0||Y>400)return false;
 const p=P.mouse.body.GetPosition();
 return Math.hypot((cx*CONJ+CONJ/2)-p.get_x()*PPM,(cy*CONJ+CONJ/2)-p.get_y()*PPM)<=CONJR}
function conjAdd(cx,cy){
 const k=cx+','+cy;
 if(P.conj.has(k)||!conjIn(cx,cy))return;
 const b=mkBody(false,(cx*CONJ+CONJ/2)/PPM,(cy*CONJ+CONJ/2)/PPM,0);
 mkFix(b,boxShape(CONJ/2/PPM,CONJ/2/PPM),{d:0,f:.3,r:.2,cat:F3[0],mask:F3[1]},{k:'g',i:-1,t:0,f:.3,v:0,hy:null,sensor:false});
 P.conj.set(k,{b,cx,cy,t:0})}
function conjLine(x,y){
 const c=conjCell(x,y),l=P.cl||c;
 let x0=l[0],y0=l[1];
 const dx=Math.abs(c[0]-x0),dy=Math.abs(c[1]-y0),sx=x0<c[0]?1:-1,sy=y0<c[1]?1:-1;
 let e=dx-dy;
 for(let n=0;n<4000;n++){
  conjAdd(x0,y0);
  if(x0===c[0]&&y0===c[1])break;
  const e2=2*e;
  const mx=e2>-dy,my=e2<dx;
  if(mx&&my)conjAdd(x0+sx,y0);
  if(mx){e-=dy;x0+=sx}
  if(my){e+=dx;y0+=sy}}
 P.cl=c}
function conjStep(dt){
 for(const[k,q]of P.conj){
  q.t+=dt;
  if(q.t>=CONJ_LIFE){
   for(let f=q.b.GetFixtureList();ptr(f)!==0;f=f.GetNext())P.FX.delete(ptr(f));
   P.W.DestroyBody(q.b);P.conj.delete(k)}}}
function portalAdd(ia,ib,pos){
 let fi=P.FX.get(ia),other=ib;
 if(!fi||fi.t!==21||!fi.sensor){fi=P.FX.get(ib);other=ia}
 if(!fi||fi.t!==21||!fi.sensor)return;
 const bp=ptr(B.wrapPointer(other,B.b2Fixture).GetBody()),m=P.mice.find(q=>!q.dead&&ptr(q.body)===bp);
 if(m)portalGo(m,fi,pos.x,pos.y)}
function portalGo(m,fi,px,py){
 const now=performance.now(),src=P.GB[fi.i];
 if(m.tp||!src||now<=(m.cool&&m.cool[fi.i]||0))return;
 const sa=S.map.S[fi.i].at,ti=P.names[sa.target];
 if(ti===undefined)return;
 const tb=P.GB[ti];
 if(!tb)return;
 const ta=S.map.S[ti].at,v=m.body.GetLinearVelocity();
 let vx=v.get_x(),vy=v.get_y();
 if('addInputGroundSpeed' in sa){const sv=src.GetLinearVelocity();vx+=sv.get_x();vy+=sv.get_y()}
 let sp=Math.hypot(vx,vy);
 const ib=num(sa.inputSpeedBonus);
 if(ib!==0){sp+=ib;if(sp<4)sp=4}
 const W=num(sa.L,10)||10,Wt=num(ta.L,10)||10,lp=src.GetLocalPoint(vec(px,py));
 let t=clamp((lp.get_x()*PPM+W/2)/W,0,1);
 if('invertOutputPoint' in ta)t=1-t;
 const ex=tb.GetWorldPoint(vec((t*Wt-Wt/2)/PPM,0)),ang=tb.GetAngle()-Math.PI/2,cx=Math.cos(ang),cy=Math.sin(ang);
 const tib=num(ta.inputSpeedBonus);
 if(tib!==0)sp+=tib;
 let nx=sp*cx,ny=sp*cy;
 const ob=num(ta.outputSpeedBonus);
 if(ob!==0){nx+=ob*cx;ny+=ob*cy}
 (m.cool||(m.cool={}))[ti]=now+100;
 m.tp={x:ex.get_x(),y:ex.get_y(),vx:nx,vy:ny}}

function portalStep(){
 const a=P.portals[26],b=P.portals[27];
 if(!a||!b)return;
 const now=performance.now();
 const go=(body,rec)=>{
  if(now<(rec.ptT||0))return false;
  const p=body.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM;
  for(const pr of[[a,b],[b,a]]){
   const s=pr[0],d=pr[1];
   if(Math.abs(x-s.x)<PBOX&&Math.abs(y-s.y)<PBOX){body.SetTransform(vec(d.x/PPM,d.y/PPM),body.GetAngle());body.SetAwake(true);rec.ptT=now+PCD;return true}}
  return false};
 P.mice.forEach(q=>{if(go(q.body,q))aieReset(q)});
 P.objs.forEach(r=>{if(!r.dead)go(r.body,r)})}
function scan(){
 const m=P.mouse,mp=ptr(m.body),now=performance.now();
 let ground=false,touch=false,gf=0,bt=-9,dead=false,hn=null,re=0,colT=false;
 for(let e=m.body.GetContactList();ptr(e)!==0;e=e.get_next()){
  const c=e.get_contact();
  if(!c.IsTouching())continue;
  const fa=c.GetFixtureA(),fb=c.GetFixtureB(),mineA=ptr(fa.GetBody())===mp,fo=mineA?fb:fa,fi=P.FX.get(ptr(fo));
  if(!fi||fi.k==='m')continue;
  if(fi.sensor||fo.IsSensor()){continue}
  c.GetWorldManifold(wm);
  const n=wm.get_normal();let ny=n.get_y();
  if(mineA)ny=-ny;
  touch=true;
  if(fi.k==='g'&&fi.col)colT=true;
  const tilt=-ny,fe=fi.f===undefined?.3:fi.f;
  if(fi.k==='g'&&fi.t===19)dead=true;
  if(fi.k==='g'&&fi.hy)hn=fi.hy;
  if(tilt>.5){ground=true;const cr=c.GetRestitution();if(cr===cr)re=Math.max(re,cr);if(tilt>bt){bt=tilt;gf=fe}}}
 m.ground=ground;m.touch=touch;m.gf=gf;m.gre=re;
 if(colT){m.ct=P.el+.5;if(!m.cf){m.cf=true;setMC(m,!('C' in S.map.at))}}
 else if(m.cf&&P.el>=m.ct){m.cf=false;setMC(m,'C' in S.map.at)}
 if(hn&&!m.zone){if(!(m.hn&&m.hn.g&&!hn[2]))m.hn={l:hn[0],r:Math.abs(hn[1]),cur:hn[0],g:hn[2]||0};m.hnT=true}else m.hnT=false;
 if(dead)die()}

function setCheckpoint(){
 const ms=mains().map(q=>{const p=q.body.GetPosition();return{x:p.get_x(),y:p.get_y(),ch:q.chz,cn:q.cnn}});
 P.cp={x:ms[0].x,y:ms[0].y,ms,got:P.cheese.map(c=>(c.gm||[]).slice()),bn:P.bonus.map(q=>q.got),pl:P.plus};
 toast(T('Checkpoint salvo'))}
function initScr(){
 P.scr=null;P.camx=undefined;P.camy=undefined;
 const at=P.bgAt||{};
 if(!('defilante' in at))return;
 const v=String(at.defilante).split(',');
 P.scr={sp:Math.max(0,Math.trunc(num(v[0],0)))/36,ac:num(v[1],0)/360,mx:Math.trunc(num(v[2],0)/36),free:String(v[3]).trim()==='1',still:num(v[0],0)===0&&num(v[1],0)===0&&num(v[2],0)===0,pos:0,n:0,cur:0,au:0}}
function camUpdate(){
 const m=P.mouse;
 if(!m||(P.state==='dead'&&P.camx!==undefined))return;
 const p=m.body.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM,mw=P.mapW,mh=P.mapH,sc=P.scr;
 let cx=0;
 if(sc){
  const n=Math.floor(P.el*36);
  while(sc.n<n){sc.sp+=sc.ac;if(sc.mx&&sc.sp>sc.mx)sc.sp=sc.mx;sc.pos-=sc.sp;sc.n++}
  let pos=sc.pos;
  const lo=Math.min(800-mw,0);
  sc.au=Math.trunc(Math.max(lo,Math.min(0,pos)));
  if(sc.free&&400-x<pos)pos=400-x;
  pos=Math.trunc(Math.max(lo,Math.min(0,pos)));
  sc.cur=pos;cx=-pos}
 else if(mw>800)cx=clamp(x-400,0,mw-800);
 P.camx=cx;P.camy=mh>400?clamp(y-250,0,mh-400):0}
function toCheckpoint(){
 const c=P.cp;
 if(!c)return false;
 cancelSummon();
 P.rec=null;
 mains().forEach((m,i)=>{
  const q=c.ms[i]||c.ms[0];
  useM(m);
  m.body.SetTransform(vec(q.x,q.y),0);m.body.SetLinearVelocity(vec(0,0));m.body.SetAngularVelocity(0);m.body.SetAwake(true);
  clearZone(m);
  m.dead=false;m.won=false;m.cj=true;m.jg=true;m.air=false;m.hn=null;m.hnT=false;aieReset(m);m.zone=false;m.sv=-1;m.dl=false;m.dr=false;m.dh=false;if(m.dk){m.dk=false;m.duckAct=false;m.rel=false;m.duckF=0;m.hf=0}m.jreq=false;
  P.hasCheese=q.ch;P.cn=q.cn||0;saveM(m)});
 useM(P.mice[0]);
 P.cheese.forEach((q,i)=>{q.gm=(c.got[i]||[]).slice()});
 if(c.bn){P.bonus.forEach((q,i)=>{q.got=c.bn[i]});P.plus=c.pl}
 P.state='run';$p('pmsg').hidden=true;
 return true}
function teleport(x,y,i){
 const m=P.mice[i||0]||P.mice[0];
 useM(m);
 cancelSummon();
 P.rec=null;
 m.body.SetTransform(vec(x/PPM,y/PPM),0);m.body.SetLinearVelocity(vec(0,0));m.body.SetAngularVelocity(0);m.body.SetAwake(true);
 clearZone(m);
 aieReset(m);
 m.sv=-1;m.cj=true;m.jg=true;m.air=false;m.dl=false;m.dr=false;m.dh=false;if(m.dk){m.dk=false;m.duckAct=false;m.rel=false;m.duckF=0;m.hf=0}m.jreq=false;m.zone=false;m.hn=null;m.hnT=false;aieReset(m);saveM(m);useM(P.mice[0])}
function aieImpulse(m,av0,ov,dt){
 const w=m.body.GetLinearVelocity(),g=P.grav*dt;
 m.imp=m.body.GetMass()*Math.hypot(w.get_x()-av0[0],w.get_y()-av0[1]-g);
 let io=0;
 for(let e=m.body.GetContactList();ptr(e)!==0;e=e.get_next()){
  const c=e.get_contact();
  if(!c.IsTouching())continue;
  const fa=c.GetFixtureA(),fb=c.GetFixtureB(),fo=ptr(fa.GetBody())===ptr(m.body)?fb:fa;
  if(fo.IsSensor())continue;
  const ob=fo.GetBody(),pv=ov.get(ptr(ob));
  if(!pv)continue;
  const q=ob.GetLinearVelocity();
  c.GetWorldManifold(wm);
  const n=wm.get_normal();
  io=Math.max(io,ob.GetMass()*Math.abs((q.get_x()-pv[0])*n.get_x()+(q.get_y()-pv[1]-g)*n.get_y()))}
 m.impo=io}
function aieReset(m){
 m.ag=true;m.pk=m.body.GetPosition().get_y()*PPM}
function clearZone(m){
 m.bu=0;m.ld=0;m.ad=0;
 m.body.SetLinearDamping(0);m.body.SetAngularDamping(0)}
function cancelSummon(){
 const m=P.mice[0];
 P.summon=null;m.invoc=0;m.fk='';
 if(!cfg.mvs){m.dl=false;m.dr=false;m.dh=false;if(m.dk){m.dk=false;m.duckAct=false;m.rel=false;m.duckF=0;m.hf=0}m.jreq=false}}
function takeBonus(q){
 const m=P.mouse,v=m.body.GetLinearVelocity();
 aieReset(m);
 let vx=v.get_x(),vy=v.get_y();
 if(q.id===15){die();return true}
 P.fx.push({k:'pick',x:q.x,y:q.y,t:0,life:.4});
 if(q.id===6){P.plus++;return false}
 if(q.id===32)vx+=vx>0?BONUS_SPEED:-BONUS_SPEED;
 else if(vy>0){vy=-BONUS_JUMP;m.cj=true;m.jg=true;m.air=false;m.sv=-1}
 else{vy-=BONUS_JUMP;m.sv=vy}
 m.body.SetLinearVelocity(vec(vx,vy));
 return false}
function die(){
 if(P.mouse&&P.mouse.extra){P.mouse.rm=1;return}
 if(P.state!=='run')return;
 if(cfg.cp&&P.cp){toCheckpoint();return}
 P.mice.forEach(q=>{q.dead=true});P.state='dead'}

function honeyStep(dt){
 const m=P.mouse,h=m.hn;
 if(!h)return;
 if(!m.hnT){const d=h.r*dt;h.cur=h.cur>0?Math.max(0,h.cur-d):Math.min(0,h.cur+d)}
 m.fix.SetFriction(Math.max(0,.2+h.cur));
 for(let e=m.body.GetContactList();ptr(e)!==0;e=e.get_next())e.get_contact().ResetFriction();
 if(!m.hnT&&h.cur===0){m.hn=null;m.fix.SetFriction(.2);for(let e=m.body.GetContactList();ptr(e)!==0;e=e.get_next())e.get_contact().ResetFriction()}}

function jumpSample(m){
 const vy=m.body.GetLinearVelocity().get_y();
 if(m.ground||m.zone||m.touch)m.jg=true;
 if(m.cj){m.sv=vy;return}
 if(m.sv<=0||m.sv<=vy)m.sv=vy;
 else{m.cj=true;m.jg=true;m.air=false;m.sv=-1;m.jt=performance.now()}}

function ctrlKey(c,down){
 if(!P||P.state!=='run'||!P.mice.length)return;
 for(const m of P.mice){
  const k=m.kmap;
  if(k.left.includes(c)||k.right.includes(c)||k.up.includes(c)||k.down.includes(c)){useM(m);ctrlKey1(c,down);saveM(m)}}
 useM(P.mice[0])}
function ctrlKey1(c,down){
 const m=P.mouse,k=m.kmap,L=k.left.includes(c),R=k.right.includes(c),U=k.up.includes(c),D=k.down.includes(c);
 if(down){
  if(P.summon&&m===P.mice[0]&&!cfg.mvs)return;
  if(L||R){const fresh=(L&&!m.dl)||(R&&!m.dr);if(L&&!m.dl)m.hreq=-1;else if(R&&!m.dr)m.hreq=1;m.dl=L;m.dr=R;
   if(m.air&&!m.zone&&(m.duckAct&&!m.rel||m.f10>0||(m.dh&&!m.duckAct))){if(m.duckAct&&!m.rel)m.dk=true;else{m.duckAct=true;m.rel=false;m.hf=SH.md[2]-1;m.duckF=m.hf;m.dk=true;m.f10=0;m.dh=false}}
   else if(m.dk){if(fresh){m.dk=false;m.dh=false;m.duckAct=false;m.rel=false;m.duckF=0;m.hf=0}}
   else m.dh=false}
  else if(D){if(m.dk&&!m.dh){m.dk=false;m.dl=false;m.dr=false;m.rel=true}else{m.dl=false;m.dr=false;m.dh=true;m.dd=0;m.f10=0}}
  else if(U){m.jreq=true;m.jpt=performance.now()}}
 else{
  if(L)m.dl=false;
  if(R)m.dr=false;
  if(D){if(m.dh&&m.air&&!m.duckAct&&m.dd<DUCKAIR)m.f10=1;m.dh=false}
  if(L||R){m.dl=key('left')&&!key('right')||m.dl;m.dr=key('right')&&!key('left')||m.dr}}}

function ctrl(dt){
 const m=P.mouse,b=m.body,k=dt/TICK,now=performance.now();
 b.SetAwake(true);
 const cw=P.cn|0;
 if(cw!==m.cw){m.cw=cw;setMass(m,cw?70:20)}
 const sm=!!P.summon&&m===P.mice[0]&&!cfg.mvs;
 if(sm)m.jreq=false;
 if(m.dh)m.dd+=dt;
 const dir=sm?0:(m.dr?1:0)-(m.dl?1:0);
 const v=b.GetLinearVelocity();let vx=v.get_x(),vy=v.get_y();
 const wantDuck=!sm&&m.dh&&(m.ground||m.zone||m.dd>=DUCKAIR);
 if(wantDuck&&!m.duckAct){m.duckAct=true;m.rel=false;m.duckF=1}
 if(m.duckAct&&!m.dh&&!m.dk)m.rel=true;
 m.ducking=!!(m.duckAct&&!m.rel&&(m.dh||m.dk)&&(m.ground||m.zone));
 if(m.jreq){
  m.jreq=false;
  if(m.cj&&m.jg&&!m.zone&&now-m.jt>=45+cw*45){
   m.jg=false;vy=-JUMP;if(cw>1)vy*=1-cw/50;aieReset(m);m.cj=false;m.sv=-1;m.jt=now;m.jf=(Math.random()*SH.mc[2])|0;m.air=true}}
 const acc=(cw?(m.air?.25:.5):(m.air?.5:1))*k,mx=SPEED;
 if(m.hreq){const hs=m.hreq;m.hreq=0;if(!sm&&vx*hs<0&&Math.abs(vx)>mx){m.hc=now-(m.hct||0)<700?(m.hc||0)+1:1;m.hct=now;vx*=m.hc>1?.45:.75}}
 if(dir>0){m.face=1;if(vx<mx)vx=Math.min(vx+acc,mx);m.still=0}
 else if(dir<0){m.face=-1;if(vx>-mx)vx=Math.max(vx-acc,-mx);m.still=0}
 else if(m.still<4){m.still+=k;vx*=Math.pow(.8,k)}
 m.moving=dir!==0;
 b.SetLinearVelocity(vec(vx,vy))}

function waterFx(dt){
 const ws=P.water,all=[],k=dt/TICK;
 P.objs.forEach(r=>{if(!r.dead&&!r.ghost)all.push(r)});
 P.mice.forEach(q=>all.push(q));
 P.dyn.forEach(d=>all.push(d));
 all.forEach(r=>{
  const b=r.body,p=b.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM,isM=P.mice.includes(r);
  let w=null;
  for(const q of ws)if(x>q.x-q.w/2&&x<q.x+q.w/2&&y>q.y-q.h/2+4&&y<q.y+q.h/2+3){w=q;break}
  if(w){
   const web=w.t===15,at=w.at,aa=num(at.archAcc,.1),am=num(at.archMax,web?.3:.5),ac=num(at.archCheeseMax,web?.3:.25);
   const la=num(at.linDampAcc,web?.5:0),lm=num(at.linDampMax,web?28:0),ga=num(at.angDampAcc,web?.2:0),gm=num(at.angDampMax,web?20:0);
   const v=b.GetLinearVelocity();
   if(!r.zone){
    b.SetLinearVelocity(vec(v.get_x(),v.get_y()*am*.4))}
   r.zone=true;
   const lim=am,id=isM?-1:(r.id||0);
   let bu=r.bu||0;
   if(isM){
    if(r.duckAct)bu=0;
    else{bu+=aa*k;const c=r.chz?ac:lim;bu=clamp(bu,-c,c)}}
   else if(id===6)bu=clamp(bu+aa*k,-lim*2.2,lim*2.2);
   else if(id===28||id===29||id===30||id===31)bu=clamp(bu+aa*k,-lim*8,lim*8);
   else if(id===10||id===50||(id>=17&&id<21))bu=0;
   else bu=clamp(bu+aa*k,-lim,lim);
   r.bu=bu;
   if(la)r.ld=clamp((r.ld||0)+k*la,-lm,lm);
   if(ga)r.ad=clamp((r.ad||0)+k*ga,-gm,gm);
   const v2=b.GetLinearVelocity();
   b.SetLinearVelocity(vec(v2.get_x(),v2.get_y()-bu*k));
   if(isM){r.hn=null;r.hnT=false;r.fix.SetFriction(.2)}}
  else if(r.zone){
   r.zone=false;r.bu=0;r.ld=0;r.ad=0;
   b.SetLinearDamping(0);b.SetAngularDamping(0)}})}

function zoneDamp(){
 const all=[];
 P.objs.forEach(r=>{if(!r.dead&&!r.ghost)all.push(r)});
 P.mice.forEach(q=>all.push(q));
 P.dyn.forEach(d=>all.push(d));
 all.forEach(r=>{
  if(!r.zone)return;
  const b=r.body;
  if(r.ld){const f=clamp(1-r.ld*OSTEP,0,1),v=b.GetLinearVelocity();b.SetLinearVelocity(vec(v.get_x()*f,v.get_y()*f))}
  if(r.ad){b.SetAngularVelocity(b.GetAngularVelocity()*clamp(1-r.ad*OSTEP,0,1))}})}

function finishSummon(){
 const s=P.summon;
 cancelSummon();
 const rec=spawnObj(s.sk||s.id,s.x,s.y,s.rot,{phase:s.ghost});
 if(s.id===0){if(s.nail&&!placeNail(s.nail.id,s.x,s.y))toast(T('Nada para pregar neste ponto'))}
 else if(rec&&s.nail){
  const an=nailAnchor(rec,s.nail.m),ok=s.nail.id===66?balloonJoin(rec,s.nx,s.ny):placeNail(s.nail.id,an[0],an[1]);
  if(!ok)toast(T('Nada para pregar neste ponto'))}
 if(!cfg.keep){P.sel=null;P.nail=null;barSel()}}

function releaseBalloon(){
 const m=P.mouse,had=P.W.joints.length;
 for(const jw of P.W.joints.slice())if(jw.rope&&(jw.j.m_body1===m.body.b||jw.j.m_body2===m.body.b))P.W.RemoveJoint(jw);
 if(P.W.joints.length===had)return;
 P.nails=P.nails.filter(n=>!(n.id===66&&n.top&&n.top.body===m.body))}
function vanishStep(){
 if(!P.vanish.length)return;
 P.vanish=P.vanish.filter(q=>{
  if(P.el*1000<q.v)return true;
  const i=q.i,b=P.GB[i],zone=+q.at.T===9||+q.at.T===15,pp=String(q.at.P||'').split(','),neg=!zone&&Number(pp[0])===1&&Number(pp[1])<0;
  if(b&&neg){for(let sh=b.b.m_shapeList;sh;){const nx=sh.m_next;b.b.DestroyShape(sh);sh=nx}}
  else if(b){dropJ(b);P.W.DestroyBody(b);P.GB[i]=null}
  pm.S[i]={tag:'S',at:{T:'14',X:'-9999',Y:'-9999',L:'10',H:'10'}};
  if(zone)return false;
  P.water=P.water.filter(w=>w.at!==q.at);
  if(neg)return false;
  const d=P.dynBy[i];
  if(d){P.dyn=P.dyn.filter(r=>r!==d);P.dynBy[i]=null}
  P.nails=P.nails.filter(n=>!n.gs.includes(i));
  return false})}
function popBlast(x,y){
 const bx=x|0,by=y|0,R=200,F=10,push=(b,int)=>{
  const p=b.GetPosition();let dx=p.get_x()*PPM-bx,dy=p.get_y()*PPM-by;
  if(int){dx|=0;dy|=0}
  const d=Math.hypot(dx,dy)||.01;
  if(int?d>=R:d>R)return;
  const k=(1-d/R)*F,v=int?k|0:k;
  b.b.WakeUp();
  b.SetLinearVelocity(vec(dx/d*v,dy/d*v))};
 P.mice.forEach(m=>{if(!m.dead&&!m.won)push(m.body,true)});
 P.objs.forEach(r=>{if(!r.dead)push(r.body,false)})}
function popStep(dt){
 P.popT=(P.popT||0)+dt;
 if(P.popT<=.5)return;
 P.popT=0;
 const ms=P.mice.filter(m=>!m.dead&&!m.won).map(m=>{const p=m.body.GetPosition();return[p.get_x()*PPM,p.get_y()*PPM]});
 if(ms.length<3)return;
 P.objs.forEach(r=>{
  if(r.dead||r.ghost||r.phase||r.vg||r.id!==28&&r.id!==59)return;
  const p=r.body.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM,n=ms.filter(q=>q[0]>x-15&&q[0]<x+15&&q[1]>y-60&&q[1]<y-5).length;
  if(n>2&&n/10>Math.random()){removeObj(r);popBlast(x,y);P.fx.push({k:'spirit',x,y,rot:0,t:0,life:.5})}})}
function tick(dt){
 const m0=P.mice[0];
 P.left-=dt;P.el+=dt;
 if(P.left<=0){P.left=0;P.state='time';showMsg('time');return}
 if(P.summon&&!P.mdown)cancelSummon();
 eachM(m=>{
  honeyStep(dt);
  if(!m.dead&&(m.dl||m.dr||m.dh||m.jreq))releaseBalloon();
  ctrl(dt)});
 const ams=[],ov=new Map();
 if(P.aie){
  P.mice.forEach(mm=>{const w=mm.body.GetLinearVelocity();ams.push({m:mm,av:[w.get_x(),w.get_y()]})});
  bodyList().forEach(b=>{const q=b.GetLinearVelocity();ov.set(ptr(b),[q.get_x(),q.get_y()])})}
 waterFx(dt);
 eachM(m=>{jumpSample(m)});
 P.W.Step(dt,10,10);
 P.par=!P.par;
 if(!P.par)zoneDamp();
 ams.forEach(a=>aieImpulse(a.m,a.av,ov,dt));
 eachM(m=>{
  if(!m.tp)return;
  const tp=m.tp;
  m.body.SetTransform(vec(tp.x,tp.y+3/PPM),0);m.body.SetLinearVelocity(vec(tp.vx,tp.vy));
  aieReset(m);m.tp=null;m.cj=true;m.jg=true;m.air=false;m.sv=-1;m.f10=0;m.still=4;m.hreq=0});
 conjStep(dt);
 P.objs.forEach(r=>{
  if(r.dead)return;
  if(r.exp!==undefined){r.exp-=dt;if(r.exp<=0){const q=r.body.GetPosition(),ex=q.get_x()*PPM,ey=q.get_y()*PPM;removeObj(r);P.fx.push({k:'spirit',x:ex,y:ey,rot:0,t:0,life:.5});explode(ex,ey);return}}
  if(r.drive){const a=r.drive==='f'?r.a0:r.body.GetAngle();r.body.SetLinearVelocity(vec(DRIVE*Math.cos(a),DRIVE*Math.sin(a)));return}
  if(r.fvx===undefined&&r.fvy===undefined)return;
  const v=r.body.GetLinearVelocity();
  r.body.SetLinearVelocity(vec(r.fvx!==undefined?r.fvx:v.get_x(),r.fvy!==undefined?r.fvy:v.get_y()))});
 eachM(()=>{scan()});
 portalStep();
 const nowp=performance.now();
 camUpdate();
 const dodue='dodue' in (P.bgAt||{});
 const stop=eachM((m,mi)=>{
  const p=m.body.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM;
  if(m.extra){
   if(P.el>.5&&(x<-400||x>P.mapW+400||y<-600||y>P.mapH+LIMB))m.rm=1;
   else if(P.scr&&P.el>2){const sx=x+P.scr.au;if(sx<-20||(sx>850&&!P.scr.free))m.rm=1}
   return}
  if(P.el>.5&&(x<-400||x>P.mapW+400||y<-600||y>P.mapH+LIMB)){die();return true}
  if(P.scr&&P.el>2){const sx=x+P.scr.au;if(sx<-20||(sx>850&&!P.scr.free)){die();return true}}
  for(const c of P.cheese){
   if(!(c.gm&&c.gm[mi])&&(dodue?P.cn<3:!P.hasCheese)&&Math.hypot(c.x-x,c.y-y)<24){(c.gm=c.gm||[])[mi]=1;P.cn=dodue?Math.min(P.cn+1,3):1;P.hasCheese=true;if(!dodue)break}}
  if(P.aie&&P.state==='run'){
   const vy=m.body.GetLinearVelocity().get_y();
   if(m.pk===null)m.pk=y;
   const jw=performance.now()-m.jpt<=AIE_JUMPWIN&&m.ground,land=m.ground&&!m.ag;
   if(!jw&&Math.floor(Math.max(land?0:m.imp||0,m.impo||0))>(P.hasCheese?AIE_IC:AIE_IN)){die();return true}
   if(m.ground){
    const k=(1+(m.gre||0))/AIE_E;
    if(land&&!jw&&(y-m.pk)*k*k>(P.hasCheese?AIE_C:AIE_N)){die();return true}
    m.ag=true;m.pk=y}
   else{m.ag=false;if(vy<=0)m.pk=y}}
  for(const q of P.bonus){
   if(q.got||P.state!=='run')continue;
   if(Math.hypot(q.x-x,q.y-y)<BONUS_R){q.got=1;if(takeBonus(q))return true}}
  if(!m.won&&P.holes.some(h=>Math.hypot(h.x-x,h.y-y)<18)&&P.hasCheese&&P.state==='run'){
   m.won=true;
   if(mains().every(q=>q.won)){P.state='win';P.winT=P.el;showMsg('win')}}});
 cullRats();
 if(stop)return;
 popStep(dt);
 recSample();
 if(P.state==='win')saveBest();
 const now=performance.now();
 vanishStep();
 P.objs.forEach(r=>{
  if(r.dead)return;
  const q=r.body.GetPosition();
  const qx=q.get_x()*PPM,qy=q.get_y()*PPM;if(qy>P.mapH+500||qy<-900||qx<-120||qx>P.mapW+120)removeObj(r)});
 P.objs=P.objs.filter(r=>!r.dead);
 if(P.objs.length>160)removeObj(P.objs[0]);
 if(P.summon){P.summon.t+=dt;if(P.summon.t>=cfg.sumT)finishSummon()}
 P.fx.forEach(f=>f.t+=dt);
 P.fx=P.fx.filter(f=>f.t<f.life);
 if(P.toast){P.toast.t-=dt;if(P.toast.t<=0)P.toast=null}}

function recSample(){
 const r=P.rec;
 if(!r)return;
 const m=P.mice[0],p=m.body.GetPosition(),at=P.bgAt||{},dd='dodue' in at&&String(at.theme||'').toLowerCase()==='halloween',ch=m.chz&&!dd?1:0;
 r.x.push(Math.round(p.get_x()*PPM*100)/100);r.y.push(Math.round(p.get_y()*PPM*100)/100);
 r.f.push((m.face>0?1:0)|(Math.max(0,SHK.indexOf(m.fr[0]))<<1)|(ch<<5)|((m.fr[1]|0)<<6))}
function saveBest(){
 const r=P.rec;
 if(!r||!r.x.length)return;
 if(BEST&&BEST.sig===P.sig&&BEST.t<=P.winT)return;
 BEST={sig:P.sig,t:P.winT,x:r.x,y:r.y,f:r.f};
 syncTop()}
function drawGhost(c){
 const b=BEST;
 if(!cfg.ghost||!b||b.sig!==P.sig||P.rec&&P.rec.x===b.x)return;
 const n=b.x.length,i=Math.max(0,Math.round(P.el/STEP)-1);
 if(i>=n+60)return;
 const j=Math.min(n-1,i),fb=b.f[j],k=SHK[(fb>>1)&15];
 if(!SH[k])return;
 const sh=SH[k],img=sheet(k,!!(fb&32));
 if(!img.complete||!img.naturalWidth)return;
 const f=(fb>>6)%sh[2],col=f%sh[1],row=(f/sh[1])|0,s=.25;
 c.save();c.translate(b.x[j],b.y[j]+RADIUS-1);c.scale((fb&1?1:-1)*s,s);c.globalAlpha=.4;
 c.drawImage(img,col*400,row*300,400,300,-190,-296,400,300);c.restore()}

function animate(dt){P.mice.forEach((m,i)=>animateOne(m,i===0,dt))}
function animateOne(m,first,dt){
 const sh=first&&P.role==='shaman',pre=sh?'s':'m';
 if(m.duckAct){
  if(!m.rel)m.duckF=Math.min(m.duckF+dt*SH.md[3]*(m.air?DUCKAIN:DUCKIN),m.hf||7);
  else{m.duckF+=dt*SH.md[3]*(m.air?DUCKAOUT:DUCKOUT);if(m.duckF>=SH.md[2]-.001){m.duckAct=false;m.rel=false;m.duckF=0;m.hf=0}}}
 let k;
 if(P.summon&&first&&!(cfg.mvs&&m.moving))k='si';
 else if(m.duckAct)k=pre+'d';
 else if(m.air&&m.f10>0)k=pre+'d';
 else if(m.air)k=pre+'c';
 else if(m.moving)k=pre+'c';
 else if(sh&&P.sel)k='sp';
 else k=pre+'s';
 if(!m.air)m.f10=0;
 if(k!==m.fk){m.fk=k;m.at=0}
 m.at+=dt*SH[k][3];
 let f;
 if(k===pre+'d')f=m.duckAct?Math.min(SH[k][2]-1,Math.floor(m.duckF)):SH[k][2]-1;
 else if(k===pre+'c'&&m.air)f=m.jf%SH[k][2];
 else if(k==='si')f=Math.floor(m.at)%SH[k][2];
 else f=Math.floor(m.at)%SH[k][2];
 m.fr=[k,f]}

function followPt(p,gid){
 const d=P.dynBy[parseInt(gid,10)];
 if(!d)return p;
 const q=d.body.GetPosition(),a=d.body.GetAngle()-d.a0,rx=p[0]-d.x0,ry=p[1]-d.y0,c=Math.cos(a),s=Math.sin(a);
 return[q.get_x()*PPM+rx*c-ry*s,q.get_y()*PPM+rx*s+ry*c]}
const CELL=256;
function buildSegIndex(lay){
 const cells=new Map(),dyn=[];
 lay.forEach((q,i)=>{
  q.i=i;q.q=-1;
  if(q.m1!==''||q.m2!==''){dyn.push(q);return}
  const x0=Math.floor((Math.min(q.a[0],q.b[0])-q.w)/CELL),x1=Math.floor((Math.max(q.a[0],q.b[0])+q.w)/CELL),y0=Math.floor((Math.min(q.a[1],q.b[1])-q.w)/CELL),y1=Math.floor((Math.max(q.a[1],q.b[1])+q.w)/CELL);
  for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){
   const k=gx+','+gy;let l=cells.get(k);
   if(!l){l=[];cells.set(k,l)}
   l.push(q)}});
 const hasDyn=[0,1].map(f=>dyn.some(q=>q.fg===f)),stat=[0,1].map(f=>{
  const l=lay.filter(q=>q.fg===f&&q.m1===''&&q.m2==='');
  if(hasDyn[f]||!l.length)return null;
  let a=1e9,b=1e9,e=-1e9,h=-1e9;
  for(const q of l){const r=q.w/2+1;a=Math.min(a,q.a[0]-r,q.b[0]-r);e=Math.max(e,q.a[0]+r,q.b[0]+r);b=Math.min(b,q.a[1]-r,q.b[1]-r);h=Math.max(h,q.a[1]+r,q.b[1]+r)}
  return{n:l.length,x:a,y:b,w:e-a,h:h-b,runs:segRuns(l),layers:{}}});
 P.sg={cells,dyn,hasDyn,stat,cache:[null,null]}}
function segRuns(list){
 const runs=[];let cur=null;
 for(const q of list){
  if(!cur||q.c!==cur.c||q.w!==cur.w||q.al!==cur.al){cur={c:q.c,w:q.w,al:q.al,p:new Path2D()};runs.push(cur)}
  cur.p.moveTo(q.a[0],q.a[1]);cur.p.lineTo(q.b[0],q.b[1])}
 return runs}
function strokeRuns(c,runs){
 for(const r of runs){c.globalAlpha=r.al;c.strokeStyle='#'+r.c;c.lineWidth=r.w;c.stroke(r.p)}}
function segLayer(c,fg){
 const g=P.sg,m=c.getTransform(),L=g.stat[fg];
 if(!L||L.n<120||m.b!==0||m.c!==0||m.a<=0||m.d<=0)return false;
 const k=m.a.toFixed(3)+'|'+m.d.toFixed(3);
 let ly=L.layers[k];
 if(ly===undefined){
  const w=Math.ceil(L.w*m.a)+2,h=Math.ceil(L.h*m.d)+2;
  if(w*h>16e6)ly=L.layers[k]=null;
  else{
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const x=cv.getContext('2d');x.setTransform(m.a,0,0,m.d,-L.x*m.a,-L.y*m.d);x.lineCap='round';
   strokeRuns(x,L.runs);
   ly=L.layers[k]=cv}}
 if(!ly)return false;
 const X0=Math.round(m.a*L.x+m.e),Y0=Math.round(m.d*L.y+m.f),cw=c.canvas.width,ch=c.canvas.height,sx=Math.max(0,-X0),sy=Math.max(0,-Y0),sw=Math.min(ly.width-sx,cw-X0-sx),sh=Math.min(ly.height-sy,ch-Y0-sy);
 if(sw<=0||sh<=0)return true;
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 c.drawImage(ly,sx,sy,sw,sh,X0+sx,Y0+sy,sw,sh);c.restore();return true}
function drawSegs(c,fg){
 const g=P.sg,v=P.vw,list=[],st=P.fr*2+fg,hasDyn=g.hasDyn[fg];
 if(!hasDyn&&RS.fast&&segLayer(c,fg))return;
 const x0=Math.floor(v[0]/CELL),x1=Math.floor(v[2]/CELL),y0=Math.floor(v[1]/CELL),y1=Math.floor(v[3]/CELL),key=x0+','+y0+','+x1+','+y1;
 if(!hasDyn){
  const ca=g.cache[fg];
  if(ca&&ca.k===key){c.save();c.lineCap='round';strokeRuns(c,ca.runs);c.restore();return}}
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){
  const l=g.cells.get(gx+','+gy);
  if(!l)continue;
  for(const q of l){if(q.fg===fg&&q.q!==st){q.q=st;list.push(q)}}}
 for(const q of g.dyn)if(q.fg===fg)list.push(q);
 list.sort((a,b)=>a.i-b.i);
 if(!hasDyn){
  const runs=segRuns(list);
  g.cache[fg]={k:key,runs};
  c.save();c.lineCap='round';strokeRuns(c,runs);c.restore();return}
 c.save();c.lineCap='round';
 let pc=null,pw=0,pa=0,open=false;
 const flush=()=>{if(open){c.stroke();open=false}};
 for(const q of list){
  const a=q.m1!==''?followPt(q.a,q.m1):q.a,b=q.m2!==''?followPt(q.b,q.m2):q.b;
  if(!open||q.c!==pc||q.w!==pw||q.al!==pa){flush();c.globalAlpha=q.al;c.strokeStyle='#'+q.c;c.lineWidth=q.w;c.beginPath();open=true;pc=q.c;pw=q.w;pa=q.al}
  c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}
 flush();c.restore()}
function drawJoints(c,fg){
 const v=P.vw;
 c.save();c.lineCap='round';
 for(const j of P.jvis){
  if(j.fg!==fg)continue;
  const wp=(b,l)=>{const w=b.GetWorldPoint(vec2(l[0],l[1]));return[w.get_x()*PPM,w.get_y()*PPM]};
  const pts=[];
  if(j.t==='JPL'){pts.push(wp(j.A,j.la),j.pul[0],j.pul[1],wp(j.Bd,j.lb))}
  else{pts.push(wp(j.A,j.la));if(j.lb)pts.push(wp(j.Bd,j.lb))}
  if(pts.length<2)continue;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}
  if(x1<v[0]-j.w||x0>v[2]+j.w||y1<v[1]-j.w||y0>v[3]+j.w)continue;
  c.globalAlpha=j.al;c.strokeStyle='#'+j.col;c.lineWidth=j.w||1;c.lineJoin=j.t==='JD'?'miter':'round';c.beginPath();
  if(j.t!=='JD'&&x1-x0<1&&y1-y0<1)continue;
  for(let i=0;i<pts.length;i++)i?c.lineTo(pts[i][0],pts[i][1]):c.moveTo(pts[i][0],pts[i][1]);
  c.stroke()}
 c.restore()}

function sprite(c,path,x,y,rot,sc,al){
 const g=MR.get(path);
 if(!g)return;
 c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.globalAlpha=al;
 c.drawImage(g.img,-g.a.e,-g.a.f,g.a.w,g.a.h);c.restore()}
function objPathOf(id,idx){return MR.objPath({at:{C:String(id)},glace:id===54},idx)}

function syncDyn(){
 P.dyn.forEach(d=>{
  const b=d.body,p=b.GetPosition(),q=(d.it.at.P||'0,0,0.3,0.2,0,0,0,0').split(',');
  while(q.length<8)q.push('0');
  q[4]=String(b.GetAngle()*180/Math.PI);
  if(d.fix){q[4]=String(d.a0*180/Math.PI);d.it.at.P=q.join(',');d.it.at.X=String(d.x0);d.it.at.Y=String(d.y0);return}
  d.it.at.P=q.join(',');d.it.at.X=String(p.get_x()*PPM);d.it.at.Y=String(p.get_y()*PPM)})}

function drawWorld(c,view){
 P.vw=view;
 syncDyn();
 MR.setFast(false);
 RS.setFast(cfg.opt);
 MR.render(c,pm,{show:true,alpha:1,hideInvis:cfg.hideInv,rbg:P.bg,z:P.cam.s,vis:{bg:1,D:1,S:1,O:0,I:1,J:1},view,
  joints:fg=>{
   if(fg===0){if(!cfg.hideInv)P.dcol.forEach(q=>{c.save();c.fillStyle='rgba(255,255,255,.1)';c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;c.fillRect(q.x0,q.y0,q.x1-q.x0,q.y1-q.y0);c.strokeRect(q.x0,q.y0,q.x1-q.x0,q.y1-q.y0);c.restore()});drawSegs(c,0);drawJoints(c,0);return}
   P.bonus.forEach(q=>{
    if(q.got||q.x<view[0]-40||q.x>view[2]+40||q.y<view[1]-40||q.y>view[3]+40)return;
    MR.drawOne(c,'O',q.item,q.idx,1)});
   P.objs.forEach(r=>{
    if(r.dead)return;
    const b=r.body,p=b.GetPosition();
    r.item.at.X=String(p.get_x()*PPM);r.item.at.Y=String(p.get_y()*PPM);
    r.item.at.P=(b.GetAngle()*180/Math.PI)+','+(r.ghost||r.vg?1:0);
    MR.drawOne(c,'O',r.item,r.idx,1)});
   P.nails.forEach(n=>{
    if(n.top.dead||n.hid)return;
    const w=n.top.body.GetWorldPoint(vec(n.lx,n.ly)),x=w.get_x()*PPM,y=w.get_y()*PPM;
    if(x<view[0]-40||x>view[2]+40||y<view[1]-40||y>view[3]+40)return;
    if(n.line){const a=n.line.b.GetWorldPoint(vec(n.line.lb[0],n.line.lb[1]));c.save();c.strokeStyle='#2b2b2b';c.lineWidth=1.5;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(a.get_x()*PPM,a.get_y()*PPM);c.stroke();c.restore()}
    sprite(c,'assets/object/$Objet_'+n.id+'.svg',x,y,n.id===66?0:n.top.body.GetAngle()-n.a0,1,1)});
   P.fx.forEach(f=>{
    const k=f.t/f.life;
    if(f.k==='arrow')sprite(c,'assets/object/$Objet_0.svg',f.x,f.y+Math.sin(f.t*8)*6,f.rot,1,1-k);
    else if(f.k==='pick'){c.save();c.globalAlpha=1-k;c.strokeStyle='#ffe27a';c.lineWidth=2;c.beginPath();c.arc(f.x,f.y,6+k*16,0,7);c.stroke();c.restore()}
    else sprite(c,'assets/object/$Objet_24.svg',f.x,f.y,0,1+k*4,1-k)});
   if(P.conj.size){c.save();c.fillStyle=CONJ_COL;c.beginPath();P.conj.forEach(q=>{const x=q.cx*CONJ,y=q.cy*CONJ;if(x<view[0]-CONJ||x>view[2]||y<view[1]-CONJ||y>view[3])return;c.rect(x-.5,y-.5,CONJ+1,CONJ+1)});c.fill();c.restore()}
   for(const pid of[26,27]){const q=P.portals[pid];if(q)sprite(c,'assets/object/$Objet_'+pid+'.svg',q.x,q.y,0,1,1)}
   drawGhost(c);drawMouse(c);
   drawSegs(c,1);drawJoints(c,1)}})}

const CHU={};
function cheeseImg(n){
 const th=String((P.bgAt||{}).theme||'').toLowerCase()==='halloween',id=(th?61:58)+n,k=id;
 let i=CHU[k];
 if(!i){i=CHU[k]=new Image();let t=0;i.onerror=()=>{if(!t){t=1;i.src='https://www.transformice.com/images/x_transformice/x_aventure/x_recoltables/x_'+id+'.png'}};i.src='http://transformice.com/images/x_transformice/x_aventure/x_recoltables/x_'+id+'.png'}
 return i}
function drawMouse(c){
 if(mains().length>1){
  const a=P.mice[0].body.GetPosition(),b=P.mice[1].body.GetPosition(),ax=a.get_x()*PPM,ay=a.get_y()*PPM,bx=b.get_x()*PPM,by=b.get_y()*PPM,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),sg=Math.min(18,Math.max(0,22-L)*.5+L*.05);
  c.save();c.strokeStyle='#e8458b';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2,(ay+by)/2+sg,bx,by);c.stroke();c.restore()}
 P.mice.forEach(m=>{useM(m);if(m.extra){c.save();c.filter='brightness(1.25) saturate(.5)';c.globalAlpha=.8;drawMouseOne(c);c.restore()}else drawMouseOne(c)});
 useM(P.mice[0])}
function drawMouseOne(c){
 const m=P.mouse,p=m.body.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM,k=m.fr[0],f=m.fr[1],sh=SH[k],dd='dodue' in (P.bgAt||{}),img=sheet(k,P.hasCheese&&!(dd&&String((P.bgAt||{}).theme||'').toLowerCase()==='halloween'));
 if(!img.complete||!img.naturalWidth)return;
 const col=f%sh[1],row=(f/sh[1])|0,s=.25;
 if(dd&&P.cn>0){const ci=cheeseImg(P.cn);if(ci.complete&&ci.naturalWidth){c.save();if(m.dead)c.globalAlpha=.45;const cs=Math.min(1,44/Math.max(ci.naturalWidth,ci.naturalHeight));c.translate(x-m.face*11,y-4);c.scale(m.face*cs,cs);c.drawImage(ci,-ci.naturalWidth/2,-ci.naturalHeight/2);c.restore()}}
 c.save();c.translate(x,y+RADIUS-1);c.scale(m.face*s,s);
 if(m.dead)c.globalAlpha=.45;
 c.drawImage(img,col*400,row*300,400,300,-190,-296,400,300);c.restore();
 if(m.hn&&m.hn.cur>0){
  const a=clamp(m.hn.cur/Math.abs(m.hn.l||1),.25,1),hx=x,hy=y-RADIUS-30;
  c.save();c.globalAlpha=a;c.translate(hx,hy);
  c.fillStyle='#f5a300';c.strokeStyle='#8a5200';c.lineWidth=1.5;
  c.beginPath();c.moveTo(0,-9);c.bezierCurveTo(8,0,8,8,0,8);c.bezierCurveTo(-8,8,-8,0,0,-9);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffe08a';c.beginPath();c.ellipse(-2.5,1,1.8,3,0,0,7);c.fill();
  c.restore()}
 else if(m.hn&&m.hn.cur<0){
  const a=clamp(Math.abs(m.hn.cur)/Math.abs(m.hn.l||1),.25,1),hx=x,hy=y-RADIUS-30;
  c.save();c.globalAlpha=a;c.translate(hx,hy);
  c.fillStyle='#bfeaff';c.strokeStyle='#3a8fc4';c.lineWidth=1.5;
  c.beginPath();for(let k=0;k<6;k++){const g=k*Math.PI/3-Math.PI/2;c.lineTo(Math.cos(g)*9,Math.sin(g)*9)}c.closePath();c.fill();c.stroke();
  c.beginPath();for(let k=0;k<3;k++){const g=k*Math.PI/3-Math.PI/2;c.moveTo(Math.cos(g)*9,Math.sin(g)*9);c.lineTo(-Math.cos(g)*9,-Math.sin(g)*9)}c.stroke();
  c.fillStyle='#ffffffcc';c.beginPath();c.ellipse(-3,-3,1.6,3,.6,0,7);c.fill();
  c.restore()}}

function drawSummon(c){
 if(!P.summon)return;
 const m=P.mouse,p=m.body.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM+RADIUS+7,w=40,h=5,k=clamp(P.summon.t/Math.max(cfg.sumT,.001),0,1);
 c.save();c.fillStyle='#000a';c.fillRect(x-w/2-1,y-1,w+2,h+2);c.fillStyle='#ffb300';c.fillRect(x-w/2,y,w*k,h);c.restore()}

function previewNail(id){
 const n=P.nail;
 if(!n||P.sel.id===24||P.sel.id===26||P.sel.id===27||P.sel.id===88)return null;
 if(P.sel.id===0)return{id:n.id,lx:0};
 if(P.sel.id===28)return n.id===66?{id:66,lx:0}:null;
 const hw=objDef(id).hw-2;
 return{id:n.id,lx:n.m===2?-hw:n.m===3?hw:0}}

const GP={cv:null,k:'',t:0};
function ghostPrev(c,id,x,y,rot,al){
 const S0=480,now=performance.now(),k=id+'|'+rot;
 if(!GP.cv){GP.cv=document.createElement('canvas');GP.cv._nc=1;GP.cv.width=GP.cv.height=S0}
 if(GP.k!==k||now-GP.t>300){
  const g=GP.cv.getContext('2d');
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S0,S0);
  MR.drawOne(g,'O',{tag:'O',glace:id===54,at:{C:String(id),X:String(S0/2),Y:String(S0/2),P:rot+',1'}},P.oc,1);
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(70,140,255,.32)';g.fillRect(0,0,S0,S0);g.globalCompositeOperation='source-over';
  GP.k=k;GP.t=now}
 c.save();c.globalAlpha=al;c.drawImage(GP.cv,x-S0/2,y-S0/2);c.restore()}

function drawCheckpoint(c){
 const q=P.cp;
 if(!cfg.cp||!q)return;
 const x=q.x*PPM,y=q.y*PPM;
 c.save();
 c.strokeStyle='#3ddc84';c.fillStyle='#3ddc8855';c.lineWidth=2;
 c.beginPath();c.arc(x,y,6,0,7);c.fill();c.stroke();
 c.beginPath();c.moveTo(x,y-6);c.lineTo(x,y-20);c.stroke();
 c.fillStyle='#3ddc84';c.beginPath();c.moveTo(x,y-20);c.lineTo(x+10,y-16);c.lineTo(x,y-12);c.closePath();c.fill();
 c.restore()}
function drawNight(c,x,y){
 const at=P.bgAt||{};
 if(!('N' in at))return;
 const v=String(at.N).split(','),d=num(v[0],0)||200,ty=parseInt(v[1],10)||0;
 if(ty===1&&P.role!=='shaman'||ty===2&&P.role==='shaman')return;
 c.save();
 c.fillStyle='rgba(0,0,0,.93)';
 c.beginPath();c.rect(-3000,-3000,P.mapW+6000,P.mapH+6000);c.arc(x,y,d/2,0,Math.PI*2,true);c.fill('evenodd');
 c.restore()}
function overlayUI(c){
 const m=P.mouse,p=m.body.GetPosition(),x=p.get_x()*PPM,y=p.get_y()*PPM;
 drawCheckpoint(c);
 drawNight(c,x,y);
 drawSummon(c);
 if(P.role!=='shaman'||!P.sel||P.state!=='run')return;
 const sm=P.summon,px=sm?sm.cx:P.mx,py=sm?sm.cy:P.my,pr=sm?sm.rot:P.rot,pg=sm?sm.ghost:P.ghost;
 c.save();
 c.strokeStyle='#ffffffaa';c.lineWidth=1.5;c.setLineDash([6,5]);
 if(P.sel.id===88){c.beginPath();c.arc(x,y,CONJR,0,7);c.stroke()}
 else if(!FREE.has(P.sel.id)){
  c.beginPath();c.arc(x,y,RANGE,0,7);c.stroke();
  apples().forEach(a=>{c.beginPath();c.arc(a[0],a[1],APPLE_R,0,7);c.stroke()})}
 c.setLineDash([]);
 if(P.cursorIn||sm){
  const id=P.sel.id,sk=P.sel.sk||id,inR=canPlace(id,px,py),a=pr*Math.PI/180,bal=id===28&&P.nail&&P.nail.id===66,oy=bal?-50:0;
  if(id===88){const q=conjCell(px,py);c.fillStyle=CONJ_COL+(conjIn(q[0],q[1])?'99':'44');c.strokeStyle='#ffffffcc';c.lineWidth=1;c.fillRect(q[0]*CONJ,q[1]*CONJ,CONJ,CONJ);c.strokeRect(q[0]*CONJ+.5,q[1]*CONJ+.5,CONJ-1,CONJ-1)}
  else if(id===0||id===24)sprite(c,'assets/object/$Objet_'+id+'.svg',px,py,a,1,.6);
  else if(pg!==INV.has(id))ghostPrev(c,sk,px,py+oy,pr,inR?.9:.4);
  else sprite(c,objPathOf(sk,P.oc),px,py+oy,a,1,inR?.6:.25);
  const pn=previewNail(id);
  if(pn)sprite(c,'assets/object/$Objet_'+pn.id+'.svg',bal?px-50*Math.sin(a):px+pn.lx*Math.cos(a),bal?py-50+50*Math.cos(a):py+pn.lx*Math.sin(a),bal?a:0,1,inR?1:.4)}
 c.restore()}

function killPat(){
 if(KP)return KP;
 const k=document.createElement('canvas');k.width=k.height=16;
 const g=k.getContext('2d');
 g.fillStyle='rgba(200,20,20,.3)';g.fillRect(0,0,16,16);
 g.strokeStyle='rgba(255,70,70,.5)';g.lineWidth=4;
 g.beginPath();g.moveTo(-4,12);g.lineTo(12,-4);g.moveTo(4,20);g.lineTo(20,4);g.moveTo(0,16);g.lineTo(16,0);g.stroke();
 KP=k.getContext('2d').createPattern(k,'repeat');
 return KP}
function drawKill(c,cy,s){
 const sc=P.scr,L=-sc.au-20,R=-sc.au+850,big=4000/Math.min(1,s),lw=3/s;
 c.save();
 c.globalAlpha=P.el>2?1:.4;
 c.fillStyle=killPat();
 c.fillRect(L-big,cy-big,big,big*2);
 if(!sc.free)c.fillRect(R,cy-big,big,big*2);
 c.fillStyle='rgba(255,45,45,.95)';
 c.fillRect(L-lw/2,cy-big,lw,big*2);
 if(!sc.free)c.fillRect(R-lw/2,cy-big,lw,big*2);
 c.restore()}
function draw(){
 const cv=$p('pcv'),c=cv.getContext('2d'),d=cfg.opt?Math.min(1,devicePixelRatio||1):devicePixelRatio||1,cw=cv.clientWidth,ch=cv.clientHeight;
 if(cv.width!==Math.round(cw*d)||cv.height!==Math.round(ch*d)){cv.width=Math.round(cw*d);cv.height=Math.round(ch*d)}
 P.fr++;
 c.setTransform(d,0,0,d,0,0);
 c.fillStyle='#6a7495';c.fillRect(0,0,cw,ch);
 const mw=P.mapW,mh=P.mapH,top=46,bot=P.role==='shaman'?64:0,aw=cw,ah=Math.max(50,ch-top-bot);
 const s=Math.min(1,aw/800,ah/400),vw=800,vh=400;
 if(P.camx===undefined)camUpdate();
 const cx0=P.camx||0,cy0=P.camy||0,ox=Math.round((aw-vw*s)/2),oy=top+Math.round((ah-vh*s)/2);
 const free=cfg.free,se=free?s*cfg.fz:s;
 let camx=cx0,camy=cy0;
 if(free){camx=cx0+vw/2+cfg.fx-vw*s/2/se;camy=cy0+vh/2+cfg.fy-vh*s/2/se}
 P.cam={x:camx,y:camy,s:se,ox,oy};
 const hide=cfg.hideOff&&!free;
 $p('play').classList.toggle('psh',P.role==='shaman');
 cv.style.cursor=free&&P.fsp?(P.fpan?'grabbing':'grab'):'';
 c.save();c.beginPath();c.rect(0,top,aw,ah);c.clip();
 c.translate(ox,oy);
 if(hide){c.beginPath();c.rect(0,0,vw*s,vh*s);c.clip()}
 c.scale(se,se);c.translate(-camx,-camy);
 c.fillStyle='#6a7495';c.fillRect(0,0,mw,mh);
 const view=hide?[cx0-8,cy0-8,cx0+vw+8,cy0+vh+8]:[camx-ox/se-8,camy-(oy-top)/se-8,camx+(aw-ox)/se+8,camy+(ah-(oy-top))/se+8];
 drawWorld(c,view);
 overlayUI(c);
 if(cfg.frame){c.save();const lw=1.5/se,cl=Math.min(12/se,mw/4,mh/4),gp=4/se,dl=8/se;c.lineWidth=lw;c.lineCap='butt';c.lineJoin='miter';c.miterLimit=4;c.setLineDash([]);
  const side=(x0,y0,x1,y1)=>{const len=Math.hypot(x1-x0,y1-y0),av=len-2*(cl+gp);if(av<=0)return;const n=Math.max(1,Math.round((av+gp)/(dl+gp))),d=(av-(n-1)*gp)/n,ux=(x1-x0)/len,uy=(y1-y0)/len;c.beginPath();for(let i=0;i<n;i++){const a=cl+gp+i*(d+gp),b=a+d;c.moveTo(x0+ux*a,y0+uy*a);c.lineTo(x0+ux*b,y0+uy*b)}c.stroke()};
  c.strokeStyle='rgba(255,255,255,.3)';side(0,0,mw,0);side(mw,0,mw,mh);side(mw,mh,0,mh);side(0,mh,0,0);
  c.strokeStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(0,cl);c.lineTo(0,0);c.lineTo(cl,0);c.moveTo(mw-cl,0);c.lineTo(mw,0);c.lineTo(mw,cl);c.moveTo(mw,mh-cl);c.lineTo(mw,mh);c.lineTo(mw-cl,mh);c.moveTo(cl,mh);c.lineTo(0,mh);c.lineTo(0,mh-cl);c.stroke();c.restore()}
 c.restore();
 if(P.scr&&!P.scr.still){c.save();c.beginPath();c.rect(0,top,aw,ah);c.clip();c.translate(ox,oy);c.scale(se,se);c.translate(-camx,-camy);drawKill(c,camy,se);c.restore()}
 if(P.toast){
  c.save();c.font='600 14px system-ui,sans-serif';c.textAlign='center';
  const t=T(P.toast.txt),w=c.measureText(t).width+24;
  c.fillStyle='#000a';c.fillRect(cw/2-w/2,top+10,w,28);c.fillStyle='#fff';c.fillText(t,cw/2,top+29);c.restore()}}

function toast(t){P.toast={txt:t,t:2}}

function fmt(s){
 if(s===Infinity)return '\u221E';
 s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function hud(){
 if(cfg.rats&&P){
  let a=0,h=0;
  P.mice.forEach(q=>{if(q.extra)q.chz?h++:a++});
  const n=$p('prcn'),c=$p('prch');
  if(n.textContent!==String(a))n.textContent=a;
  if(c.textContent!==String(h))c.textContent=h}
 const t=$p('ptime'),v=fmt(P.left);
 if(t.textContent!==v)t.textContent=v;
 t.classList.toggle('low',P.left<=10);
 const q=$p('pplus');
 const sp=P.defil&&P.plusTotal>0;
 if(q.hidden===sp)q.hidden=!sp;
 if(!sp)return;
 const tx=P.plus+'/'+P.plusTotal,e=$p('pplust'),im=$p('pplusi'),u=MR.defUrl({at:{C:'6'}});
 if(e.textContent!==tx)e.textContent=tx;
 if(u&&im.getAttribute('src')!==u)im.src=u;
 q.classList.toggle('done',P.plusTotal>0&&P.plus>=P.plusTotal)}

function fmtT(v){
 const t=Math.round(v*100),m=Math.floor(t/6000),r=t%6000,sc=Math.floor(r/100),cs=r%100;
 return m+':'+String(sc).padStart(2,'0')+'.'+String(cs).padStart(2,'0')}
function showMsg(kind){
 const m=$p('pmsg');
 if(kind==='dead'){m.hidden=true;return}
 const win=kind==='win';
 let st='';
 if(win){
  const prev=BEST&&BEST.sig===P.sig?BEST.t:Infinity,w=P.winT||0,rec=w<prev;
  st='<div class="pstats"><div class="pstat"><small data-ic="timer">Tempo</small><b>'+fmtT(w)+'</b></div><div class="pstat'+(rec?' rec':'')+'"><small data-ic="star">'+(rec?'Novo recorde!':'Melhor tempo')+'</small><b>'+fmtT(Math.min(prev,w))+'</b></div></div>'}
 m.innerHTML='<div class="pbox pwin'+(win?'':' tm')+'"><div class="pwb"><i data-ic="'+(win?'trophy':'hourglass')+'" data-s="32"></i></div><h3>'+(win?'Vitória!':'Tempo esgotado')+'</h3>'+st+'<div class="prow"><button class="pri" id="pm-r" data-ic="rotate-ccw">Reiniciar</button><button id="pm-s" data-ic="settings">Configuração</button><button id="pm-x" data-ic="log-out">Sair</button></div></div>';
 m.hidden=false;
 if(typeof icons==='function')icons(m);
 $p('pm-r').onclick=()=>start(P.role);
 $p('pm-s').onclick=showSel;
 $p('pm-x').onclick=close}

function toolIcon(id){return id===54?'assets/object/$GlaconChamane.svg':MR.canon(id)!==id?'assets/object/skin/$Objet_'+id+'.svg':'assets/object/$Objet_'+id+'.svg'}
function barBuild(){
 const bar=$p('pbar');
 if(P.role!=='shaman'){bar.hidden=true;bar.innerHTML='';return}
 bar.hidden=false;
 let h='<div class="pgrp ptl" id="ptl">';
 P.tools.forEach((id,i)=>{
  const k=i<9?String(i+1):i===9?'0':'';
  h+='<button data-o="'+id+'" title="'+id+'"><img src="'+toolIcon(id)+'" alt=""><em>'+k+'</em></button>'});
 h+='</div><i class="pdv"></i><div class="pgrp">';
 NORDER.forEach(id=>{h+='<button data-n="'+id+'" class="pn" style="--nc:'+NAILS[id].col+'" title="'+id+'"><i></i><em>'+NAILS[id].key.toUpperCase()+'</em></button>'});
 h+='</div><i class="pdv"></i><div class="pgrp"><button data-g="1" class="pgh" title="Objeto fantasma (Espaço)" data-ic="ghost" data-s="22"><em>\u2423</em></button><span class="prot"></span></div>';
 bar.innerHTML=h;
 bar.querySelectorAll('img').forEach(im=>{im.onerror=()=>{im.style.visibility='hidden'}});
 if(typeof icons==='function')icons(bar);
 const tl=$p('ptl');
 if(tl)tl.addEventListener('wheel',e=>{if(tl.scrollWidth>tl.clientWidth){e.preventDefault();tl.scrollLeft+=e.deltaY||e.deltaX}},{passive:false});
 bar.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.o!==undefined)pickTool(+b.dataset.o);
  else if(b.dataset.n!==undefined)nailKey(+b.dataset.n);
  else if(b.dataset.g!==undefined)toggleGhost()}}
function barSel(){
 const bar=$p('pbar');
 bar.querySelectorAll('button').forEach(b=>{
  if(b.dataset.o!==undefined)b.classList.toggle('on',!!P.sel&&+b.dataset.o===(P.sel.sk||P.sel.id));
  else if(b.dataset.n!==undefined){
   const id=+b.dataset.n,on=!!P.nail&&P.nail.id===id;
   b.classList.toggle('on',on);b.dataset.m=on?P.nail.m:0}
  else if(b.dataset.g!==undefined)b.classList.toggle('on',P.ghost)});
 const sb=bar.querySelector('.ptl button.on'),tl=$p('ptl');
 if(sb&&tl){const l=sb.offsetLeft-tl.offsetLeft;if(l<tl.scrollLeft)tl.scrollLeft=l-4;else if(l+sb.offsetWidth>tl.scrollLeft+tl.clientWidth)tl.scrollLeft=l+sb.offsetWidth-tl.clientWidth+4}
 const r=bar.querySelector('.prot');
 if(r)r.textContent=P.rot+'\u00B0'}

function toggleGhost(){
 if(P.role!=='shaman')return;
 P.ghost=!P.ghost;barSel()}
function pickTool(id){
 if(P.role!=='shaman')return;
 if(P.sel&&(P.sel.sk||P.sel.id)===id)P.sel=null;
 else{P.sel={t:'o',id:MR.canon(id),sk:id};P.rot=0;P.ghost=false;P.nail=null}
 if(P.sel&&P.nail){
  if([24,26,27,88].includes(P.sel.id)||P.sel.id===0&&![22,14,15,16].includes(P.nail.id))P.nail=null;
  else if(P.sel.id===28&&P.nail.id!==66)P.nail=null;
  else if(P.sel.id!==28&&P.nail.id===66)P.nail=null;
  else if(P.nail.id===11&&P.sel.id!==3&&P.sel.id!==4)P.nail=null}
 barSel()}
function nailKey(id){
 if(P.role!=='shaman'||!P.sel)return;
 if(P.sel.id===28){
  if(id!==22)return;
  P.nail=P.nail?null:{id:66,m:1};
  barSel();return}
 if([24,26,27,88].includes(P.sel.id))return;
 if(P.sel.id===0&&![22,14,15,16].includes(id))return;
 if(id===11&&P.sel.id!==3&&P.sel.id!==4)return;
 const n=NAILS[id];
 if(P.nail&&P.nail.id===id){
  if(!n.cyc||P.nail.m===3)P.nail=null;else P.nail.m++}
 else P.nail={id,m:1};
 barSel()}
function rotate(d){
 P.rot=((P.rot+d)%360+360)%360;barSel()}

function place(wx,wy){
 const m=P.mouse;
 if(P.state!=='run')return;
 if(P.role!=='shaman'||!P.sel||P.state!=='run'||P.summon)return;
 if(P.sel.id===88){P.cl=null;{const q=conjCell(wx,wy);if(!conjIn(q[0],q[1])){toast('Fora do alcance (100px)');return}}conjLine(wx,wy);return}
 if(!canPlace(P.sel.id,wx,wy)){toast('Fora do alcance (120px)');return}
 const pn=previewNail(P.sel.id);
 const bal=pn&&P.nail.id===66,ra=P.rot*Math.PI/180;
 P.summon={t:0,id:P.sel.id,sk:P.sel.sk||P.sel.id,x:wx,y:bal?wy-50:wy,cx:wx,cy:wy,nx:bal?wx-50*Math.sin(ra):wx,ny:bal?wy-50+50*Math.cos(ra):wy,rot:P.rot,ghost:P.ghost,nail:pn?{id:P.nail.id,m:P.nail.m}:null};
 if(!cfg.mvs){m.dl=false;m.dr=false;m.dh=false;if(m.dk){m.dk=false;m.duckAct=false;m.rel=false;m.duckF=0;m.hf=0}m.jreq=false}
 m.at=0;m.fk='';
 if(P.sel.id===0||cfg.sumT<=0)finishSummon()}

function keyPress(c){
 if(!$p('psel').hidden){if(c==='Escape')cancelCfg();return}
 if(c==='Space'&&cfg.fly&&P.state==='run'&&P.mice.length)fly();
 if(c==='Space'&&cfg.free){P.fsp=true;P.fmoved=false;return}
 if(c==='Escape'){if(P.sel){P.sel=null;P.nail=null;barSel()}else close();return}
 if(c==='KeyR'){if(cfg.cp&&P.cp&&P.state==='run')toCheckpoint();else start(P.role);return}
 if(cfg.cp&&P.state==='run'){
  if(c==='KeyE'){setCheckpoint();return}
  if(c==='Delete'&&P.cp){toCheckpoint();return}}
 if(P.role!=='shaman')return;
 let m=/^(?:Digit|Numpad)(\d)$/.exec(c);
 if(m){const i=m[1]==='0'?9:+m[1]-1;if(P.tools[i]!==undefined)pickTool(P.tools[i]);return}
 if(c==='Space'){if(!cfg.fly)toggleGhost();return}
 if(c==='KeyZ'){rotate(15);return}
 if(c==='KeyX'){rotate(-15);return}
 m=/^Key([A-Z])$/.exec(c);
 if(m&&NKEY[m[1].toLowerCase()])nailKey(NKEY[m[1].toLowerCase()])}

function onKeyDown(e){
 if(!isOpen||(e.target&&e.target.tagName==='INPUT'))return;
 if(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.code))return;
 e.stopImmediatePropagation();e.preventDefault();
 if(!P)return;
 const rep=P.keys.has(e.code);
 P.keys.add(e.code);
 if(!rep){keyPress(e.code);ctrlKey(e.code,true)}
 else if(P.state==='run'){if(e.code==='Space'&&cfg.fly&&P.mice.length)fly();P.mice.forEach(m=>{if(m.kmap.up.includes(e.code)&&!(P.summon&&m===P.mice[0]&&!cfg.mvs)){m.jreq=true;m.jpt=performance.now()}})}}
function onKeyUp(e){
 if(!isOpen||(e.target&&e.target.tagName==='INPUT'))return;
 if(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.code))return;
 e.stopImmediatePropagation();e.preventDefault();
 if(P){
  P.keys.delete(e.code);ctrlKey(e.code,false);
  if(e.code==='Space'&&P.fsp){P.fsp=false;P.fpan=null;if(!P.fmoved&&cfg.free&&P.role==='shaman'&&!cfg.fly)toggleGhost()}}}
function toWorld(e){
 const cv=$p('pcv'),r=cv.getBoundingClientRect(),c=P.cam;
 return[(e.clientX-r.left-c.ox)/c.s+c.x,(e.clientY-r.top-c.oy)/c.s+c.y]}
function onMove(e){
 if(!P)return;
 if(P.fpan){
  P.fmoved=true;
  cfg.fx=P.fpan.fx-(e.clientX-P.fpan.x)/P.cam.s;
  cfg.fy=P.fpan.fy-(e.clientY-P.fpan.y)/P.cam.s}
 const w=toWorld(e);P.mx=w[0];P.my=w[1];P.cursorIn=true;
 if(P.mdown&&P.role==='shaman'&&P.sel&&P.sel.id===88&&P.state==='run')conjLine(w[0],w[1])}
function onDown(e){
 if(!P||!$p('psel').hidden)return;
 if(cfg.free&&P.fsp&&e.button===0){
  P.fpan={x:e.clientX,y:e.clientY,fx:cfg.fx,fy:cfg.fy};P.fmoved=true;
  try{$p('pcv').setPointerCapture(e.pointerId)}catch(x){}
  return}
 const w=toWorld(e);P.mx=w[0];P.my=w[1];
 if(e.button===2){P.sel=null;P.nail=null;barSel();return}
 if(e.button!==0)return;
 if(P.state==='run'&&P.keys.has('KeyM')){spawnRat(w[0],w[1],cfg.rinv?!e.shiftKey:e.shiftKey);return}
 if(cfg.tp&&P.state==='run'){
  if(e.shiftKey){const ids=[];P.mice.forEach((q,qi)=>{if(q.extra||qi===1&&P.soul)ids.push(qi)});if(ids.length){ids.forEach(qi=>teleport(w[0],w[1],qi));return}}
  if(e.ctrlKey||e.metaKey){teleport(w[0],w[1],0);return}}
 P.mdown=true;
 place(w[0],w[1])}
function onUp(){
 if(!P)return;
 P.fpan=null;
 P.mdown=false;P.cl=null;
 if(P.summon)cancelSummon()}
function onWheel(e){
 if(!P||!$p('psel').hidden)return;
 if(cfg.free&&(e.ctrlKey||P.role!=='shaman')){e.preventDefault();zoomBy(e.deltaY>0?1/1.1:1.1);return}
 if(P.role!=='shaman')return;
 e.preventDefault();
 rotate((e.ctrlKey?2:15)*(e.deltaY>0?1:-1))}
function onBlur(){if(P){P.fsp=false;P.fpan=null;P.mdown=false;if(P.summon)cancelSummon();P.keys.clear();P.mice.forEach(q=>{q.dl=false;q.dr=false;q.dh=false;q.dk=false})}}

function frame(t){
 if(!isOpen)return;
 raf=requestAnimationFrame(frame);
 if(!P||!P.W)return;
 const dt=Math.min(.05,(t-P.last)/1000);P.last=t;
 if(P.state==='run'&&$p('psel').hidden){
  P.acc+=dt;let n=0;
  while(P.acc>=STEP&&n<5&&P.state==='run'){tick(STEP);P.acc-=STEP;n++}
  if(n===5)P.acc=0}
 animate(dt);draw();hud()}

function ui(){
 if($p('play'))return;
 const d=document.createElement('div');
 d.id='play';d.hidden=true;
 d.innerHTML='<canvas id="pcv"></canvas>'+
 '<div id="ptop"><div class="seg" id="prole"><button data-r="mouse" data-ic="mouse-pointer-2"><span>Rato</span></button><button data-r="shaman" data-ic="wand-sparkles"><span>Shaman</span></button></div><i class="pdv"></i>'+
 '<span id="ptime">2:00</span><span id="pplus" title="Plus coletados" hidden><img id="pplusi" alt=""><b id="pplust">0/0</b></span><i class="pdv"></i>'+
 '<div class="ptg"><button id="ptp" data-ic="crosshair" title="Teletransportar (Ctrl + clique · Shift + clique: 2º rato)"></button><button id="pcp" data-ic="flag" title="Checkpoint (E) · Voltar (Del)"></button><button id="pgs" data-ic="timer" title="Rato fantasma do melhor tempo"></button><button id="pfl" data-ic="bird" title="Voar (Espaço = pulo falso)"></button><button id="prt" data-ic="rat" title="Ratos (M + clique: sem queijo · Shift + M + clique: com queijo)"></button><i class="pdv pdi"></i><button id="pvi" title="Ocultar terrenos invisíveis"></button><button id="pfr" data-ic="square-dashed" title="Mostrar moldura do mapa"></button><button id="pho" data-ic="image-off" title="Ocultar o que está fora da tela"></button><button id="pfc" data-ic="camera" title="Câmera livre (Espaço + arrastar)"></button><i class="pdv pdi"></i><button id="poptz" data-ic="zap" title="Otimizar"></button></div>'+
 '<span class="sp"></span><div class="ptg"><button id="prst" data-ic="rotate-ccw" title="Reiniciar (R)"></button><button id="pswap" data-ic="sliders-horizontal" title="Configurar Partida"></button><button id="pexit" data-ic="x" title="Sair do teste (Esc)"></button></div></div>'+
 '<div id="pdock" hidden><div id="pzoom" hidden><button id="pzo" data-ic="minus" title="Diminuir zoom"></button><button id="pzv" title="Zoom atual: clique para 100%">100%</button><button id="pzi" data-ic="plus" title="Aumentar zoom"></button><i class="pdv"></i><button id="pzf" data-ic="focus" title="Enquadrar mapa"></button></div><i class="pdv" id="pdd" hidden></i>'+
 '<div id="prats" hidden><span class="prc" title="Ratos sem queijo"><i data-ic="rat"></i><b id="prcn">0</b></span><span class="prc ch" title="Ratos com queijo"><i data-ic="rat"></i><b id="prch">0</b></span><button id="pra" data-ic="refresh-cw" title="Aparecer 1 rato sem queijo ao reiniciar"></button><button id="prx" data-ic="trash-2" title="Excluir todos os ratos"></button><i class="pdv"></i><button id="pri" data-ic="shuffle"></button><button id="prk" data-ic="keyboard"><b id="prkt"></b></button></div></div>'+
 '<div id="pbar" hidden></div><div id="pmsg" hidden></div>'+
 '<div id="psel" hidden><div class="pbox pcfg"><div class="phd"><i data-ic="sliders-horizontal" data-s="20"></i><h3>Configurar Partida</h3></div>'+
 '<div class="cfbox">'+
 '<section class="cfs"><div class="pl"><i data-ic="mouse-pointer-2"></i>Personagem</div><div class="pcards">'+
 '<button class="pcard" data-r="mouse"><img class="psp" src="assets/extra/mouse_head.png" alt="" draggable="false"><b>Rato</b></button>'+
 '<button class="pcard" data-r="shaman"><img class="psp" src="assets/extra/shaman_head.png" alt="" draggable="false"><b>Shaman</b></button></div></section>'+
 '<section class="cfs"><div class="pl"><i data-ic="timer"></i>Tempo da partida</div><div class="pchips" id="pchips"></div><div class="pcus" id="pcus" hidden><input id="pcusv" type="text" maxlength="5" placeholder="mm:ss" autocomplete="off"></div></section>'+
 '<section class="cfs" id="pcsh"><div class="pl"><i data-ic="wand-sparkles"></i>Invocação do shaman</div><div class="pset">'+
 '<label class="prowc"><span class="prl"><i data-ic="timer"></i>Tempo de invocação</span><span class="prv"><input id="psum" type="number" min="0" max="30" step="0.1"><em>s</em></span></label>'+
 '<label class="prowc"><span class="prl"><i data-ic="move-horizontal"></i>Invocar se movendo</span><input type="checkbox" class="switch" id="psmv"></label>'+
 '<label class="prowc"><span class="prl"><i data-ic="lock"></i>Manter o mesmo objeto invocado</span><input type="checkbox" class="switch" id="pskp"></label></div></section></div>'+
 '<div class="prow"><button id="ps-x" data-ic="x">Cancelar</button><button id="ps-go" class="pri" data-ic="play">Iniciar</button></div></div></div>';
 document.body.appendChild(d);
 const ch=$p('pchips');
 let h='';
 MODES.forEach(q=>{h+='<button class="pchip" data-m="'+q[0]+'"><b>'+q[1]+'</b><small>'+fmt(q[2])+'</small></button>'});
 h+='<button class="pchip" data-m="custom"><b>Personalizado</b><small>mm:ss</small></button><button class="pchip" data-m="inf"><b>Infinito</b><small data-ic="infinity"></small></button>';
 ch.innerHTML=h;
 if(typeof icons==='function')icons();
 $p('psel').onclick=e=>{
  const r=e.target.closest('[data-r]'),m=e.target.closest('[data-m]');
  if(r){cfg.role=r.dataset.r;cfgSync()}
  else if(m){cfg.mode=m.dataset.m;cfgSync()}};
 $p('pcusv').oninput=e=>{cfg.custom=e.target.value};
 $p('psum').oninput=e=>{const v=parseFloat(e.target.value);cfg.sumT=isNaN(v)?1:clamp(v,0,30)};
 $p('psum').onchange=()=>{$p('psum').value=cfg.sumT};
 $p('psmv').onchange=e=>{cfg.mvs=e.target.checked};
 $p('pskp').onchange=e=>{cfg.keep=e.target.checked};
 $p('pfl').onclick=e=>{cfg.fly=!cfg.fly;e.currentTarget.blur();syncTop()};
 $p('prt').onclick=e=>{cfg.rats=!cfg.rats;e.currentTarget.blur();if(!cfg.rats){clearRats();cfg.rsplit=0;if(P)applyKeys()}syncTop()};
 $p('pra').onclick=e=>{cfg.rauto=!cfg.rauto;e.currentTarget.blur();syncTop()};
 $p('prx').onclick=e=>{e.currentTarget.blur();clearRats()};
 $p('pri').onclick=e=>{cfg.rinv=!cfg.rinv;e.currentTarget.blur();syncTop()};
 $p('prk').onclick=e=>{e.currentTarget.blur();if(P&&P.soul)return;cfg.rsplit=(cfg.rsplit+1)%3;if(P)applyKeys();syncTop()};
 $p('ps-go').onclick=()=>start(cfg.role);
 $p('ps-x').onclick=cancelCfg;
 $p('prole').onclick=e=>{const b=e.target.closest('[data-r]');if(b)setRole(b.dataset.r)};
 $p('ptp').onclick=()=>{cfg.tp=!cfg.tp;syncTop()};
 $p('pcp').onclick=()=>{cfg.cp=!cfg.cp;if(!cfg.cp&&P)P.cp=null;syncTop()};
 $p('pgs').onclick=e=>{cfg.ghost=!cfg.ghost;e.currentTarget.blur();syncTop()};
 $p('pvi').onclick=()=>{cfg.hideInv=!cfg.hideInv;syncTop()};
 $p('pfr').onclick=e=>{cfg.frame=!cfg.frame;e.currentTarget.blur();syncTop()};
 $p('pho').onclick=e=>{cfg.hideOff=!cfg.hideOff;e.currentTarget.blur();syncTop()};
 $p('pfc').onclick=e=>{cfg.free=!cfg.free;e.currentTarget.blur();if(!cfg.free){camReset();if(P){P.fsp=false;P.fpan=null}}syncTop()};
 $p('poptz').onclick=e=>{cfg.opt=!cfg.opt;e.currentTarget.blur();RS.setFast(cfg.opt);if(P&&P.sg)P.sg.cache=[null,null];syncTop()};
 $p('pzo').onclick=e=>{e.currentTarget.blur();zoomBy(1/1.25)};
 $p('pzi').onclick=e=>{e.currentTarget.blur();zoomBy(1.25)};
 $p('pzv').onclick=e=>{e.currentTarget.blur();setZoom(1)};
 $p('pzf').onclick=e=>{e.currentTarget.blur();camReset();syncTop()};
 $p('prst').onclick=()=>P&&start(P.role);
 $p('pswap').onclick=showSel;
 $p('pexit').onclick=close;
 const cv=$p('pcv');
 RS.wrap(cv.getContext('2d'));
 cv.addEventListener('pointermove',onMove);
 cv.addEventListener('pointerleave',()=>{if(P)P.cursorIn=false});
 cv.addEventListener('pointerdown',onDown);
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',onWheel,{passive:false})}

function parseTime(v){
 v=String(v).trim();
 const m=/^(\d+):(\d{1,2})$/.exec(v);
 let n=m?+m[1]*60+Math.min(59,+m[2]):Math.round((parseFloat(v)||2)*60);
 return clamp(n,1,5999)}
function duration(){
 if(cfg.mode==='inf')return Infinity;
 if(cfg.mode==='custom')return parseTime(cfg.custom);
 const q=MODES.find(x=>x[0]===cfg.mode);
 return q?q[2]:MATCH}
function cfgSync(){
 $p('psel').querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',b.dataset.r===cfg.role));
 $p('psel').querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===cfg.mode));
 $p('pcus').hidden=cfg.mode!=='custom';
 if($p('pcusv').value!==cfg.custom)$p('pcusv').value=cfg.custom;
 $p('psum').value=cfg.sumT;$p('psmv').checked=cfg.mvs;$p('pskp').checked=cfg.keep;$p('pcsh').classList.toggle('dim',cfg.role!=='shaman')}
function camReset(){cfg.fz=1;cfg.fx=0;cfg.fy=0}
function setZoom(v){cfg.fz=clamp(v,.1,8);syncTop()}
function zoomBy(f){setZoom(cfg.fz*f)}
function syncTop(){
 $p('prole').querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',P&&b.dataset.r===P.role));
 $p('ptp').classList.toggle('on',cfg.tp);
 $p('pcp').classList.toggle('on',cfg.cp);
 $p('pgs').classList.toggle('on',cfg.ghost);
 const v=$p('pvi');
 v.classList.toggle('on',!cfg.hideInv);
 v.innerHTML=ic(cfg.hideInv?'eye-off':'eye',16);
 v.title=cfg.hideInv?'Mostrar terrenos invisíveis':'Ocultar terrenos invisíveis';
 const h=$p('pho');
 h.classList.toggle('on',cfg.hideOff);
 h.setAttribute('aria-pressed',cfg.hideOff?'true':'false');
 $p('pfc').classList.toggle('on',cfg.free);
 $p('poptz').classList.toggle('on',cfg.opt);
 $p('play').classList.toggle('pop',cfg.opt);
 $p('pzoom').hidden=!cfg.free;
 $p('pfr').classList.toggle('on',cfg.frame);
 $p('pfr').title=cfg.frame?'Ocultar moldura do mapa':'Mostrar moldura do mapa';
 $p('pfl').classList.toggle('on',cfg.fly);
 $p('prt').classList.toggle('on',cfg.rats);
 $p('prats').hidden=!cfg.rats;
 $p('pdd').hidden=!(cfg.free&&cfg.rats);
 $p('pdock').hidden=!(cfg.free||cfg.rats);
 const sp=!!(P&&P.soul),kv=sp?'':cfg.rsplit===1?'\u2190\u2192':cfg.rsplit===2?'WASD':'';
 const kt=$p('prkt');
 if(kt.textContent!==kv)kt.textContent=kv;
 $p('pri').title=cfg.rinv?'M: com queijo · Shift + M: sem queijo':'M: sem queijo · Shift + M: com queijo';
 $p('prk').title=sp||cfg.rsplit===0?'Controles: todos os ratos':cfg.rsplit===1?'Principal: setas · Outros: WASD':'Principal: WASD · Outros: setas';
 $p('prk').classList.toggle('on',!sp&&cfg.rsplit>0);$p('prk').disabled=sp;
 $p('pri').classList.toggle('on',cfg.rinv);
 $p('pra').classList.toggle('on',cfg.rauto);
 $p('pzv').textContent=Math.round(cfg.fz*100)+'%';
 $p('pzv').classList.toggle('on',Math.abs(cfg.fz-1)<.005)}
function setRole(r){
 if(!P||P.role===r)return;
 cancelSummon();
 P.role=r;cfg.role=r;P.sel=null;P.nail=null;P.ghost=false;P.mouse.fk='';P.mdown=false;
 barBuild();barSel();syncTop()}
function cancelCfg(){
 if(!started){close();return}
 $p('psel').hidden=true;
 if(P.state==='win'||P.state==='time')showMsg(P.state)}

function showSel(){
 $p('pmsg').hidden=true;
 cfgSync();
 $p('psel').hidden=false}

function start(role){
 cfg.role=role;
 build(role,duration());
 started=true;
 $p('psel').hidden=true;$p('pmsg').hidden=true;
 syncTop();
 barBuild();barSel();
 P.last=performance.now()}

function open(){
 if(isOpen)return;
 ui();
 const btn=$p('testplay');
 if(btn)btn.disabled=true;
 loadB2().then(()=>{
  if(btn)btn.disabled=false;
  isOpen=true;
  cfg.hideOff='Ca' in (S.map.at||{});
  cfg.free=false;camReset();
  $p('play').hidden=false;
  document.body.classList.add('playing');
  P=null;started=false;
  build(cfg.role,duration());
  syncTop();
  showSel();
  P.last=performance.now();
  raf=requestAnimationFrame(frame)}).catch(e=>{console.error(e);if(btn)btn.disabled=false;alert('Não foi possível carregar o Box2D.')})}
function close(){
 if(!isOpen)return;
 isOpen=false;started=false;cancelAnimationFrame(raf);
 $p('play').hidden=true;
 document.body.classList.remove('playing');
 if(P&&P.W){B.destroy(P.W);P.W=null}
 P=null;pm=null}

window.addEventListener('keydown',onKeyDown,true);
window.addEventListener('keyup',onKeyUp,true);
window.addEventListener('pointerup',onUp,true);
window.addEventListener('pointercancel',onUp,true);
window.addEventListener('blur',onBlur);
const tb=document.getElementById('testplay');
if(tb)tb.onclick=open;
return{open,close,get state(){return P},get isOpen(){return isOpen},get B(){return B}}})();
