'use strict';
// Playing together without an account. Two browsers find each other through the free PeerJS service,
// then talk directly. The host is the centre: it passes each player's news on to the others.
// This file offers the game the same small "room" interface that the Claude version uses.
(()=>{
const PRE='stnite1-',MAX=3,rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');
const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},opts=()=>window.PEER_OPTIONS||{};
const bad=code=>Object.assign(new Error(code),{code}),ok=d=>d&&typeof d==='object'&&!Array.isArray(d)&&JSON.stringify(d).length<9000;
const frame=f=>{let q=false;return()=>{if(q)return;q=true;queueMicrotask(()=>{q=false;f()})}};
function makeRoom(name,me,send){
  const m=new Map(),hs=new Set();let snap=[];const r={name,all:m};
  const news=frame(()=>{for(const f of[...hs])try{f({peers:snap,joined:[],left:[],updated:[]})}catch(e){console.error(e)}});
  const redo=()=>{snap=[...m].map(([peer,presence])=>({peer,presence,sameTab:peer===me,isMe:peer===me,kind:'viewer',by:null,guest:false}));news()};
  r.set=(p,d)=>{m.set(p,d);redo()};r.del=p=>{if(m.delete(p))redo()};r.set(me,{});
  r.api={name,peers:()=>snap,connected:()=>true,onPeers(f,err){hs.add(f);r.err=err;news();return()=>hs.delete(f)},onConnection(f){queueMicrotask(()=>f(true));return()=>{}},on:()=>()=>{},emit:async()=>{},
    async presence(p){const d={...m.get(me)};for(const k in p)if(p[k]===null)delete d[k];else d[k]=p[k];r.set(me,d);send(d)}};
  return r}
// one connection, sending only the newest state and never piling up on a slow line
function wire(c,on){const w={c,out:new Map(),seen:Date.now(),open:true},say=o=>{if(c.open)try{c.send(o)}catch(e){}};
  w.put=(k,o)=>{w.out.set(k,o)};w.now=say;
  const t=setInterval(()=>{if(Date.now()-w.seen>20000)return w.end();if(!c.open)return;const b=c.dataChannel?c.dataChannel.bufferedAmount:0;if(b<48000)for(const[k,o]of w.out){w.out.delete(k);say(o)}if(Date.now()-(w.ping||0)>3000){w.ping=Date.now();say({t:'i'})}},30);
  w.end=()=>{if(!w.open)return;w.open=false;clearInterval(t);try{c.close()}catch(e){}on.end(w)};
  c.on('data',o=>{w.seen=Date.now();if(w.open&&o&&typeof o==='object'&&o.t!=='i')on.data(o,w)});c.on('close',w.end);c.on('error',w.end);addEventListener('pagehide',w.end);return w}
const opened=(p,ms=15000)=>new Promise((y,n)=>{const t=setTimeout(()=>n(bad('service')),ms);p.on('open',()=>{clearTimeout(t);y()});p.on('error',e=>{clearTimeout(t);n(bad(e.type==='unavailable-id'?'taken':'service'))})});
const keepUp=p=>{let w=2500;p.on('open',()=>w=2500);p.on('disconnected',()=>{setTimeout(()=>{if(!p.destroyed)try{p.reconnect()}catch(e){}},w);w=Math.min(60000,w*1.8)})};
let link=null;
async function hostLink(code){
  const me='h'+rnd(9),p=new Peer(PRE+'p-'+code,opts());try{await opened(p)}catch(e){p.destroy();throw e}keepUp(p);p.on('error',()=>{});
  const L={code,me,ws:new Map(),rooms:[],users:0};L.tell=(i,from,d,skip)=>{for(const[id,w]of L.ws)if(id!==skip)w.put(i+from,{t:'p',r:i,f:from,d})};
  L.rooms=[0,1].map(i=>makeRoom(i,me,d=>L.tell(i,me,d)));
  p.on('connection',c=>{const w=wire(c,{data(o,w){
      if(o.t==='h'&&!w.id&&/^g[a-z0-9]{9}$/.test(o.id)){if(!L.ws.has(o.id)&&L.ws.size>=MAX){w.now({t:'full'});setTimeout(w.end,600);return}const old=L.ws.get(o.id);w.id=o.id;L.ws.set(o.id,w);old?.end();w.now({t:'you',h:me});L.rooms.forEach((r,i)=>{for(const[q,d]of r.all)if(q!==o.id)w.put(i+q,{t:'p',r:i,f:q,d})})}
      else if(o.t==='p'&&w.id&&(o.r===0||o.r===1)&&ok(o.d)){L.rooms[o.r].set(w.id,o.d);L.tell(o.r,w.id,o.d,w.id)}},
    end(w){if(w.id&&L.ws.get(w.id)===w){L.ws.delete(w.id);L.rooms.forEach(r=>r.del(w.id));for(const x of L.ws.values())x.now({t:'l',f:w.id})}}});setTimeout(()=>{if(!w.id)w.end()},20000)});
  L.close=()=>{for(const w of L.ws.values())w.now({t:'bye'});setTimeout(()=>{for(const w of[...L.ws.values()])w.end();p.destroy()},400)};return L}
async function guestLink(code){
  const me='g'+rnd(9),p=new Peer(opts());try{await opened(p)}catch(e){p.destroy();throw e}keepUp(p);
  const L={code,me,users:0,w:null,done:false};L.rooms=[0,1].map(i=>makeRoom(i,me,d=>L.w?.put('p'+i,{t:'p',r:i,d})));
  const others=()=>L.rooms.forEach(r=>{for(const q of[...r.all.keys()])if(q!==me)r.del(q)});
  L.dial=()=>new Promise((y,n)=>{const c=p.connect(PRE+'p-'+code,{reliable:true,serialization:'json'});let fin=false;const stop=e=>{if(fin)return;fin=true;clearTimeout(t);p.off('error',er);n(e)},er=e=>stop(bad(e.type==='peer-unavailable'?'no_party':'service')),t=setTimeout(()=>{stop(bad('blocked'));try{c.close()}catch(e){}},20000);p.on('error',er);
    c.on('open',()=>c.send({t:'h',id:me}));const w=wire(c,{data(o){
        if(o.t==='full')stop(bad('full'));
        else if(o.t==='you'){fin=true;clearTimeout(t);p.off('error',er);p.on('error',()=>{});L.w=w;L.rooms.forEach((r,i)=>w.put('p'+i,{t:'p',r:i,d:r.all.get(me)}));y()}
        else if(o.t==='p'&&(o.r===0||o.r===1)&&typeof o.f==='string'&&o.f!==me&&ok(o.d))L.rooms[o.r].set(o.f,o.d);
        else if(o.t==='bye'){L.done=true;L.rooms[0].err?.({code:'ended'})}
        else if(o.t==='l')L.rooms.forEach(r=>o.f!==me&&r.del(o.f))},
      end(){setTimeout(()=>stop(bad('blocked')),600);if(L.w!==w)return;L.w=null;others();const again=n=>{if(L.done||n>4)return;setTimeout(()=>{if(!L.done)L.dial().catch(()=>again(n+1))},1200)};again(0)}})});
  L.close=()=>{L.done=true;L.w?.end();setTimeout(()=>p.destroy(),200)};try{await L.dial()}catch(e){L.close();throw e}return L}
// friends: each browser waits under its own secret key; only people who have played together know it
function lobby(){
  let key=ls('sudasia-id','');if(typeof key!=='string'||!key){key=rnd(12);try{localStorage.setItem('sudasia-id',JSON.stringify(key))}catch(e){}}const me='u-'+key,ws=new Map();const tell=d=>{for(const w of ws.values())w.put('p',{t:'p',d})},r=makeRoom('',me,tell);
  const friend=k=>ls('sudasia-friends',[]).some(f=>f&&f.k===k);
  const greet=(c,k)=>{const w=wire(c,{data(o){if(o.t==='p'&&ok(o.d)&&friend(k)){ws.set(k,w);r.set('u-'+k,{...o.d,fk:k})}},end(){if(ws.get(k)===w){ws.delete(k);r.del('u-'+k)}}});const hi=()=>{if(!ws.has(k))ws.set(k,w);w.put('p',{t:'p',d:r.all.get(me)})};c.open?hi():c.on('open',hi);setTimeout(()=>{if(!c.open)w.end()},15000)};
  let p=null;const start=id=>{p=new Peer(id,opts());keepUp(p);p.on('error',e=>{if(e.type==='unavailable-id'&&id.length<40){p.destroy();start(id+'-'+rnd(8))}});p.on('connection',c=>{const k=c.peer.replace(PRE+'u-','').slice(0,12);if(c.peer.startsWith(PRE+'u-')&&friend(k))greet(c,k);else c.close()})};
  try{start(PRE+'u-'+key)}catch(e){console.error(e)}
  let last=0;setInterval(()=>{const near=!document.getElementById('teamp').hidden;if(!p||!p.open||Date.now()-last<(near?9000:60000))return;last=Date.now();for(const f of ls('sudasia-friends',[]))if(f&&/^[a-z0-9]{12}$/.test(f.k)&&f.k!==key&&!ws.has(f.k))greet(p.connect(PRE+'u-'+f.k,{reliable:true,serialization:'json'}),f.k)},1000);
  return r.api}
const api=lobby();api.web=true;api.host=false;
api.join=async name=>{const x=name.endsWith('-x'),code=name.replace(/^nite-/,'').replace(/-x$/,'');
  if(!link||link.code!==code){link?.close();link=null;link=await(api.host?hostLink(code):guestLink(code))}
  const L=link,r=L.rooms[x?1:0];L.users++;r.api.leave=async()=>{if(r.gone)return;r.gone=true;if(--L.users<=0){if(link===L)link=null;setTimeout(()=>L.close(),150)}};return r.api};
window.claude={use:async n=>n==='room'?api:null};
})();
// Safari can forget an embedded game's saves when it closes, so say so and offer the world code
addEventListener('DOMContentLoaded',()=>{const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1,saf=/Safari/.test(u)&&!/Chrome|Chromium|Android|Edg/.test(u);if(!(ios||saf)||window.top===window)return;
  const p=document.createElement('p');p.id='keep';p.textContent='مهم: قد ينسى هذا المتصفح عالمك بعد إغلاقه. قبل أن تخرج، اضغط «انقل عالمك» واحفظ الرمز في الملاحظات.';document.getElementById('btns').after(p)});
// what can make an embedded game small, unclear or slow
addEventListener('DOMContentLoaded',()=>{const at=document.getElementById('btns'),d=document,el=d.documentElement;
  const go=el.requestFullscreen||el.webkitRequestFullscreen;if(go&&(d.fullscreenEnabled||d.webkitFullscreenEnabled)){const b=d.createElement('button');b.id='full';b.textContent='ملء الشاشة';b.onclick=()=>{const on=d.fullscreenElement||d.webkitFullscreenElement;try{Promise.resolve(on?(d.exitFullscreen||d.webkitExitFullscreen).call(d):go.call(el)).catch(()=>{})}catch(e){}};at.append(b);const f=()=>b.textContent=d.fullscreenElement||d.webkitFullscreenElement?'تصغير الشاشة':'ملء الشاشة';d.addEventListener('fullscreenchange',f);d.addEventListener('webkitfullscreenchange',f)}
  const p=d.createElement('p');p.id='tip';p.hidden=true;at.after(p);let soft=false;try{const g=d.createElement('canvas').getContext('webgl'),x=g.getExtension('WEBGL_debug_renderer_info');soft=/swiftshader|basic render|llvmpipe|software/i.test(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}
  const look=()=>{const t=[];if(devicePixelRatio<.8)t.push('الصفحة مصغّرة. اضغط Ctrl و 0 لتصير اللعبة واضحة.');if(soft)t.push('المتصفح لا يستخدم كرت الشاشة، فتصير اللعبة بطيئة. فعّل «تسريع الرسومات» من إعدادات النظام في المتصفح.');p.textContent=t.join(' ');p.hidden=!t.length};look();setInterval(look,1500)});
// opened by itself (not inside another page): there may be no address bar, so offer the link
addEventListener('DOMContentLoaded',()=>{if(window.top!==window||!/^https?:$/.test(location.protocol))return;const li=document.querySelector('#how li');if(!li)return;const url=location.origin+location.pathname;li.textContent='أرسل رابط اللعبة إلى صديقك. لا يحتاج إلى حساب. ';const b=document.createElement('button');b.id='share';b.textContent='انسخ رابط اللعبة';b.onclick=async()=>{try{await navigator.clipboard.writeText(url);b.textContent='نُسخ الرابط'}catch(e){b.textContent=url}};li.append(b)});
