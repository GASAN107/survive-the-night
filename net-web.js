'use strict';
// Playing together without an account. Two browsers find each other through the free PeerJS service,
// then talk directly. The host is the centre: it passes each player's news on to the others.
// Some networks (mobile data above all) forbid a direct line. Then the same news travels, encrypted, through a public relay.
// This file offers the game the same small "room" interface that the Claude version uses.
(()=>{
const PRE='stnite1-',MAX=4,rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');
let score=()=>api.score?.()||[0,0];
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
function wire(c,on){const w={c,out:new Map(),kept:new Map(),seen:Date.now(),open:true},say=o=>{if(c.open)try{c.send(o)}catch(e){}};
  let sent=0,rep=0;w.put=(k,o)=>{w.out.set(k,o)};w.now=say;
  const t=setInterval(()=>{if(Date.now()-w.seen>20000)return w.end();if(!c.open)return;if(c.slow){const n=Date.now();if(n-sent<130||c.busy())return;if(n-rep>1600){rep=n;for(const[k,o]of w.kept)if(!w.out.has(k))w.out.set(k,o)}if(w.out.size){sent=n;const l=[...w.out];w.out.clear();for(const[k,o]of l)w.kept.set(k,o);say({t:'m',l:l.map(e=>e[1])})}}else{const b=c.dataChannel?c.dataChannel.bufferedAmount:0;if(b<48000)for(const[k,o]of w.out){w.out.delete(k);say(o)}}if(Date.now()-(w.ping||0)>3000){w.ping=Date.now();say({t:'i'})}},30);
  w.end=()=>{if(!w.open)return;w.open=false;clearInterval(t);try{c.close()}catch(e){}on.end(w)};
  c.on('data',o=>{w.seen=Date.now();if(!w.open||!o||typeof o!=='object'||o.t==='i')return;if(o.t==='m'){if(Array.isArray(o.l))for(const q of o.l.slice(0,12))if(q&&typeof q==='object')on.data(q,w)}else on.data(o,w)});c.on('close',w.end);c.on('error',w.end);addEventListener('pagehide',w.end);return w}
const opened=(p,ms=15000)=>new Promise((y,n)=>{const t=setTimeout(()=>n(bad('service')),ms);p.on('open',()=>{clearTimeout(t);y()});p.on('error',e=>{clearTimeout(t);n(bad(e.type==='unavailable-id'?'taken':'service'))})});
const keepUp=p=>{let w=2500;p.on('open',()=>w=2500);p.on('disconnected',()=>{setTimeout(()=>{if(!p.destroyed)try{p.reconnect()}catch(e){}},w);w=Math.min(60000,w*1.8)});const back=()=>{if(p.destroyed)return document.removeEventListener('visibilitychange',back);if(!document.hidden&&p.disconnected)try{p.reconnect()}catch(e){}};document.addEventListener('visibilitychange',back)};
// ---- the second way: a tiny MQTT client on public relays. Everything is encrypted with a key made from the party code.
const RELAYS=()=>window.RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'],enc=new TextEncoder(),dec=new TextDecoder();
async function secret(code){const raw=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('survive-the-night-1'),iterations:150000},raw,384)),key=await crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);
  return{room:'stnite1/'+Array.from(b.slice(32),x=>x.toString(16).padStart(2,'0')).join(''),async hide(o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))),a=new Uint8Array(12+c.length);a.set(iv);a.set(c,12);return a},
    async show(a){return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12)},key,a.slice(12))))}}}
function relay(url,sec,topic,hear,up){ // stays connected until close(); hear(object) gets what was said on our topic
  let ws=null,ready=false,dead=false,buf=new Uint8Array(0),wait=1500,beat=0,chain=Promise.resolve(),into=Promise.resolve(),again=0;
  const str=t=>{const b=enc.encode(t);return[b.length>>8,b.length&255,...b]},pack=(h,body)=>{const l=[];let n=body.length;do{let d=n%128;n=n/128|0;l.push(n?d|128:d)}while(n);const a=new Uint8Array(1+l.length+body.length);a[0]=h;a.set(l,1);a.set(body,1+l.length);return a},put=a=>{if(ws&&ws.readyState===1)ws.send(a)};
  const packet=(h,b)=>{const k=h>>4;if(k===2){if(b[1])return ws.close();put(pack(0x82,[0,1,...str(sec.room+topic),0]))}else if(k===9){if(b[2]>2)return ws.close();ready=true;wait=1500;up?.(R)}else if(k===3){const n=b[0]*256+b[1],m=b.slice(2+n);if(m.length>13&&m.length<60000)into=into.then(()=>sec.show(m)).then(o=>{if(!dead&&o&&typeof o==='object')hear(o,R)}).catch(()=>{})}};
  const eat=()=>{for(;;){if(buf.length<2)return;let n=0,q=1,i=1;for(;;){if(i>=buf.length)return;const d=buf[i++];n+=(d&127)*q;q*=128;if(!(d&128))break;if(i>5)return ws.close()}if(n>200000)return ws.close();if(buf.length<i+n)return;const h=buf[0],b=buf.slice(i,i+n);buf=buf.slice(i+n);packet(h,b)}};
  const go=()=>{clearTimeout(again);if(dead)return;buf=new Uint8Array(0);let w;try{w=ws=new WebSocket(url,'mqtt')}catch(e){return}w.binaryType='arraybuffer';const late=setTimeout(()=>{if(!ready)w.close()},9000);
    w.onopen=()=>put(pack(0x10,[...str('MQTT'),4,2,0,40,...str('stn'+rnd(14))]));w.onmessage=e=>{if(w!==ws)return;const a=new Uint8Array(e.data),j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j;eat()};
    w.onclose=()=>{clearTimeout(late);if(w!==ws)return;ready=false;if(!dead){again=setTimeout(go,wait);wait=Math.min(20000,wait*1.7)}};w.onerror=()=>{}};
  const wake=()=>{if(!document.hidden&&!dead&&(!ws||ws.readyState>1))go()};document.addEventListener('visibilitychange',wake);beat=setInterval(()=>{if(ready)put(new Uint8Array([0xc0,0]))},15000);
  const R={url,get ready(){return ready},busy:()=>!ws||ws.bufferedAmount>48000,say(to,o){if(!ready)return;chain=chain.then(()=>sec.hide(o)).then(a=>{const t=str(sec.room+to),m=new Uint8Array(t.length+a.length);m.set(t);m.set(a,t.length);put(pack(0x30,m))}).catch(()=>{})},close(){if(dead)return;chain.then(()=>{dead=true;ready=false;clearInterval(beat);clearTimeout(again);document.removeEventListener('visibilitychange',wake);try{ws?.close()}catch(e){}})}};
  go();return R}
// a relay line that looks like a direct one
function pipe(R,to,from){const h={},c={slow:true,open:true,busy:R.busy,on(k,f){(h[k]=h[k]||[]).push(f)},off(){},fire(k,o){for(const f of h[k]||[])f(o)},send(o){R.say(to,{f:from,d:o})},close(){if(!c.open)return;c.open=false;c.fire('close')}};return c}
let link=null;
async function hostLink(code,take){
  const me='h'+rnd(9);let p=new Peer(PRE+'p-'+code,opts());p.on('error',()=>{});const relays=[],lines=new Map();
  const L={code,me,ws:new Map(),rooms:[],users:0};L.tell=(i,from,d,skip)=>{for(const[id,w]of L.ws)if(id!==skip)w.put(i+from,{t:'p',r:i,f:from,d})};
  L.rooms=[0,1].map(i=>makeRoom(i,me,d=>L.tell(i,me,d)));
  // Another device may lead a party with this code (after a lost line). Both compare how many friends they have and how long they
  // have led; the smaller one gives way and joins the other.
  let over=false;const card=()=>{const[n,s]=score();return{t:'who',h:me,n,s}},rival=(o,say)=>{if(over||typeof o.h!=='string'||o.h===me)return;const[n,s]=score(),x=(+o.n||0)-n||(+o.s||0)-s||(o.h>me?1:-1);say?.();if(x>0){over=true;L.rooms[0].err?.({code:'moved'})}};
  const meet=c=>{const w=wire(c,{data(o,w){
      if(o.t==='gone')w.end();else if(o.t==='who')rival(o,()=>w.now(card()));
      else if(o.t==='h'&&w.id===o.id&&c.slow)w.now({t:'you',h:me});
      else if(o.t==='v'){if(w.id)api.onVoice?.(w,o)}
      else if(o.t==='h'&&!w.id&&/^g[a-z0-9]{9}$/.test(o.id)){if(!L.ws.has(o.id)&&L.ws.size>=MAX){w.now({t:'full'});setTimeout(w.end,600);return}const old=L.ws.get(o.id);w.id=o.id;L.ws.set(o.id,w);old?.end();w.now({t:'you',h:me});L.rooms.forEach((r,i)=>{for(const[q,d]of r.all)if(q!==o.id)w.put(i+q,{t:'p',r:i,f:q,d})})}
      else if(o.t==='p'&&w.id&&(o.r===0||o.r===1)&&ok(o.d)){L.rooms[o.r].set(w.id,o.d);L.tell(o.r,w.id,o.d,w.id)}},
    end(w){if(w.id&&L.ws.get(w.id)===w){L.ws.delete(w.id);L.rooms.forEach(r=>r.del(w.id));for(const x of L.ws.values())x.now({t:'l',f:w.id})}}});setTimeout(()=>{if(!w.id)w.end()},20000);return w};
  p.on('connection',meet);
  const bye=()=>{for(const w of L.ws.values())w.now({t:'bye',m:over?1:0})};addEventListener('pagehide',bye);
  // the code is held by someone: the server has not noticed yet that the old leader left, or another leader is there. Ask, then try again.
  let claiming=false;const claim=()=>{if(claiming||over)return;claiming=true;const go=()=>{if(over)return;const q=new Peer(opts());q.on('error',()=>{});let fin=false;const next=()=>{if(fin)return;fin=true;q.destroy();if(over)return;try{p.destroy()}catch(e){}p=new Peer(PRE+'p-'+code,opts());let up=false;p.on('connection',meet);p.on('open',()=>{if(over)return p.destroy();if(!up){up=true;claiming=false;keepUp(p)}});p.on('error',e=>{if(e.type==='unavailable-id'){if(up){up=false;claiming=false;claim()}else setTimeout(go,2500)}else if(!up&&!p.open)setTimeout(go,4000)})};
      q.on('open',()=>{const c=q.connect(PRE+'p-'+code,{reliable:true,serialization:'json'});c.on('open',()=>c.send(card()));c.on('data',o=>{if(o&&o.t==='who')rival(o)})});setTimeout(next,2500)};go()};
  const beat=setInterval(()=>relays.forEach(R=>R.say('/h',{f:me,d:card()})),12000);
  L.close=()=>{bye();over=true;clearInterval(beat);removeEventListener('pagehide',bye);setTimeout(()=>{for(const w of[...L.ws.values()])w.end();p.destroy();relays.forEach(q=>q.close())},400)};
  // either way in is enough; the relays keep listening beside the direct one
  const direct=opened(p).then(()=>{keepUp(p);p.on('error',e=>{if(e.type==='unavailable-id')claim()})}),side=secret(code).then(sec=>new Promise((y,n)=>{setTimeout(()=>n(bad('service')),15000);for(const u of RELAYS())relays.push(relay(u,sec,'/h',(o,R)=>{if(o.d&&o.d.t==='who'&&o.f===o.d.h&&o.f!==me){rival(o.d,()=>{if(!o.d.r)R.say('/h',{f:me,d:{...card(),r:1}})});return}if(typeof o.f!=='string'||!/^g[a-z0-9]{9}$/.test(o.f)||!o.d||typeof o.d!=='object')return;const id=o.f,to='/g/'+id;
      if(o.d.t==='q'){R.say(to,{f:me,d:{t:'a'}});return}let c=lines.get(R.url+id);if(!c||!c.open){if(o.d.t!=='h')return;if(lines.size>40)for(const[k,q]of lines)if(!q.open)lines.delete(k);if(lines.size>40)return;c=pipe(R,to,me);lines.set(R.url+id,c);meet(c)}c.fire('data',o.d)},R=>{R.say('/h',{f:me,d:card()});y()}))}));
  L.side=side;if(take){side.catch(()=>{});direct.catch(()=>claim());return L}let taken=false;direct.catch(e=>{taken=e.code==='taken'});try{await Promise.any([direct,side.then(()=>Promise.race([direct.catch(()=>{}),new Promise(y=>setTimeout(y,2500))]))]);if(taken)throw 0}catch(e){over=true;clearInterval(beat);removeEventListener('pagehide',bye);p.destroy();relays.forEach(q=>q.close());throw bad(taken?'taken':'service')}return L}
async function guestLink(code,id){
  const me=/^g[a-z0-9]{9}$/.test(id)?id:'g'+rnd(9),p=new Peer(opts());p.on('error',()=>{});let up=null;const online=()=>up||(up=opened(p,8000).then(()=>keepUp(p)));online().catch(()=>{});
  const L={code,me,users:0,w:null,done:false};L.rooms=[0,1].map(i=>makeRoom(i,me,d=>L.w?.put('p'+i,{t:'p',r:i,d})));
  const others=()=>L.rooms.forEach(r=>{for(const q of[...r.all.keys()])if(q!==me)r.del(q)});
  L.rooms.forEach(r=>r.api.connected=()=>!!L.w);
  const talk=(c,ms)=>new Promise((y,n)=>{let fin=false;const stop=e=>{if(fin)return;fin=true;clearTimeout(t);p.off('error',er);n(e)},er=e=>stop(bad(e.type==='peer-unavailable'?'no_party':'service')),t=setTimeout(()=>{stop(bad('blocked'));try{c.close()}catch(e){}},ms);p.on('error',er);
    const hi=()=>{if(!fin)c.send({t:'h',id:me})};if(c.slow){hi();const k=setInterval(()=>{if(fin||!c.open)clearInterval(k);else hi()},1500)}else c.on('open',hi);const w=wire(c,{data(o){
        if(o.t==='full')stop(bad('full'));
        else if(o.t==='you'){if(fin)return;if(L.done){stop(bad('blocked'));w.end();return}fin=true;clearTimeout(t);p.off('error',er);p.on('error',()=>{});L.hid=o.h;L.w=w;L.rooms.forEach((r,i)=>w.put('p'+i,{t:'p',r:i,d:r.all.get(me)}));y()}
        else if(o.t==='p'&&(o.r===0||o.r===1)&&typeof o.f==='string'&&o.f!==me&&ok(o.d))L.rooms[o.r].set(o.f,o.d);
        else if(o.t==='v'){if(L.w===w)api.onVoice?.(w,o)}
        else if(o.t==='bye'){L.done=true;L.rooms[0].err?.({code:o.m?'moved':'ended'})}
        else if(o.t==='l')L.rooms.forEach(r=>o.f!==me&&r.del(o.f))},
      end(){setTimeout(()=>stop(bad('blocked')),600);if(c.slow)c.over?.();if(L.w!==w)return;L.w=null;others();const t0=Date.now(),lost=()=>{if(L.done||L.w)return;L.done=true;L.rooms[0].err?.({code:'lost'})};setTimeout(lost,12000);const again=n=>{if(L.done)return;setTimeout(()=>{if(!L.done)L.dial(1).catch(e=>{if(e.code==='no_party'&&n>0)lost();else again(n+1)})},800+n*700)};again(0)}})});
  const near=async()=>{await online();if(p.disconnected&&!p.destroyed)p.reconnect();return talk(p.connect(PRE+'p-'+code,{reliable:true,serialization:'json'}),L.slow?5000:9000)};
  // ask on every relay, and stay on the first one where the host answers
  const far=async()=>{const sec=await secret(code),all=[],drop=x=>all.forEach(q=>q!==x&&q.close());let c=null;const R=await new Promise((y,n)=>{let any=false;const t=setTimeout(()=>{clearInterval(k);n(bad(any?'no_party':'blocked'))},11000),ask=q=>q.say('/h',{f:me,d:{t:'q'}}),k=setInterval(()=>all.forEach(ask),1500);
      for(const u of RELAYS())all.push(relay(u,sec,'/g/'+me,(o,q)=>{if(!o.d||typeof o.d!=='object')return;if(o.d.t==='a'){clearTimeout(t);clearInterval(k);y(q)}else if(c&&c.R===q)c.fire('data',o.d)},q=>{any=true;ask(q)}))}).catch(e=>{drop();throw e});
    drop(R);c=pipe(R,'/h',me);c.R=R;c.over=()=>R.close();return talk(c,9000)};
  L.dial=async quick=>{let e1;if(!L.slow)for(let i=0;;i++)try{return await near()}catch(e){if(e.code==='full'||L.done)throw e;e1=e;if(quick&&e.code==='no_party')throw e;if(!id||i>3||e.code!=='no_party')break;await new Promise(y=>setTimeout(y,900))}try{await far();L.slow=true}catch(e){L.slow=false;throw e.code==='full'?e:e1&&e1.code==='no_party'&&e.code!=='no_party'?e1:e}};
  L.close=()=>{L.done=true;L.w?.now({t:'gone'});L.w?.end();setTimeout(()=>p.destroy(),200)};try{await L.dial()}catch(e){L.close();throw e}return L}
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
// the open lines of this party, for the voices (talk.js)
api.line=()=>{const l=link;return l?l.ws?{host:true,me:l.me,list:[...l.ws]}:{host:false,me:l.me,list:l.w?[[l.hid,l.w]]:[]}:null};
api.drop=()=>{const l=link;link=null;l?.close()};
// is a party with this code being played right now?
api.look=async code=>{const q=new Peer(opts());q.on('error',()=>{});const a=await new Promise(y=>{setTimeout(()=>y(false),6000);q.on('error',()=>y(false));q.on('open',()=>{const c=q.connect(PRE+'p-'+code,{reliable:true,serialization:'json'});c.on('open',()=>c.send({t:'who',h:'a',n:-1,s:0}));c.on('data',o=>{if(o&&o.t==='who')y(true)})})});setTimeout(()=>q.destroy(),200);if(a)return true;
  const sec=await secret(code),l=[],me='g'+rnd(9);try{return await new Promise(y=>{setTimeout(()=>y(false),7000);for(const u of RELAYS())l.push(relay(u,sec,'/g/'+me,o=>{if(o.d&&o.d.t==='a')y(true)},R=>R.say('/h',{f:me,d:{t:'q'}})))})}finally{l.forEach(R=>R.close())}};
api.join=async name=>{const x=name.endsWith('-x'),code=name.replace(/^nite-/,'').replace(/-x$/,'');
  if(!link||link.code!==code){link?.close();link=null;link=await(api.host?hostLink(code,api.take):guestLink(code,api.id))}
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
addEventListener('DOMContentLoaded',()=>{if(window.top!==window||!/^https?:$/.test(location.protocol))return;const li=document.querySelector('#how li');if(!li)return;const url=location.origin+location.pathname;li.textContent='أرسل رابط اللعبة إلى صديقك. لا يحتاج إلى حساب. ';const b=document.createElement('button');b.id='share';window.INVITE_URL=url;const c=document.getElementById('cpl');if(c)c.hidden=false;b.textContent='انسخ رابط اللعبة';b.onclick=async()=>{try{await navigator.clipboard.writeText(url);b.textContent='نُسخ الرابط'}catch(e){b.textContent=url}};li.append(b)});
