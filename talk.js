'use strict';
// Talking with the party, and filming your own game. Used by the web version only.
// Voice: only people who entered the party with its code. It is off until the player turns it on, and it travels on the direct line
// that the game already has between each friend and the party leader (net-web.js). Nothing goes through the public relays and nothing is kept.
// Film: made on this device, saved only by the player. Friends' voices are left out unless the player asks, and then the friends are told.
window.MIKE=(()=>{
const T={
  mic:'المايك',on:'شغّل المايك',off:'أغلق المايك',lonOn:'المايك يعمل',lonOff:'المايك مغلق',
  rule:'يسمعك فريقك فقط. لا تقل اسمك الحقيقي أو رقمك أو عنوانك.',
  logOn:'المايك يعمل. فريقك يسمعك.',logOnKey:'المايك يعمل. فريقك يسمعك. اضغط B لتغلقه.',logOff:'المايك مغلق.',
  noParty:'المايك يعمل عندما تكون في فريق. اضغط P لتدخل فريقًا.',
  slow:'المايك لا يعمل على هذا الاتصال. جرّبوا شبكة أخرى، ثم ادخلوا الفريق من جديد.',
  denied:'المتصفح منع المايك. اسمح به من إعدادات الموقع بجانب عنوان الصفحة، ثم حاول مرة أخرى.',
  none:'لم نجد مايكًا في جهازك.',busy:'لم يعمل المايك. ربما يستخدمه برنامج آخر.',cant:'هذا المتصفح لا يدعم المايك.',
  hush:'أسكت الكل',unhush:'اسمع الكل',mute:'أسكته',unmute:'اسمعه',
  sOn:'المايك يعمل',sOff:'المايك مغلق',sNo:'لا يصله الصوت',
  key1:'المايك مع فريقك',key2:'ابدأ تسجيل الفيديو أو أوقفه',
  film:'سجّل فيديو',filmT:'تسجيل فيديو',back:'رجوع',
  filmP:'نسجّل ما تراه في اللعبة. يبقى الفيديو على جهازك، ولا يصل إلى أحد إلا إذا أرسلته أنت.',
  snd:'ماذا نسمع في الفيديو؟',s0:'اللعبة فقط',s1:'اللعبة وصوتي',s2:'اللعبة وصوتي وفريقي',
  h0:'لا يُسجَّل كلام أحد.',h1:'يشتغل المايك. إذا كنت في فريق، يسمعك فريقك أيضًا.',h2:'يشتغل المايك، ويظهر لأصدقائك تنبيه أنك تسجّل أصواتهم.',
  go:'ابدأ التسجيل',stop:'أوقف التسجيل',limit:n=>'أطول فيديو '+n+' دقائق.',
  rec:'تسجيل',started:'بدأ التسجيل.',startedKey:'بدأ التسجيل. اضغط K لتوقفه.',wait:'التسجيل متوقف الآن، ويكمل عندما ترجع إلى اللعب.',full:'وصل الفيديو إلى أطول مدة.',
  ready:'الفيديو جاهز. احفظه قبل أن تغلق اللعبة.',save:'احفظ الفيديو',share:'شارك الفيديو',del:'احذفه',gone:'حُذف الفيديو.',saved:'يجده جهازك في مجلد التنزيلات.',
  drop:'عندك فيديو لم تحفظه. احفظه أو احذفه أولًا.',bad:'هذا المتصفح لا يستطيع تسجيل الفيديو. جرّب Edge أو Chrome.',
  spy:n=>n+' يسجّل فيديو فيه صوتك.'
};
let G=null,V=null;const $=i=>document.getElementById(i),el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c);return e};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const svg=(p,x='')=>'<svg viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M24 5a7 7 0 0 1 7 7v11a7 7 0 0 1-14 0V12a7 7 0 0 1 7-7z" fill="'+p+'" stroke="#2b1438" stroke-width="3"/><path d="M11 23a13 13 0 0 0 26 0M24 36v7M16 43h16" stroke="#fff4e6" stroke-width="4"/>'+x+'</svg>',MIC=svg('#3ddc97'),NOMIC=svg('#cbb9c9','<path d="M8 7l32 34" stroke="#ff6f61" stroke-width="5"/>');

// ---------- voice ----------
let mic=null,asking=false,hush=!!load('sudasia-vhush',0);const muted=new Set(load('sudasia-vmute',[])),W=new WeakMap(),sinks=new Map();let who=new Map(),loud=new Set(),told=new Set();
const line=()=>V&&V.line?V.line():null,inParty=()=>!!G.net.room&&G.net.ready;
const mate=id=>G.net.mates.get(id),tagOf=id=>mate(id)?.k||id;
const st=w=>{let s=W.get(w);if(!s)W.set(w,s={on:0,rec:0,sup:false,slots:[null,null,null],tx:null,rx:null,sent:'',at:0,chain:Promise.resolve()});return s};
const say=(w,o)=>w.now({t:'v',...o});
// one agreement per friend, on the line that is already open: one place for each side's own voice, and three for the others'
async function offer(w,s){if(s.tx)return;const pc=w.c.peerConnection;if(!pc||pc.signalingState!=='stable')return;
  const l=[0,1,2,3].map(i=>pc.addTransceiver('audio',{direction:i?'sendonly':'sendrecv'}));s.tx=l.map(t=>t.sender);s.rx=[l[0].receiver];s.slots=[null,null,null];s.mids=l;
  for(const t of l)tune(t);await pc.setLocalDescription(await pc.createOffer());say(w,{k:'o',s:pc.localDescription.sdp,m:l.map(t=>t.mid)})}
function tune(t){try{const c=RTCRtpReceiver.getCapabilities('audio').codecs.filter(c=>/opus|telephone/.test(c.mimeType));if(c.length)t.setCodecPreferences(c)}catch(e){}}
function slim(s){for(const t of s.tx||[])try{const p=t.getParameters();if(p.encodings&&p.encodings[0]){p.encodings[0].maxBitrate=28000;t.setParameters(p).catch(()=>{})}}catch(e){}}
function hear(w,o){
  const s=st(w),pc=w.c.peerConnection,L=line();if(!L)return;
  if(o.k==='me'&&L.host){s.sup=true;s.on=o.on?1:0;s.rec=o.rec?1:0;beat()}
  else if(o.k==='st'&&!L.host){const l=new Map();if(Array.isArray(o.l))for(const q of o.l.slice(0,5))if(Array.isArray(q)&&typeof q[0]==='string')l.set(q[0],{on:q[1]?1:0,rec:q[2]?1:0,ok:q[3]?1:0});s.all=l;if(Array.isArray(o.m))s.slots=[0,1,2].map(i=>typeof o.m[i]==='string'?o.m[i]:null);beat()}
  else if(!pc||typeof o.s!=='string'||o.s.length>16000)return;
  else if(o.k==='o'&&!L.host&&Array.isArray(o.m))s.chain=s.chain.then(async()=>{await pc.setRemoteDescription({type:'offer',sdp:o.s});const l=o.m.slice(0,4).map(m=>pc.getTransceivers().find(t=>t.mid===m));if(l.some(t=>!t))return;l[0].direction='sendrecv';await pc.setLocalDescription(await pc.createAnswer());say(w,{k:'a',s:pc.localDescription.sdp});s.tx=[l[0].sender];s.rx=l.map(t=>t.receiver);slim(s);beat()}).catch(e=>console.warn('voice',e));
  else if(o.k==='a'&&L.host)s.chain=s.chain.then(async()=>{if(pc.signalingState!=='have-local-offer')return;await pc.setRemoteDescription({type:'answer',sdp:o.s});s.up=true;slim(s);beat()}).catch(e=>console.warn('voice',e))}
const put=(t,track)=>{if(t&&t.track!==track)t.replaceTrack(track).catch(()=>{})};
function sink(id,track){let q=sinks.get(id);if(q&&q.track===track)return q;if(q)cut(id);const a=new Audio();a.autoplay=true;a.setAttribute('playsinline','');const stream=new MediaStream([track]);a.srcObject=stream;a.muted=true;sinks.set(id,q={a,track,stream});film&&wireFriend(q,id);return q}
function cut(id){const q=sinks.get(id);if(!q)return;sinks.delete(id);q.node?.disconnect();q.a.pause();q.a.srcObject=null}
const silent=id=>hush||muted.has(tagOf(id));
function beat(){
  if(!G)return;const L=line(),now=Date.now(),my={on:mic?1:0,rec:film&&film.pick===2?1:0};const next=new Map(),live=new Map();
  if(!L||!G.net.room){for(const id of[...sinks.keys()])cut(id);who=next;if(!G.net.room){told.clear();if(mic&&!film){micOff(true);return}}return paint()} // while the friends find a new leader the microphone stays as it was
  if(L.host){const l=L.list.filter(([,w])=>!w.c.slow&&w.open);for(const[id,w]of L.list){const s=st(w);next.set(id,{on:s.on,rec:s.rec,ok:s.sup&&!w.c.slow?1:0})}
    const any=mic||l.some(([,w])=>st(w).on);
    for(const[id,w]of l){const s=st(w);if(!s.sup)continue;if(any&&!s.tx)s.chain=s.chain.then(()=>offer(w,s)).catch(e=>console.warn('voice',e));
      if(s.up){put(s.tx[0],mic);live.set(id,s.rx[0]);const want=l.filter(([j,x])=>j!==id&&st(x).on&&st(x).up).map(e=>e[0]);s.slots=s.slots.map(j=>want.includes(j)?j:null);for(const j of want)if(!s.slots.includes(j)){const i=s.slots.indexOf(null);if(i>=0)s.slots[i]=j}
        s.slots.forEach((j,i)=>put(s.tx[i+1],j?st(l.find(e=>e[0]===j)[1]).rx[0].track:null))}}
    for(const[id,w]of L.list){const s=st(w);if(!s.sup)continue;const o={k:'st',l:[[L.me,my.on,my.rec,1],...[...next].filter(e=>e[0]!==id).map(([j,q])=>[j,q.on,q.rec,q.ok])],m:s.slots},j=JSON.stringify(o);if(j!==s.sent||now-s.at>3000){s.sent=j;s.at=now;say(w,o)}}}
  else for(const[id,w]of L.list){const s=st(w);if(w.c.slow){next.set(id,{on:0,rec:0,ok:0});continue}const o={k:'me',...my},j=JSON.stringify(o);if(j!==s.sent||now-s.at>3000){s.sent=j;s.at=now;say(w,o)}
    for(const[j,q]of s.all||[])next.set(j,q);if(s.tx){put(s.tx[0],mic);live.set(id,s.rx[0]);s.slots.forEach((j,i)=>{if(j&&s.rx[i+1])live.set(j,s.rx[i+1])})}}
  for(const id of[...sinks.keys()])if(!live.has(id))cut(id);
  for(const[id,r]of live){const q=sink(id,r.track);q.r=r;q.a.muted=silent(id)||!next.get(id)?.on;if(q.a.paused)q.a.play().catch(()=>{});if(q.gain)q.gain.gain.value=q.a.muted?0:1}
  for(const[id,q]of next){if(q.rec&&!told.has(id)){told.add(id);if(mate(id))G.log(T.spy(mate(id).n))}if(!q.rec)told.delete(id)}
  const was=JSON.stringify([...who]);who=next;if(was!==JSON.stringify([...who])&&!$('teamp').hidden)G.drawTeam();paint()}
const level=r=>{try{const s=r.getSynchronizationSources?.()[0];return s&&Date.now()-(performance.timeOrigin+s.timestamp)<700?s.audioLevel||0:0}catch(e){return 0}};
function listen(){if(!G)return;const l=new Set();for(const[id,q]of sinks)if(!q.a.muted&&q.r&&level(q.r)>.012)l.add(id);if([...l].join()!==[...loud].join()){loud=l;paint()}}
function oops(e){const n=e&&e.name;return n==='NotAllowedError'||n==='SecurityError'?T.denied:n==='NotFoundError'||n==='OverconstrainedError'?T.none:T.busy}
function tell(t){G.log(t);if($('vmsg'))$('vmsg').textContent=t;if($('fmsg')&&!$('vidp').hidden)$('fmsg').textContent=t}
async function micOn(){
  if(mic||asking)return !!mic;if(!navigator.mediaDevices?.getUserMedia){tell(T.cant);return false}asking=true;
  try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}),t=s.getAudioTracks()[0];
    if(!G.net.room&&!film&&!filming){t.stop();return false} // the party ended while the browser was asking
    mic=t;t.onended=()=>{if(mic===t)micOff()};keep('sudasia-mic',1);if(film)wireMe();if(G.net.room)tell(G.touch()?T.logOn:T.logOnKey);beat();return true}
  catch(e){tell(oops(e));return false}finally{asking=false;paint()}}
function micOff(quiet){const t=mic;if(!t)return;mic=null;t.onended=null;t.stop();film?.me?.disconnect();if(film)film.me=null;if(!quiet)tell(T.logOff);beat()}
function micKey(){
  if(mic){micOff();return}if(!G.net.room){if(film&&film.pick)micOn();else G.log(T.noParty);return}
  if(line()&&!line().host&&line().list[0]?.[1].c.slow){tell(T.slow);return}
  if(!load('sudasia-mic',0)){G.openTeam();return} // the first time: read the rule, then press the button
  micOn()}

// ---------- film ----------
let film=null,filming=false,clip=null,pick=Math.min(2,Math.max(0,load('sudasia-film',0)|0));
const TYPES=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
const kind=()=>window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?TYPES.find(t=>MediaRecorder.isTypeSupported(t)):null;
function wireMe(){const f=film;if(!f||!f.pick||!mic)return;f.me?.disconnect();f.me=f.ac.createMediaStreamSource(new MediaStream([mic]));f.me.connect(f.to)}
function wireFriend(q,id){const f=film;if(!f||f.pick!==2)return;try{q.node=f.ac.createMediaStreamSource(q.stream);q.gain=f.ac.createGain();q.gain.gain.value=q.a.muted?0:1;q.node.connect(q.gain);q.gain.connect(f.to)}catch(e){}}
async function start(){
  if(film||filming)return;if(clip){openFilm();$('fmsg').textContent=T.drop;return}const type=kind(),[ac,out]=G.audio();if(!type||!ac){openFilm();$('fmsg').textContent=T.bad;return}
  filming=true;try{
    if(pick&&!mic&&!await micOn())return;
    const cv=G.cv,small=G.touch(),k=Math.min(1,(small?960:1280)/cv.width),c=el('canvas',{width:Math.round(cv.width*k/2)*2,height:Math.round(cv.height*k/2)*2}),g=c.getContext('2d',{alpha:false});g.fillRect(0,0,c.width,c.height);
    const to=ac.createMediaStreamDestination(),s=new MediaStream([...c.captureStream(30).getVideoTracks(),...to.stream.getAudioTracks()]),mr=new MediaRecorder(s,{mimeType:type,videoBitsPerSecond:small?3e6:5e6,audioBitsPerSecond:128000});
    const f=film={mr,c,g,ac,out,to,pick,parts:[],t:0,last:0,at:0,max:(small?5:10)*60,type:type.split(';')[0]};
    out.connect(to);wireMe();beat();if(f.pick===2)for(const[id,q]of sinks)wireFriend(q,id);
    mr.ondataavailable=e=>{if(e.data&&e.data.size)f.parts.push(e.data)};mr.onerror=()=>stop();mr.onstop=()=>done(f); // it starts with the first picture, so the film never opens on black
    G.log(G.touch()?T.started:T.startedKey)
  }catch(e){console.error(e);if(film){try{film.out.disconnect(film.to)}catch(x){}film=null}openFilm();$('fmsg').textContent=T.bad}finally{filming=false;if(!film&&!G.net.room)micOff(true);paint();drawFilm()}}
function stop(){const f=film;if(!f||f.ended)return;f.ended=true;try{f.mr.state==='inactive'?done(f):f.mr.stop()}catch(e){done(f)}}
function done(f){if(film!==f)return;film=null;try{f.out.disconnect(f.to)}catch(e){}f.me?.disconnect();for(const q of sinks.values()){q.node?.disconnect();q.node=q.gain=null}for(const t of f.mr.stream.getTracks())t.stop();if(!G.net.room)micOff(true);
  const b=new Blob(f.parts,{type:f.type});if(b.size>2000){const d=new Date(),n=v=>String(v).padStart(2,'0');clip={b,url:URL.createObjectURL(b),name:'survive-the-night-'+d.getFullYear()+'-'+n(d.getMonth()+1)+'-'+n(d.getDate())+'-'+n(d.getHours())+n(d.getMinutes())+(f.type==='video/mp4'?'.mp4':'.webm')}}
  beat();openFilm();$('fmsg').textContent=clip?(f.full?T.full+' ':'')+T.ready:f.last||f.t?T.bad:''}
// called right after each picture is drawn
function frame(){const f=film;if(!f||f.ended)return;const now=performance.now(),menu=G.mode()==='menu';if(menu){if(f.mr.state==='recording'){f.mr.pause();paint()}f.last=0;return}
  if(f.last){const d=now-f.last;if(d<29)return;f.t+=Math.min(d,1000)/1000}f.last=now;const a=G.cv,c=f.c,k=Math.min(c.width/a.width,c.height/a.height),w=a.width*k,h=a.height*k;if(w<c.width-1||h<c.height-1)f.g.fillRect(0,0,c.width,c.height);f.g.drawImage(a,(c.width-w)/2,(c.height-h)/2,w,h);if(f.mr.state==='paused'){f.mr.resume();paint()}else if(f.mr.state==='inactive'&&(f.n=(f.n||0)+1)>3){f.t=0;f.mr.start(1000);paint()}
  if((f.t|0)!==f.sec){f.sec=f.t|0;paint()}if(f.t>=f.max){f.full=true;stop()}}
const clock=t=>(t/60|0)+':'+String((t|0)%60).padStart(2,'0');
async function save(){const a=el('a',{href:clip.url,download:clip.name});document.body.append(a);a.click();a.remove();$('fmsg').textContent=T.saved}
async function share(){try{await navigator.share({files:[new File([clip.b],clip.name,{type:clip.b.type})]})}catch(e){}}
function openFilm(){if(G.mode()!=='menu')G.pause();$('vidp').hidden=false;$('fmsg').textContent='';drawFilm()}
function drawFilm(){if(!$('vidp')||$('vidp').hidden)return;const f=film&&!film.ended;$('fgo').textContent=f?T.stop:T.go;$('fgo').hidden=!!clip;$('fpick').hidden=!!(f||clip);[...$('fsnd').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pick)));$('fh').textContent=[T.h0,T.h1,T.h2][pick];if(f)$('fmsg').textContent=T.wait;
  const box=$('fclip');box.hidden=!clip;if(clip&&box.dataset.u!==clip.url){box.dataset.u=clip.url;const can=(()=>{try{return!!navigator.canShare?.({files:[new File([clip.b.slice(0,9)],clip.name,{type:clip.b.type})]})}catch(e){return false}})();
    box.replaceChildren(el('video',{src:clip.url,controls:true,playsInline:true}),el('div',{className:'line'},el('button',{className:'big',textContent:T.save,onclick:save}),...(can?[el('button',{textContent:T.share,onclick:share})]:[]),el('button',{textContent:T.del,onclick(){URL.revokeObjectURL(clip.url);clip=null;box.replaceChildren();box.dataset.u='';$('fmsg').textContent=T.gone;drawFilm()}})))}}

// ---------- what the player sees ----------
let shown='';
function paint(){if(!G)return;const party=inParty(),talk=[...loud].map(i=>mate(i)?.n).filter(Boolean),spies=[...who].filter(([i,q])=>q.rec&&mate(i)).map(([i])=>mate(i).n),f=film&&!film.ended,key=[party,!!mic,talk,spies,f&&film.sec,f&&film.mr.state,G.touch()].join('|');
  if(key!==shown){shown=key;const m=$('tkm'),r=$('tkr');m.hidden=!party&&!mic;m.innerHTML=mic?MIC:NOMIC;m.classList.toggle('on',!!mic);m.setAttribute('aria-label',mic?T.off:T.on);if(!G.touch())m.append(el('kbd',{textContent:'B'}));r.hidden=!f;if(f){r.textContent=T.rec+' '+clock(film.t);r.setAttribute('aria-label',T.stop)}
    $('tkw').replaceChildren(...spies.map(n=>el('p',{className:'spy',textContent:T.spy(n)})),...talk.map(n=>el('p',{textContent:n})))}
  const b=$('vmic');if(b){b.textContent=mic?T.off:T.on;b.setAttribute('aria-pressed',String(!!mic));$('vhush').textContent=hush?T.unhush:T.hush;$('vhush').setAttribute('aria-pressed',String(hush))}}
// the friend's row in the party page: what their microphone does, and the button that silences them
function row(m){const q=who.get(m.peer);if(!G||!q)return['',null];const k=tagOf(m.peer);return[' · '+(!q.ok?T.sNo:q.on?T.sOn:T.sOff),q.ok?[muted.has(k)?T.unmute:T.mute,()=>{muted.has(k)?muted.delete(k):muted.add(k);keep('sudasia-vmute',[...muted].slice(-60));beat();G.drawTeam()}]:null]}
function begin(g){
  G=g;V=null;(async()=>{try{V=await window.claude.use('room');V.onVoice=hear}catch(e){}})();
  document.head.append(el('style',{textContent:`#vidb::before,#vidx::before{content:'';display:inline-block;width:1.45em;height:1.45em;margin-inline-end:8px;vertical-align:-.38em;background:center/contain no-repeat}#vidb::before{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cg stroke='%232b1438' stroke-width='3' stroke-linejoin='round'%3E%3Cpath d='M32 20L44 12V36L32 28Z' fill='%23ffc93c'/%3E%3Crect x='4' y='11' width='29' height='26' rx='6' fill='%23ff6f61'/%3E%3C/g%3E%3Ccircle cx='18' cy='24' r='6' fill='%23fff4e6'/%3E%3C/svg%3E")}#vidx::before{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cg fill='%232b1438' stroke='%232b1438' stroke-width='5' stroke-linejoin='round' stroke-linecap='round'%3E%3Cpath d='M44 20H24V9L5 24L24 39V28H44Z'/%3E%3C/g%3E%3Cpath d='M44 20H24V9L5 24L24 39V28H44Z' fill='%23fff4e6'/%3E%3C/svg%3E")}#tk{position:absolute;left:16px;top:84px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;direction:ltr}.touch #tk{left:max(14px,env(safe-area-inset-left));top:70px}#tk button{pointer-events:auto;display:flex;align-items:center;gap:6px;min-height:0;height:42px;padding:0 10px;border-radius:21px;background:#3a1f3dc9;color:#fff;font-size:15px;box-shadow:none}#tk button[hidden]{display:none}#tk svg{width:26px;height:26px}#tk button.on{background:#0c6e66}#tk kbd{font-size:13px;padding:0 6px}#tkr{background:#b3202c!important;direction:rtl}.touch #tk button{min-width:48px;height:46px;justify-content:center}#tkw{direction:rtl;display:grid;gap:4px;justify-items:end}#tkw p{margin:0;background:#0c6e66;color:#fff;border-radius:12px;padding:3px 12px;font-size:15px;max-width:240px}#tkw .spy{background:#b3202c}#voi{background:#ffe3c2;border-radius:16px;padding:10px 14px;margin:10px 0}#voi p{margin:4px 0;font-size:15px}#voi button[aria-pressed=true]{background:#17a398;color:#fff}#vidp{z-index:4}#vidp .sheet{max-width:760px}#fsnd [aria-pressed=true]{background:#17a398;color:#fff}#fclip video{display:block;width:100%;max-height:max(120px,min(52vh,calc(100vh - 290px)));border-radius:16px;background:#000;margin:10px 0}#fmsg:not(:empty),#vmsg:not(:empty){background:var(--ink);color:#fff;border-radius:12px;padding:8px 14px}`}));
  $('hud').append(el('div',{id:'tk'},el('button',{id:'tkm',type:'button',hidden:true,onclick:micKey}),el('button',{id:'tkr',type:'button',hidden:true,onclick:stop}),el('div',{id:'tkw'})));
  $('mem').before(el('div',{id:'voi'},el('b',{textContent:T.mic}),el('p',{textContent:T.rule}),el('div',{className:'line'},el('button',{id:'vmic',type:'button',onclick(){if(mic)micOff();else if(line()&&!line().host&&line().list[0]?.[1].c.slow)tell(T.slow);else micOn()}}),el('button',{id:'vhush',type:'button',onclick(){hush=!hush;keep('sudasia-vhush',hush?1:0);beat()}})),el('p',{id:'vmsg',role:'status'})));
  const page=el('div',{id:'vidp',className:'panel',hidden:true},el('div',{className:'sheet'},el('header',{},el('h2',{textContent:T.filmT}),el('button',{id:'vidx',textContent:T.back,onclick(){$('vidp').hidden=true}})),el('p',{textContent:T.filmP}),el('p',{id:'fmsg',role:'status'}),
    el('div',{id:'fpick'},el('b',{textContent:T.snd}),el('div',{id:'fsnd',className:'pick'},...[T.s0,T.s1,T.s2].map((t,i)=>el('button',{textContent:t,onclick(){pick=i;keep('sudasia-film',i);drawFilm()}}))),el('p',{id:'fh'}),el('p',{textContent:T.limit(G.touch()?5:10)})),
    el('button',{id:'fgo',className:'big',async onclick(){if(film)stop();else{await start();if(film){$('vidp').hidden=true;G.play()}}}}),el('div',{id:'fclip',hidden:true})));$('teamp').before(page);
  $('btns').append(el('button',{id:'vidb',textContent:T.film,onclick:openFilm}));
  const keys=$('keysd');if(keys)for(const[k,t]of[['B',T.key1],['K',T.key2]])keys.append(el('div',{},el('dt',{},el('kbd',{textContent:k})),el('dd',{textContent:t})));
  addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||G.mode()!=='play'||e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(e.code==='KeyB')micKey();else if(e.code==='KeyK')film?stop():start()});
  addEventListener('beforeunload',e=>{if(film||clip)e.preventDefault()});addEventListener('pagehide',()=>mic?.stop());
  setInterval(beat,600);setInterval(listen,150);paint()}
return{begin,frame,row,get mic(){return mic},get film(){return film},get clip(){return clip},get who(){return who},get loud(){return loud},get sinks(){return sinks},line,micOn,micOff,start,stop,set pick(v){pick=v},texts:T}})();
