'use strict';
const CACHE='athelis-static-v36',DB_NAME='athelis',DB_VERSION=1,STORES=['k','assets','scripts'];
let dbp=null;
function openDB(){return dbp||(dbp=new Promise(res=>{try{const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const d=r.result;STORES.forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbp=null};res(r.result)};r.onerror=()=>{dbp=null;res(null)}}catch(e){dbp=null;res(null)}}))}
async function idbGet(key){const d=await openDB();if(!d)return null;return new Promise(res=>{try{const q=d.transaction('assets').objectStore('assets').get(key);q.onsuccess=()=>{res(q.result||null)};q.onerror=()=>{res(null)}}catch(e){res(null)}})}
async function idbPut(key,val){const d=await openDB();if(!d)return;return new Promise(res=>{try{const t=d.transaction('assets','readwrite');t.objectStore('assets').put(val,key);t.oncomplete=()=>{res()};t.onerror=()=>{res()}}catch(e){res()}})}
const busy=new Map();
async function load(req,key){
 const hit=await idbGet(key);if(hit)return hit;
 const res=await fetch(req.url,{cache:'force-cache'});
 if(res.status!==200)return res;
 const val={type:res.headers.get('Content-Type')||'application/octet-stream',buf:await res.arrayBuffer(),t:Date.now()};
 await idbPut(key,val);return val}
async function asset(req){
 const key=new URL(req.url).pathname;let p=busy.get(key);
 if(!p){p=load(req,key).finally(()=>busy.delete(key));busy.set(key,p)}
 const v=await p;
 return v instanceof Response?v.clone():new Response(v.buf,{headers:{'Content-Type':v.type}})}
async function networkFirst(req){
 const c=await caches.open(CACHE);
 try{const res=await fetch(req,{cache:'no-cache'});if(res&&res.ok)c.put(req,res.clone());return res}catch(e){const hit=await c.match(req);return hit||Response.error()}}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.indexOf('athelis-static-')===0&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='claim')e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.indexOf('/assets/')>=0){e.respondWith(asset(req));return}
 if(req.cache==='no-store')return;
 if(/\.(js|css)$/.test(u.pathname)||/\/$|\.html$/.test(u.pathname))e.respondWith(networkFirst(req))});
