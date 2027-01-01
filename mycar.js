'use strict';
// ---------- "My own car" ----------
// A player opens a car file (.glb) from their own device. It is made light here, in the browser, and kept in this browser only
// (IndexedDB). Nothing is sent anywhere: friends only get an 8-letter mark of the shape, and see the car if they opened the same one.
const MYCAR=(()=>{
const C={list:[],cur:'',saved:true},recs=new Map(),built=new Map(),going=new Set();
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
try{C.cur=localStorage.getItem('sudasia-mycar')||''}catch(e){}
// ---------- Keeping the cars ----------
let dbp=null;const db=()=>dbp||(dbp=new Promise((y,n)=>{const r=indexedDB.open('sudasia-cars',1);r.onupgradeneeded=()=>{r.result.createObjectStore('meta',{keyPath:'id'});r.result.createObjectStore('data',{keyPath:'id'})};r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error);r.onblocked=()=>n(Error('blocked'))}));
const ask=async(mode,f)=>{const d=await db();return new Promise((y,n)=>{const t=d.transaction(['meta','data'],mode),r=f(t.objectStore('meta'),t.objectStore('data'));t.oncomplete=()=>y(r&&r.result);t.onerror=t.onabort=()=>n(t.error||Error('db'))})};
const metaOf=r=>({id:r.id,name:r.name,flip:r.flip});
C.ready=(async()=>{try{C.list=await ask('readonly',m=>m.getAll())||[]}catch(e){C.saved=false}if(!C.list.some(c=>c.id===C.cur))C.cur=C.list[0]?.id||''})();
C.pick=id=>{C.cur=id;put('sudasia-mycar',id)};
// ---------- Cars that come with the game, packed in the same shape (tools: pack-car) ----------
C.ship={};const bad=new Map();
C.bytes=async u=>{const r=await fetch('real/'+u+(window.REAL_RAW?'':'.json'));if(!r.ok)throw Error(u);if(window.REAL_RAW)return new Uint8Array(await r.arrayBuffer());const t=atob((await r.json()).b64),d=new Uint8Array(t.length);for(let i=0;i<t.length;i++)d[i]=t.charCodeAt(i);return d};
async function open9(f){if(typeof MeshoptDecoder==='undefined')await script('meshopt_decoder.js');await MeshoptDecoder.ready;const d=await C.bytes('cast/'+f+'.car'),v=new DataView(d.buffer,d.byteOffset),n=v.getUint32(0,true),r=JSON.parse(new TextDecoder().decode(d.subarray(4,4+n))),at=([o,l])=>d.subarray(4+n+o,4+n+o+l),
 un=(q,T,k)=>{const o=new Uint8Array(q[2]*q[3]);MeshoptDecoder.decodeGltfBuffer(o,q[2],q[3],at(q),q[4]);const a=new T(o.buffer),z=q[3]/a.BYTES_PER_ELEMENT;if(z===k)return a;const b=new T(q[2]*k);for(let i=0;i<q[2];i++)for(let e=0;e<k;e++)b[i*k+e]=a[i*z+e];return b};
 for(const p of r.parts){const P=un(p.P,Int16Array,3);p.P=Float32Array.from(P,x=>x/3e4);p.N=un(p.N,p.n8?Int8Array:Int16Array,3);if(p.U)p.U=un(p.U,Float32Array,2);if(p.C)p.C=un(p.C,Uint16Array,3);p.I=un(p.I,p.P.length/3>65535?Uint32Array:Uint16Array,1)}
 r.texs=r.texs.map(t=>t&&new Blob([at(t)],{type:t[2]}));return r}
// true: ready to draw. Starts loading when this device has the car
C.has=id=>{if(!id)return false;if(built.has(id))return true;if(!going.has(id)&&(C.list.some(c=>c.id===id)||C.ship[id]&&!(bad.get(id)>Date.now()))){going.add(id);(async()=>{try{let r=recs.get(id)||C.ship[id]&&{...await open9(C.ship[id]),id};if(!r){r=await ask('readonly',(m,d)=>d.get(id));if(!r)throw Error('gone')}await build(r);going.delete(id)}catch(e){console.error(e);if(C.ship[id]){bad.set(id,Date.now()+2e4);going.delete(id)}}})()}return false};
C.wait=id=>(C.list.some(c=>c.id===id)||!!C.ship[id]&&!bad.has(id))&&!built.has(id);
C.remove=async id=>{C.list=C.list.filter(c=>c.id!==id);recs.delete(id);going.delete(id);const b=built.get(id);built.delete(id);if(b){for(const p of b.parts)p.g.dispose();b.texs.forEach(t=>t.dispose())}if(C.cur===id)C.pick(C.list[0]?.id||'');try{await ask('readwrite',(m,d)=>{m.delete(id);d.delete(id)})}catch(e){}};
C.flip=async id=>{const b=built.get(id),l=C.list.find(c=>c.id===id);if(!b||!l)return;b.flip=l.flip=b.flip?0:1;b.rev++;try{await ask('readwrite',(m,d)=>{m.put({...l});const q=d.get(id);q.onsuccess=()=>{if(q.result)d.put({...q.result,flip:l.flip})}})}catch(e){}};
C.rev=id=>built.get(id)?.rev||0;
// ---------- Reading a file ----------
const say=m=>Object.assign(Error(m),{told:m}),rest=()=>new Promise(y=>setTimeout(y)),clampN=(v,a,b)=>v<a?a:v>b?b:v;
const script=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src='real/'+u;s.onload=y;s.onerror=()=>n(say('لم أستطع تنزيل أداة التجهيز. تأكد من الإنترنت ثم حاول مرة ثانية.'));document.head.append(s)});
async function tools(){if(!THREE.GLTFLoader)await script('GLTFLoader.js');if(typeof MeshoptDecoder==='undefined')await script('meshopt_decoder.js');if(typeof MeshoptSimplifier==='undefined')await script('meshopt_simplifier.js');await MeshoptDecoder.ready;await MeshoptSimplifier.ready}
// same numbers -> same place. a: n rows of k whole numbers
function weld(a,n,k){let z=16;while(z<n*2)z*=2;const t=new Int32Array(z).fill(-1),id=new Uint32Array(n),first=[];for(let i=0;i<n;i++){let h=2166136261;for(let e=0;e<k;e++){h=Math.imul(h^a[i*k+e],16777619);h^=h>>>13}h=Math.imul(h^h>>>15,0x5bd1e995);let s=(h^h>>>13)&z-1;for(;;){const j=t[s];if(j<0){t[s]=first.length;id[i]=first.length;first.push(i);break}const f=first[j];let e=0;while(e<k&&a[f*k+e]===a[i*k+e])e++;if(e===k){id[i]=j;break}s=s+1&z-1}}return{id,first}}
const Q=3e4,cells=(P,n)=>{const a=new Int32Array(n*3);for(let i=0;i<n*3;i++)a[i]=Math.round(P[i]*Q);return a};
// normals: soft, but sharp at edges over 40 degrees
function crease(P){const n=P.length/3,N=new Float32Array(n*3),{id,first}=weld(cells(P,n),n,3),F=new Float32Array(n),A=new Float32Array(n/3),at=new Uint32Array(first.length+1);for(let i=0;i<n;i+=3){const a=i*3,ux=P[a+3]-P[a],uy=P[a+4]-P[a+1],uz=P[a+5]-P[a+2],wx=P[a+6]-P[a],wy=P[a+7]-P[a+1],wz=P[a+8]-P[a+2],x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx,r=Math.hypot(x,y,z)||1e-20;F[i]=x/r;F[i+1]=y/r;F[i+2]=z/r;A[i/3]=r}
 for(let i=0;i<n;i++)at[id[i]+1]++;for(let i=0;i<first.length;i++)at[i+1]+=at[i];const c=at.slice(),L=new Uint32Array(n);for(let i=0;i<n;i++)L[c[id[i]]++]=i-i%3;
 for(let i=0;i<n;i++){const f=i-i%3;let x=0,y=0,z=0;for(let j=at[id[i]];j<at[id[i]+1];j++){const q=L[j];if(F[q]*F[f]+F[q+1]*F[f+1]+F[q+2]*F[f+2]>.766){const w=A[q/3];x+=F[q]*w;y+=F[q+1]*w;z+=F[q+2]*w}}const r=Math.hypot(x,y,z)||1;N[i*3]=x/r;N[i*3+1]=y/r;N[i*3+2]=z/r}return N}
// fewer triangles. T: {P,N,U} with three corners for each triangle
function thin(T,goal,err){const n=T.P.length/3;if(n/3<=goal)return T;const k=T.U?5:3,a=new Int32Array(n*k);for(let i=0;i<n;i++){for(let e=0;e<3;e++)a[i*k+e]=Math.round(T.P[i*3+e]*Q);if(T.U){a[i*k+3]=Math.round(T.U[i*2]*2e3);a[i*k+4]=Math.round(T.U[i*2+1]*2e3)}}
 const{id,first}=weld(a,n,k),V=new Float32Array(first.length*3),I=[];first.forEach((f,i)=>{V[i*3]=T.P[f*3];V[i*3+1]=T.P[f*3+1];V[i*3+2]=T.P[f*3+2]});for(let i=0;i<n;i+=3){const x=id[i],y=id[i+1],z=id[i+2];if(x!==y&&x!==z&&y!==z)I.push(x,y,z)}if(!I.length)return{P:new Float32Array(0),N:new Float32Array(0),U:T.U&&new Float32Array(0)};
 const[J]=MeshoptSimplifier.simplify(new Uint32Array(I),V,3,Math.max(1,Math.floor(goal))*3,err,['Prune']),P=new Float32Array(J.length*3),U=T.U?new Float32Array(J.length*2):null;for(let i=0;i<J.length;i++){const f=first[J[i]];for(let e=0;e<3;e++)P[i*3+e]=T.P[f*3+e];if(U){U[i*2]=T.U[f*2];U[i*2+1]=T.U[f*2+1]}}return{P,N:crease(P),U}}
const toS=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055,toL=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
function picture(t,S){const i=t&&t.image;if(!i)return null;const w0=i.naturalWidth||i.width,h0=i.naturalHeight||i.height;if(!w0)return null;const s=Math.min(1,S/Math.max(w0,h0)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w0*s));c.height=Math.max(1,Math.round(h0*s));const g=c.getContext('2d',{willReadFrequently:S<300});g.drawImage(i,0,0,c.width,c.height);return c}
const NAME={win:/glass|window|windshield|windscreen|vidro|vitre|cristal/i,lamp:/light|lamp|led|farol|stop|brake|turn|signal/i,paint:/paint|car_?body|body_?colou?r|carros|pintura|kuzov|lack|livery|exterior|^body/i,not:/tire|tyre|rubber|wheel|rim|interior|seat|leather|black|dark|glass|window|chrome|plastic|under|carbon|shadow/i,
 front:/front|head_?li|headlamp|hood|bonnet|grill|windshield|windscreen|wiper|steering|engine/i,back:/rear|tail|trunk|boot|exhaust|brake_?li|back|muffler/i};
async function convert(buf,name,tell){
 const h=new Uint8Array(buf.slice(0,4));if(String.fromCharCode(...h)!=='glTF')throw say('هذا الملف ليس ملف سيارة بصيغة GLB. في صفحة السيارة اضغط Download 3D Model ثم اختر GLB.');
 tell('أنزّل أداة التجهيز…');await tools();tell('أفتح الملف…');await rest();
 const gl=new THREE.GLTFLoader();gl.setMeshoptDecoder(MeshoptDecoder);let sc;try{sc=(await new Promise((y,n)=>gl.parse(buf,'',y,n))).scene}catch(e){console.error(e);throw say('لم أستطع فتح هذا الملف. نزّل السيارة من صفحتها مرة ثانية بصيغة GLB ثم حاول.')}
 sc.updateMatrixWorld(true);const S=[],v=new THREE.Vector3(),nm=new THREE.Matrix3();let tris=0;
 const objs=[];sc.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position)objs.push(o)});
 for(let oi=0;oi<objs.length;oi++){const o=objs[oi],g=o.geometry,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,n=p.count,P=new Float32Array(n*3),N=new Float32Array(n*3),U=u?new Float32Array(n*2):null;if(!n)continue;
  const sc1=a=>{const A=a.isInterleavedBufferAttribute?a.data.array:a.array;return!a.normalized?1:A instanceof Int8Array?127:A instanceof Uint8Array?255:A instanceof Int16Array?32767:A instanceof Uint16Array?65535:1},sp=sc1(p),su=u?sc1(u):1;nm.getNormalMatrix(o.matrixWorld);if(o.isSkinnedMesh)o.skeleton.update();
  for(let i=0;i<n;i++){if(o.isSkinnedMesh&&sp===1)o.boneTransform(i,v);else v.set(p.getX(i)/sp,p.getY(i)/sp,p.getZ(i)/sp);v.applyMatrix4(o.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;if(q){v.set(q.getX(i),q.getY(i),q.getZ(i)).applyMatrix3(nm).normalize();N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z}if(u){U[i*2]=u.getX(i)/su;U[i*2+1]=u.getY(i)/su}}
  let I;if(g.index){I=new Uint32Array(g.index.count);for(let i=0;i<I.length;i++)I[i]=g.index.getX(i)}else I=Uint32Array.from({length:n-n%3},(_,i)=>i);if(o.matrixWorld.determinant()<0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}
  tris+=I.length/3;if(tris>6e6)throw say('هذه السيارة ثقيلة جدًا على المتصفح. اختر ملفًا أصغر.');const m=[].concat(o.material)[0];S.push({P,N,U:m.map?U:null,I,m,name:(o.name||'')+' '+(o.parent?.name||'')+' '+(m.name||'')});if(oi%12===0){tell('أقرأ السيارة… '+Math.round(oi/objs.length*100)+'%');await rest()}}
 if(tris<100)throw say('لم أجد سيارة في هذا الملف.');
 // a floor or a stage around the car is not part of it
 const size=L=>{const a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];for(const s of L){if(!s.b){const c=[1/0,1/0,1/0],d=[-1/0,-1/0,-1/0];for(let i=0;i<s.I.length;i++)for(let e=0;e<3;e++){const x=s.P[s.I[i]*3+e];if(x<c[e])c[e]=x;if(x>d[e])d[e]=x}s.b=[c,d]}for(let e=0;e<3;e++){a[e]=Math.min(a[e],s.b[0][e]);b[e]=Math.max(b[e],s.b[1][e])}}return[a,b,b.map((x,e)=>x-a[e])]};
 let L=S,B=size(L);for(let t=0;t<4&&L.length>1;t++){const big=L.reduce((x,s)=>{const w=i=>(i.b[1][0]-i.b[0][0])*(i.b[1][2]-i.b[0][2]);return w(s)>w(x)?s:x}),R=L.filter(s=>s!==big),D=size(R);if(big.I.length/3<tris*.02&&D[2][0]*D[2][2]<B[2][0]*B[2][2]*.8){L=R;B=D}else break}
 const side=B[2][0]>B[2][2],len=side?B[2][0]:B[2][2],K=1/len,mid=[(B[0][0]+B[1][0])/2,B[0][1],(B[0][2]+B[1][2])/2];let wd=(side?B[2][2]:B[2][0])*K,hg=B[2][1]*K;
 if(hg>.95||wd<.12||hg<.08)throw say('شكل هذا الملف لا يشبه سيارة واحدة. جرّب ملفًا فيه سيارة فقط.');
 for(const s of L){const t=a=>{for(let i=0;i<a.length;i+=3){const x=a[i],z=a[i+2];if(side){a[i]=-z;a[i+2]=x}}};for(let i=0;i<s.P.length;i+=3)for(let e=0;e<3;e++)s.P[i+e]=(s.P[i+e]-mid[e])*K;t(s.P);t(s.N)}
 // the mark: the same for every download of the same model, with big or small pictures
 const id=(()=>{let x=2166136261;for(const k of[Math.round(tris),S.length,Math.round(wd*400),Math.round(hg*400)])for(let i=0;i<4;i++)x=Math.imul(x^(k>>>i*8&255),16777619);let y=Math.imul(x^tris,0x5bd1e995);y^=y>>>15;return(x>>>0).toString(16).padStart(8,'0').slice(0,4)+(y>>>0).toString(16).padStart(8,'0').slice(0,4)})();
 // loose pieces
 tell('أفصل العجلات والزجاج…');await rest();
 const M=new Map(),inf=m=>{let q=M.get(m);if(q)return q;const t=m.map&&picture(m.map,256),sg=m.glossiness!==undefined&&m.isGLTFSpecularGlossinessMaterial;q={nm:m.name||'',c:m.color?[m.color.r,m.color.g,m.color.b]:[.6,.6,.6],a:Math.min(m.transparent?m.opacity:1,m.transmission>.4?.3:1),bl:m.transparent||m.alphaTest>0,see:!!m.transparent||m.transmission>.4,r:sg?1-m.glossiness:m.roughness??.6,me:sg?0:m.metalness??0,map:t?m.map:null,px:t&&t.getContext('2d').getImageData(0,0,t.width,t.height),em:m.emissive&&!m.emissiveMap?[m.emissive.r,m.emissive.g,m.emissive.b]:[0,0,0],area:0};if(t){const tt=m.map;q.tf=[tt.repeat.x,tt.repeat.y,tt.offset.x,tt.offset.y]}M.set(m,q);return q};
 const px=(q,u,v)=>{const D=q.px,f=x=>((x%1)+1)%1,i=(Math.min(D.height-1,f(v)*D.height|0)*D.width+Math.min(D.width-1,f(u)*D.width|0))*4;return[toL(D.data[i]/255),toL(D.data[i+1]/255),toL(D.data[i+2]/255),D.data[i+3]/255]};
 const PC=[];for(const s of L){const q=inf(s.m),n=s.P.length/3;if(q.tf&&s.U)for(let i=0;i<s.U.length;i+=2){s.U[i]=s.U[i]*q.tf[0]+q.tf[2];s.U[i+1]=s.U[i+1]*q.tf[1]+q.tf[3]}
  const{id:w,first}=weld(Int32Array.from(s.P,x=>Math.round(x*2e4)),n,3),f=Uint32Array.from(first,(_,i)=>i),find=x=>{while(f[x]!==x)x=f[x]=f[f[x]];return x};for(let i=0;i<s.I.length;i+=3){f[find(w[s.I[i]])]=find(w[s.I[i+1]]);f[find(w[s.I[i]])]=find(w[s.I[i+2]])}
  const G=new Map();for(let i=0;i<s.I.length;i+=3){const r=find(w[s.I[i]]);let p=G.get(r);if(!p)G.set(r,p={s,q,t:[],lo:[9,9,9],hi:[-9,-9,-9]});p.t.push(i);for(let j=0;j<3;j++)for(let e=0;e<3;e++){const x=s.P[s.I[i+j]*3+e];if(x<p.lo[e])p.lo[e]=x;if(x>p.hi[e])p.hi[e]=x}}for(const p of G.values()){p.mid=p.lo.map((x,e)=>(x+p.hi[e])/2);PC.push(p)}}
 await rest();
 // wheels: round things that stand on the ground
 const rd=PC.filter(c=>c.lo[1]<.025&&c.hi[1]>.09&&c.hi[1]<.22&&Math.abs(c.mid[0])>.1&&c.hi[0]-c.lo[0]<.14&&Math.abs((c.hi[2]-c.lo[2])/(c.hi[1]-c.lo[1])-1)<.15),near=(c,i)=>(c.mid[2]<0?0:2)+(c.mid[0]<0?0:1)===i;
 const wheel=(b,z)=>({x:b.mid[0],y:b.mid[1],z:b.mid[2],r:(b.hi[1]-b.lo[1])/2,w:b.hi[0]-b.lo[0],x0:Math.min(...z.map(c=>Math.min(Math.abs(c.lo[0]),Math.abs(c.hi[0]))))});
 const W=[0,1,2,3].map(i=>{const l=rd.filter(c=>near(c,i)).sort((a,b)=>b.hi[1]-a.hi[1]);if(!l.length)return null;const b=l[0],z=l.filter(c=>Math.abs(c.mid[2]-b.mid[2])<.03);return wheel(b,z)});
 // a wheel that is turned to the side is not round from here: look for one as tall as the wheel on the other end
 for(const i of[0,1,2,3])if(!W[i]&&W[i^2]){const o=W[i^2],b=PC.filter(c=>near(c,i)&&c.lo[1]<.025&&Math.abs((c.hi[1]-c.lo[1])/2/o.r-1)<.12&&c.hi[0]-c.lo[0]<.2&&c.hi[2]-c.lo[2]<.24&&Math.abs(c.mid[2])>.15).sort((a,b)=>b.t.length-a.t.length)[0];if(b)W[i]={...wheel(b,[b]),turned:1}}
 const spin=W.every(Boolean)&&Math.abs(W[0].z-W[1].z)<.05&&Math.abs(W[2].z-W[3].z)<.05;
 // colour of each piece and what it is made of
 const G={},add=(part,k,c,col)=>((G[part]??={})[k]??=[]).push({c,col});const area=c=>{let a=0;const{P,I}=c.s;for(const i of c.t){const x=I[i]*3,y=I[i+1]*3,z=I[i+2]*3;a+=Math.hypot((P[y+1]-P[x+1])*(P[z+2]-P[x+2])-(P[y+2]-P[x+2])*(P[z+1]-P[x+1]),(P[y+2]-P[x+2])*(P[z]-P[x])-(P[y]-P[x])*(P[z+2]-P[x+2]),(P[y]-P[x])*(P[z+1]-P[x+1])-(P[y+1]-P[x+1])*(P[z]-P[x]))/2}return a};
 let fr=0,redF=0,redB=0,cab=0,cabn=0;const rows=[];for(const c of PC){const{q,s}=c,n=c.t.length;if(n<2&&!q.px)continue;const a=c.a=area(c);let part='body';
  if(spin){const i=(c.mid[2]<0?0:2)+(c.mid[0]<0?0:1),w=W[i],lim=w.r*(w.turned||w.w>W[i^2].w*1.3?1.16:1.03);if(c.lo[0]*c.hi[0]>0&&Math.min(Math.abs(c.lo[0]),Math.abs(c.hi[0]))>w.x0-.03&&Math.abs(c.mid[2]-w.z)<w.r){let far=0;for(const t of c.t)for(let j=0;j<3;j++){const k=s.I[t+j]*3;far=Math.max(far,Math.hypot(s.P[k+1]-w.y,s.P[k+2]-w.z))}if(far<lim)part='w'+i}}
  let col=q.c.slice(),al=q.a,vary=0;if(q.px&&s.U){const m=[0,0,0,0],m2=[0,0,0];let k=0;const st=Math.max(1,Math.floor(n/60));for(let i=0;i<n;i+=st){const[x,y,z]=[0,1,2].map(j=>s.I[c.t[i]+j]*2);for(const[u,w]of[[(s.U[x]+s.U[y]+s.U[z])/3,(s.U[x+1]+s.U[y+1]+s.U[z+1])/3],[s.U[x],s.U[x+1]]]){const o=px(q,u,w);for(let e=0;e<4;e++)m[e]+=o[e];for(let e=0;e<3;e++)m2[e]+=o[e]*o[e];k++}}for(let e=0;e<3;e++){vary=Math.max(vary,Math.sqrt(Math.max(0,m2[e]/k-(m[e]/k)**2)));col[e]=m[e]/k*q.c[e]}if(q.bl)al*=m[3]/k}
  const red=col[0]>.1&&col[0]>col[1]*3&&col[0]>col[2]*3,mx=Math.max(...col),mn=Math.min(...col),lamp=NAME.lamp.test(s.name);let k;
  if(q.see&&al<.5&&lamp&&!red)k='clear';else if(q.see&&al<.75&&!red&&mx-mn<.25&&!(vary>.05)&&!(lamp&&a<.02))k='glass';else if(NAME.win.test(s.name)&&!lamp&&q.see&&mx<.3)k='glass';else if(vary>.045||q.bl&&q.px&&al<.9)k='T';else k=q.me>.55&&q.r<.45?'metal':q.r<.35?'shiny':'solid';if(k==='metal'&&mx>.25&&mx-mn<.35&&!red){const g=(mx+mn)/2;col=col.map(x=>g+(x-g)*.25)}if(Math.max(...q.em)>.05)col=col.map((x,e)=>Math.min(1,x+q.em[e]*.7));
  rows.push({c,part,k,col,red});const z=c.mid[2];if(part==='body'){if(c.hi[2]-c.lo[2]<.5&&Math.abs(z)>.1){if(NAME.front.test(s.name))fr-=a*Math.sign(z);if(NAME.back.test(s.name))fr+=a*Math.sign(z)}if(red&&Math.abs(z)>.35&&c.hi[2]-c.lo[2]<.3)z<0?redF+=a:redB+=a;
   for(const t of c.t){const i=s.I[t]*3;if(s.P[i+1]>hg*.86){cab+=s.P[i+2];cabn++}}
   if(k!=='glass'&&k!=='clear'&&!red){let o=0;const st=Math.max(1,Math.floor(n/80));let cn=0;for(let i=0;i<n;i+=st){const j=s.I[c.t[i]]*3;cn++;if(Math.abs(s.P[j])>wd*.36||s.P[j+1]>hg*.55)o++}q.area+=a*o/cn}}}
 const flip=(Math.sign(fr)*2+(Math.max(redF,redB)>Math.min(redF,redB)*1.3?Math.sign(redB-redF)*1.5:0)+Math.sign(cabn?cab/cabn:0))<0?1:0;
 let pm=null,ps=0;for(const[,q]of M){const k=q.area*(NAME.paint.test(q.nm)?4:1)*(NAME.not.test(q.nm)?.12:1);if(k>ps){ps=k;pm=q}}
 // the biggest pictures stay, the others become plain colours
 const ar=new Map();for(const r of rows)if(r.k==='T')ar.set(r.c.q.map,(ar.get(r.c.q.map)||0)+r.c.a);const keep=[...ar].sort((a,b)=>b[1]-a[1]).slice(0,8).map(e=>e[0]);
 for(const r of rows){let k=r.k;const q=r.c.q;if(k==='T'){const i=keep.indexOf(q.map);k=i<0?q.me>.55?'metal':'solid':'T'+i+(q.bl?'b':'')+(q.me>.55&&q.r<.6?'m':'')+(q.c.every(x=>x>.9)?'':'|'+q.c.map(x=>x.toFixed(2)))}if(q===pm&&k!=='glass'&&k!=='clear'&&k[0]!=='T'&&!r.red)k='paint';add(r.part,k,r.c,r.col.map(x=>Math.round(Math.max(k==='metal'?.03:.012,x)*24)/24||x))}
 // front wheels that are turned to the side: take the straight back ones
 const turned=spin&&[0,1,2,3].filter(i=>W[i].turned||W[i].w>W[i^2].w*1.3),rec={id,name,v:1,flip,L:0,w:wd,h:hg,parts:[],texs:[],wheels:spin?W.map(w=>[w.x,w.y,w.z]):null,paint:[.5,.5,.5]};
 {let l=len;if(l>300)l/=100;if(!(l>3&&l<8))l=4.9;rec.L=l*1.05}
 {let r=0;for(const c of PC)for(const t of c.t){const i=c.s.I[t]*3,P=c.s.P;if(Math.abs(P[i])<.12&&Math.abs(P[i+2])<.2)r=Math.max(r,P[i+1])}rec.roof=r||hg}
 // ---- lighter
 const TRI=C.tri||(matchMedia('(pointer:coarse)').matches?26000:46000),gather=(l,dx)=>{let n=0;for(const r of l)n+=r.c.t.length;const P=new Float32Array(n*9),N=new Float32Array(n*9),uv=l.every(r=>r.c.s.U),U=uv?new Float32Array(n*6):null;let o=0;for(const{c}of l)for(const t of c.t)for(let j=0;j<3;j++,o++){const i=c.s.I[t+j];for(let e=0;e<3;e++){P[o*3+e]=c.s.P[i*3+e]-dx[e];N[o*3+e]=c.s.N[i*3+e]}if(uv){U[o*2]=c.s.U[i*2];U[o*2+1]=c.s.U[i*2+1]}}return{P,N,U}};
 const cnt=l=>l.reduce((a,r)=>a+r.c.t.length,0);let done=0;const jobs=Object.keys(G).filter(p=>!(turned&&p[0]==='w'&&turned.includes(+p[1])&&!turned.includes(+p[1]^2)));
 for(const part of jobs){const body=part==='body',E=Object.entries(G[part]),wt=([k,l])=>cnt(l)*(!body?1:k==='paint'?.5:k==='glass'?.35:k==='clear'?.1:k[0]==='T'?.16:.13),ws=E.reduce((a,e)=>a+wt(e),0),goal=body?TRI-9000:2200,o0=body?[0,0,0]:rec.wheels[+part[1]];
  for(const e of E){const[k,l]=e,g=Math.max(40,goal*wt(e)/ws),tx=k[0]==='T',vc=/solid|shiny|metal/.test(k),err=k==='paint'?.0012:body?.008:.02,out=[];
   if(vc){const by=new Map();for(const r of l){const h=r.col+'';by.has(h)?by.get(h).push(r):by.set(h,[r])}const all=cnt(l);for(const R of by.values())out.push([thin({...gather(R,o0),U:null},Math.max(8,g*cnt(R)/all),err*1.5),R[0].col])}else{const T=gather(l,o0);if(!tx)T.U=null;out.push([thin(T,g,err),null])}
   if(k==='paint'){const s=[0,0,0];let n=0;for(const r of l){n+=r.c.a;for(let j=0;j<3;j++)s[j]+=r.col[j]*r.c.a}rec.paint=s.map(x=>x/(n||1));rec.pr=[pm.r,pm.me]}
   let n=0;for(const[T]of out)n+=T.P.length/3;if(!n)continue;const P=new Float32Array(n*3),N=new Int8Array(n*3),U=tx?new Float32Array(n*2):null,Cc=vc?new Uint16Array(n*3):null;let o=0;for(const[T,c]of out){P.set(T.P,o*3);for(let i=0;i<T.N.length;i++)N[o*3+i]=Math.round(clampN(T.N[i],-1,1)*127);if(U&&T.U)U.set(T.U,o*2);if(Cc)for(let i=0;i<T.P.length;i++)Cc[o*3+i]=Math.round(clampN(c[i%3],0,1)*65535);o+=T.P.length/3}
   const wk=3+3+(U?2:0)+(Cc?3:0),a=new Int32Array(n*wk);for(let i=0;i<n;i++){let j=i*wk;for(let x=0;x<3;x++){a[j++]=Math.round(P[i*3+x]*1e5);a[j++]=N[i*3+x]>>2}if(U){a[j++]=Math.round(U[i*2]*4e3);a[j++]=Math.round(U[i*2+1]*4e3)}if(Cc)for(let x=0;x<3;x++)a[j++]=Cc[i*3+x]}
   const{id:ix,first:f}=weld(a,n,wk),pk=(A,Z,T)=>{const r=new T(f.length*Z);f.forEach((q,i)=>{for(let x=0;x<Z;x++)r[i*Z+x]=A[q*Z+x]});return r};rec.parts.push({part,k,P:pk(P,3,Float32Array),N:pk(N,3,Int8Array),U:U&&pk(U,2,Float32Array),C:Cc&&pk(Cc,3,Uint16Array),I:f.length<65536?Uint16Array.from(ix):ix})
   }tell('أخفّف السيارة… '+Math.round(++done/jobs.length*100)+'%');await rest()}
 if(turned)for(const i of turned)if(!turned.includes(i^2))for(const p of rec.parts.filter(p=>p.part==='w'+(i^2)))rec.parts.push({...p,part:'w'+i});
 const used=new Set(rec.parts.filter(p=>p.k[0]==='T').map(p=>parseInt(p.k.slice(1))));for(let i=0;i<keep.length;i++){if(!used.has(i)){rec.texs.push(null);continue}const c=picture(keep[i],512),al=rec.parts.some(p=>p.k.startsWith('T'+i+'b'));rec.texs.push(await new Promise(y=>c.toBlob(y,al?'image/png':'image/jpeg',.86)))}
 rec.tris=rec.parts.reduce((a,p)=>a+p.I.length/3,0);rec.from=Math.round(tris);for(const[m]of M)for(const k of['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'])m[k]?.image?.close?.();return rec}
// ---------- Drawing ----------
const KS={solid:[.05,.6],shiny:[.3,.25],metal:[.75,.28]};let srgb=()=>false,adapt=m=>m,glassM=null,clearM=null;
C.use=o=>{srgb=o.srgb;if(o.adapt)adapt=o.adapt};
const shade=(r,g,b)=>srgb()?new THREE.Color(r,g,b):new THREE.Color(toS(r),toS(g),toS(b));
async function build(r){if(built.has(r.id))return built.get(r.id);const s=srgb(),texs=[];for(const b of r.texs){if(!b){texs.push(null);continue}const t=new THREE.Texture(await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=s?THREE.sRGBEncoding:THREE.LinearEncoding;t.anisotropy=4;t.needsUpdate=true;texs.push(t)}
 if(!glassM)glassM=adapt(new THREE.MeshStandardMaterial({color:0x0c1416,roughness:.05,metalness:0,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false}),{key:'glass'});
 if(!clearM)clearM=adapt(new THREE.MeshStandardMaterial({color:0xdfe8ee,roughness:.04,metalness:0,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false}),{key:'glass'});
 const mats={},mat=k=>mats[k]||(mats[k]=(()=>{if(k==='glass')return glassM;if(k==='clear')return clearM;const o={side:THREE.DoubleSide,envMapIntensity:1.1};if(k==='paint')return adapt(new THREE.MeshStandardMaterial({...o,color:shade(...r.paint),roughness:.28,metalness:.3}),{});if(k[0]==='T'){const[a,c]=k.split('|'),al=/b/.test(a),mt=/m$/.test(a),q=c?c.split(',').map(Number):[1,1,1];return adapt(new THREE.MeshStandardMaterial({...o,map:texs[parseInt(a.slice(1))],color:shade(...q),roughness:mt?.32:.5,metalness:mt?.6:.1,alphaTest:al?.45:0}),{})}const[me,ro]=KS[k];return adapt(new THREE.MeshStandardMaterial({...o,vertexColors:true,metalness:me,roughness:ro}),{})})());
 const parts=r.parts.map(p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p.P,3));g.setAttribute('normal',new THREE.BufferAttribute(p.N,3,true));if(p.U)g.setAttribute('uv',new THREE.BufferAttribute(p.U,2));if(p.C){let c=p.C;if(!s){c=new Uint16Array(c.length);for(let i=0;i<c.length;i++)c[i]=Math.round(toS(p.C[i]/65535)*65535)}g.setAttribute('color',new THREE.BufferAttribute(c,3,true))}g.setIndex(new THREE.BufferAttribute(p.I,1));g.computeBoundingSphere();return{part:p.part,k:p.k,g,m:mat(p.k)}});
 const b={id:r.id,L:r.L,w:r.w,h:r.h,roof:r.roof,wheels:r.wheels,paint:r.paint,flip:r.flip,rev:1,parts,texs:texs.filter(Boolean),own:new Map(),tris:r.tris};built.set(r.id,b);return b}
// a car to drive: {g, whs, door} like the game's other cars. hue: '#rgb' chosen by the player, or nothing
C.make=(id,hue)=>{const b=built.get(id);if(!b)return null;const L=b.L,g=new THREE.Group(),whs=[],turn=b.flip?Math.PI:0;let pm=null;if(hue){pm=b.own.get(hue);if(!pm){const m=b.parts.find(p=>p.k==='paint')?.m;if(m){pm=m.clone();pm.color.set(hue);if(srgb())pm.color.convertSRGBToLinear();adapt(pm,{});b.own.set(hue,pm)}}}
 const at={};const put=(to,p)=>{const o=new THREE.Mesh(p.g,p.k==='paint'&&pm||p.m);o.castShadow=o.receiveShadow=p.k!=='glass'&&p.k!=='clear';o.scale.setScalar(L);o.rotation.y=turn;to.add(o)};
 if(b.wheels)b.wheels.forEach((w,i)=>{const s=new THREE.Group(),y=new THREE.Group(),sg=b.flip?-1:1;s.position.set(w[0]*L*sg,w[1]*L,w[2]*L*sg);s.add(y);g.add(s);at['w'+i]=y;whs.push([s,y,w[2]*sg<0,w[1]*L])});
 for(const p of b.parts)put(at[p.part]||g,p);const i=new THREE.Group();i.add(g);g.position.z=L*(.5-SEAT);return{g:i,whs,door:null}};
const SEAT=.47;
// where the driver sits in the car the player uses now
C.fit=(q,id=C.cur)=>{const b=built.get(id);if(!b)return;const L=b.L;q.e=b.roof*L*.855;q.lift=q.e-1.45;q.back=L*(1-SEAT);q.b=L*(1-SEAT);q.f=-L*SEAT;q.w=b.w*L*.92;q.dx=q.w*.2*(q.rhd?-1:1);q.r=b.wheels?b.wheels[0][1]*L:.4};
C.open=open9;C.colour=id=>{const b=built.get(id);return b?'#'+b.paint.map(v=>Math.round(toS(v)*255).toString(16).padStart(2,'0')).join(''):'#8a8f99'};
// ---------- Adding ----------
C.add=async(file,tell)=>{if(file.size>260e6)throw say('الملف كبير جدًا. اختر ملفًا أصغر من 260 ميغابايت.');await C.ready;const r=await convert(await file.arrayBuffer(),file.name.replace(/\.glb$/i,'').replace(/[_-]+/g,' ').slice(0,28)||'سيارتي',tell);
 const old=C.list.find(c=>c.id===r.id);if(old){r.name=old.name;r.flip=old.flip;const b=built.get(r.id);if(b){C.pick(r.id);return{id:r.id,again:1}}}else C.list.push(metaOf(r));recs.set(r.id,r);await build(r);C.pick(r.id);
 try{await ask('readwrite',(m,d)=>{m.put(metaOf(r));d.put(r)});C.saved=true;recs.delete(r.id);navigator.storage?.persist?.().catch(()=>{})}catch(e){console.error(e);C.saved=false}return{id:r.id,tris:r.tris,from:r.from,parts:r.parts.length,wheels:!!r.wheels,flip:r.flip}};
C.told=e=>e&&e.told||'لم تنجح العملية. جرّب ملفًا آخر.';C.convert=convert;return C})();
