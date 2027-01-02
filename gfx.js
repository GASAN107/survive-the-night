'use strict';
// ---------- Looks: tone, smooth shapes, mirrors, light shafts and the feeling of speed ----------
// Fog first, then an ACES curve worked out in linear light. A negative exposure means "leave the colour alone" (used while drawing mirrors).
{const c=THREE.ShaderChunk;
 c.tonemapping_pars_fragment=c.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) {
  if(toneMappingExposure<0.)return color;vec3 x=max(color,0.);x*=x*toneMappingExposure;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=sqrt(clamp(x*1.12,0.,1.));float l=dot(x,vec3(.3,.59,.11));return clamp(mix(vec3(l),x,1.12),0.,1.);}`);
 // a lamp that is off or far away costs nothing
 c.lights_fragment_begin=c.lights_fragment_begin.replace('RE_Direct( directLight','if(directLight.visible)RE_Direct( directLight');
 c.tonemapping_fragment=c.fog_fragment+'\n'+c.tonemapping_fragment;c.fog_fragment='';}
const EXPO=.74;
// ---------- Rounded shapes. Every creature shares these, so one call makes them all finer or lighter.
const turned=(pts,seg)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),n=g.attributes.normal,p=g.attributes.position;let s=0;for(let i=0;i<p.count;i++)s+=n.getX(i)*p.getX(i)+n.getZ(i)*p.getZ(i);if(s<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}return g};
const roundBox=(r,d)=>{const g=new THREE.BoxGeometry(1,1,1,d,d,d),p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(const k of['x','y','z']){const a=Math.abs(v[k]);v[k]=Math.sign(v[k])*(a>.49?.5:d>1?(.5-r)*Math.min(1,a/(.5-1/d)):a)}c.copy(v);for(const k of['x','y','z'])c[k]=Math.max(-.5+r,Math.min(.5-r,c[k]));const o=v.clone().sub(c),l=o.length();if(l>1e-5){o.divideScalar(l);v.copy(c).addScaledVector(o,r);n.setXYZ(i,o.x,o.y,o.z)}p.setXYZ(i,v.x,v.y,v.z)}return g};
const SHAPE={sph:q=>new THREE.SphereGeometry(1,[14,22,32][q],[10,16,22][q]),
 cone:q=>turned([[0,-.5],[.86,-.5],[.97,-.47],[1,-.41],[.92,-.3],[.7,-.03],[.45,.24],[.22,.42],[.1,.485],[0,.5]],[9,14,22][q]),
 rod:q=>turned([[0,-.5],[.8,-.5],[.95,-.485],[1,-.45],[1,.45],[.95,.485],[.8,.5],[0,.5]],[8,14,20][q]),
 drum:q=>turned([[0,-.5],[.58,-.5],[.7,-.47],[.77,-.4],[.86,-.1],[.97,.25],[1,.37],[.96,.45],[.84,.49],[0,.5]],[10,18,28][q]),
 box:q=>roundBox(.07,[3,4,5][q])};
const MESHES={};for(const k in SHAPE)MESHES[k]=SHAPE[k](1);
let shapeQ=1;function setShapes(q){if(q===shapeQ)return;shapeQ=q;for(const k in SHAPE){const n=SHAPE[k](q);MESHES[k].dispose();MESHES[k].copy(n);n.dispose()}}
// a wing in two parts: from the shoulder to the wrist, and from the wrist to the tip
const sail=(nu,nv,f)=>{const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position;for(let j=0,i=0;j<=nv;j++)for(let k=0;k<=nu;k++,i++)p.setXYZ(i,...f(k/nu,j/nv));g.computeVertexNormals();return g};
const WINGIN=sail(8,6,(u,v)=>[u*1.1,Math.sin(u*2.6)*.16*(1-v*.5)-v*u*.05,-.35-.2*u+v*(.95+.13*u-.17*Math.sin(u*Math.PI))]),
 WINGOUT=sail(12,6,(u,v)=>{const w=1-u,sc=Math.abs(Math.sin(u*Math.PI*2.5))*.13*w,z=-.55+u*u*.55;return[u*1.15-v*.12*u,.02-Math.sin(u*1.8)*.12-v*.05*w,z+v*(1.08*Math.pow(w,.8)-sc)]});
// ---------- Terrain finish: ice, crystal, metal and glass shine; leaves sway; hot rock glows
const FIN={env:{value:null},on:{value:0},hi:{value:null},lo:{value:null},t:{value:0},k:{value:1}};
function finish(m,kind){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{fE:FIN.env,fOn:FIN.on,fHi:FIN.hi,fLo:FIN.lo,fT:FIN.t,fK:FIN.k});
 const id='float tileId(vec2 u){return floor((floor(u.x*8.)+(7.-floor(u.y*8.))*8.)*.5)+1.;}\n';
 s.vertexShader='varying vec3 fW;varying vec3 fN;uniform float fT;\n'+id+s.vertexShader.replace('#include <project_vertex>',`float fi=tileId(uv);
 vec3 f0=(modelMatrix*vec4(transformed,1.)).xyz;${kind==='solid'?'if(fi>6.5&&fi<9.5){float a=sin(fT*1.3+f0.x*.7+f0.z*.5)+.5*sin(fT*2.9+f0.y*2.+f0.x);transformed+=vec3(a*.026,a*.008,a*.018);}':''}
 fW=f0;fN=normalize(mat3(modelMatrix)*objectNormal);\n#include <project_vertex>`);
 if(kind==='glow')s.vertexShader=s.vertexShader.replace('objectNormal)','normal)');
 s.fragmentShader='varying vec3 fW;varying vec3 fN;uniform samplerCube fE;uniform float fOn,fT,fK;uniform vec3 fHi,fLo;\n'+id+s.fragmentShader.replace('#include <tonemapping_fragment>',(kind==='glow'?`gl_FragColor.rgb*=1.12+.2*sin(fT*1.7+fW.x*.8+fW.z*.6)*sin(fT*.9+fW.y);`:
 `{float i=tileId(vUv),r=${kind==='glass'?'.55':'i==27.?.62:i==31.?.4:i==32.?.42:i==18.?.34:i==30.?.36:i==17.?.2:i==28.?.26:i==14.?.24:i==15.?.12:i==16.?.07:0.'};
  if(r>0.){vec3 n=normalize(fN),v=normalize(fW-cameraPosition);if(!gl_FrontFacing)n=-n;vec3 tx=texture2D(map,vUv).rgb;float g=dot(tx,vec3(.33));n=normalize(n+vec3(sin(g*19.),cos(g*23.),sin(g*29.))*.035);vec3 e=reflect(v,n);
   float f=r*(.3+.7*pow(1.-max(dot(-v,n),0.),3.));vec3 c=mix(fLo,fHi,pow(clamp(e.y*1.7,0.,1.),.65));if(fOn>.5)c=textureCube(fE,e).rgb;if(i==30.||i==31.||i==32.||i==17.)c*=mix(vec3(1.),tx*1.7,.7);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,c,f*fK)${kind==='glass'?';gl_FragColor.a=max(gl_FragColor.a,f*.8)':''};}}`)+'\n#include <tonemapping_fragment>')};return m}
// ---------- Effects that sit on top of the picture
function makeFx({ren,scene,cam,sea,sky,skyU,seaU,hide,heroOn,still}){
 const fx={q:1,speed:true,spd:0,frame:0,face:0},V=()=>new THREE.Vector3(),noTex=new THREE.CubeTexture(Array.from({length:6},()=>{const c=document.createElement('canvas');c.width=c.height=1;return c}));noTex.needsUpdate=true;
 FIN.env.value=noTex;FIN.hi.value=skyU.hi.value;FIN.lo.value=skyU.lo.value;ren.toneMapping=THREE.CustomToneMapping;ren.toneMappingExposure=EXPO;
 const pmrem=new THREE.PMREMGenerator(ren);let cube=null,cc=null,env=null,mirror=null,mask=null,envT=0;
 // draw the world into a texture, without the things only the player should see
 const aside=(f)=>{const h=[cam,...hide()].filter(o=>o.visible);h.forEach(o=>o.visible=false);const e=ren.toneMappingExposure,a=ren.shadowMap.autoUpdate;ren.toneMappingExposure=-1;ren.shadowMap.autoUpdate=false;try{f()}finally{ren.setRenderTarget(null);ren.toneMappingExposure=e;ren.shadowMap.autoUpdate=a;h.forEach(o=>o.visible=true)}};
 // --- a small cube of the surroundings, one side at a time, for ice and metal
 const side=i=>{FIN.env.value=noTex;FIN.on.value=0;aside(()=>{ren.setRenderTarget(cube,i);ren.render(scene,cc.children[i])});FIN.env.value=cube.texture;FIN.on.value=1};
 const relight=()=>{const old=env;env=pmrem.fromCubemap(cube.texture);scene.environment=env.texture;if(old)old.dispose()};
 fx.look=()=>{if(!cube){cube=new THREE.WebGLCubeRenderTarget(fx.q===2?160:fx.q?96:48,{generateMipmaps:false,minFilter:THREE.LinearFilter});cc=new THREE.CubeCamera(.2,300,cube)}cc.position.copy(cam.position);cc.updateMatrixWorld();for(let i=0;i<6;i++)side(i);relight();envT=0;if(!fx.q){FIN.on.value=0;FIN.env.value=noTex}};
 // --- the sea as a flat mirror
 const vc=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),clip=new THREE.Vector4(),qq=new THREE.Vector4(),a=V(),b=V(),TM=seaU.mm.value;
 const reflect=()=>{const h=sea.position.y;cam.getWorldDirection(a);vc.position.set(cam.position.x,2*h-cam.position.y,cam.position.z);b.copy(cam.position).add(a);b.y=2*h-b.y;vc.up.set(0,1,0).applyQuaternion(cam.quaternion);vc.up.y*=-1;vc.lookAt(b);vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  TM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(a.set(0,1,0),b.set(0,h-.03,0)).applyMatrix4(vc.matrixWorldInverse);clip.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=vc.projectionMatrix.elements;qq.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);clip.multiplyScalar(2/clip.dot(qq));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
  const s=sea.visible;sea.visible=false;const back=heroOn(true);aside(()=>{ren.setRenderTarget(mirror);ren.render(scene,vc)});heroOn(back);sea.visible=s};
 // --- a full-screen sheet for shafts of light and for the blur of speed
 const flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=(u,f,bl)=>{const s=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:bl,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f}));m.frustumCulled=false;s.add(m);return s};
 const rU={m:{value:null},s:{value:new THREE.Vector2()},c:{value:new THREE.Color()},k:{value:0},a:{value:1}},rays=quad(rU,`uniform sampler2D m;uniform vec2 s;uniform vec3 c;uniform float k,a;void main(){vec2 d=(s-v)/20.*.92,p=v+d*fract(sin(dot(v,vec2(127.1,311.7)))*4375.);float w=1.,t=0.;for(int i=0;i<20;i++){vec2 o=(p-s)*vec2(a,1.);t+=texture2D(m,p).r*w*exp(-dot(o,o)*9.);w*=.95;p+=d;}vec2 o=(v-s)*vec2(a,1.);gl_FragColor=vec4(c*t/20.*k*exp(-dot(o,o)*1.1),1.);}`,THREE.AdditiveBlending),black=new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide,toneMapped:false,fog:false});
 const shafts=(show,k)=>{const n=a.copy(skyU.sd.value);cam.getWorldDirection(b);const f=n.dot(b);if(f<.12||k<.01)return;n.multiplyScalar(100).add(cam.position).project(cam);if(Math.abs(n.x)>2.2||Math.abs(n.y)>2.2)return;rU.s.value.set(n.x*.5+.5,n.y*.5+.5);rU.c.value.copy(skyU.sc.value);rU.a.value=cam.aspect;rU.k.value=k*Math.min(1,(f-.12)*3);
  if(fx.frame%4===1){const o=scene.overrideMaterial,w=[sea,sky,...show()].filter(q=>q.visible);w.forEach(q=>q.visible=false);const cl=ren.getClearColor(new THREE.Color()).clone(),ca=ren.getClearAlpha();scene.overrideMaterial=black;ren.setClearColor(0xffffff,1);aside(()=>{ren.setRenderTarget(mask);ren.clear();ren.render(scene,cam)});ren.setClearColor(cl,ca);scene.overrideMaterial=o;w.forEach(q=>q.visible=true)}
  return true};
 const over=s=>{ren.autoClear=false;ren.render(s,flat);ren.autoClear=true};
 let shot=null;const bU={m:{value:null},k:{value:0}},blur=quad(bU,`uniform sampler2D m;uniform float k;void main(){vec2 d=v-.5;float r=length(d*vec2(1.,.8));vec3 c=vec3(0.);float j=fract(sin(dot(v,vec2(12.9,78.2)))*4375.);for(int i=0;i<9;i++)c+=texture2D(m,.5+d*(1.-(float(i)+j)*.0145*k)).rgb;gl_FragColor=vec4(c/9.,smoothstep(.24,.52,r));}`,THREE.NormalBlending),zero=new THREE.Vector2(),dbs=new THREE.Vector2();
 // --- streaks of wind
 const streaks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.006,.002,1,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0,depthWrite:false,fog:false}),36),lines=Array.from({length:36},()=>({z:-Math.random()*9,a:Math.random()*6.3,r:.9+Math.random()*1.5})),mm=new THREE.Matrix4(),eu=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2),sc=V();streaks.frustumCulled=false;streaks.visible=false;cam.add(streaks);
 fx.set=q=>{fx.q=q;setShapes(q);for(const t of[cube,mirror,mask])t&&t.dispose();if(shot)shot.dispose();shot=cube=mirror=mask=null;seaU.mOn.value=0;FIN.on.value=0;FIN.env.value=noTex;fx.fit()};
 fx.fit=()=>{if(!fx.q)return;const s=ren.getDrawingBufferSize(new THREE.Vector2()),k=fx.q===2?(fx.lite?.36:.5):.3,o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};if(mirror)mirror.dispose();mirror=new THREE.WebGLRenderTarget(Math.max(64,s.x*k|0),Math.max(64,s.y*k|0),o);seaU.mi.value=mirror.texture;if(mask)mask.dispose();mask=new THREE.WebGLRenderTarget(Math.max(48,s.x/6|0),Math.max(32,s.y/6|0),{...o,depthBuffer:true});rU.m.value=mask.texture;if(shot){shot.dispose();shot=null}};
 fx.render=(dt,o)=>{fx.frame++;const q=fx.q,on=o.play;
  // speed: a wider view, streaks, and a soft blur at the edges
  const goal=fx.speed&&!still&&on?o.speed:0;fx.spd+=(goal-fx.spd)*Math.min(1,dt*(goal>fx.spd?5:3.4));if(fx.spd<.004)fx.spd=0;const fov=(fx.zoom||72)+(fx.zoom?0:fx.spd*15);if(Math.abs(cam.fov-fov)>.02){cam.fov=fov;cam.updateProjectionMatrix()}
  streaks.visible=fx.spd>.3&&o.windy;if(streaks.visible){streaks.material.opacity=(fx.spd-.3)*.42;for(let i=0;i<36;i++){const l=lines[i];l.z+=dt*(12+fx.spd*26);if(l.z>.5){l.z=-7-Math.random()*4;l.a=Math.random()*6.3;l.r=.9+Math.random()*1.5}mm.compose(a.set(Math.cos(l.a)*l.r*Math.max(1,cam.aspect*.75),Math.sin(l.a)*l.r,l.z),eu,sc.set(1,.5+fx.spd*1.3,1));streaks.setMatrixAt(i,mm)}streaks.instanceMatrix.needsUpdate=true}
  FIN.t.value=o.t;let ray=false;
  if(o.world){envT+=dt;if(!env||fx.fresh){fx.fresh=false;fx.look()}else if(q){if(!cube)fx.look();if(fx.frame%(q===2?(fx.lite?16:8):20)===0){cc.position.copy(cam.position);cc.updateMatrixWorld();side(fx.face=(fx.face+1)%6);if(envT>(q===2&&!fx.lite?30:60)&&fx.face===5){relight();envT=0}}}else if(envT>60)fx.look();
   if(q&&sea.visible&&o.sea&&!o.under){if(fx.frame%(fx.lite?3:2)===1||!seaU.mOn.value)reflect();seaU.mOn.value=1}else seaU.mOn.value=0;
   if(q===2&&!o.under)ray=shafts(o.noMask,o.rays)}
  if(fx.frame%(q?2:fx.dim?6:3)===0||fx.frame<4)ren.shadowMap.needsUpdate=true;ren.render(scene,cam);if(ray)over(rays);
  if(q===2&&!fx.lite&&fx.spd>.12){const s=ren.getDrawingBufferSize(dbs);if(!shot||shot.image.width!==s.x||shot.image.height!==s.y){if(shot)shot.dispose();shot=new THREE.DataTexture(null,s.x,s.y,THREE.RGBFormat);shot.minFilter=shot.magFilter=THREE.LinearFilter;shot.generateMipmaps=false;bU.m.value=shot}ren.copyFramebufferToTexture(zero,shot);bU.k.value=fx.spd*(q===2?1.15:.85);over(blur)}
 };
 return fx}
// ---------- Pictures of the things: drawn here once, in one style, then lit, outlined and fitted to the same size ----------
const PIC=(()=>{
const INK='#2b1438',N=128,W=192,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
// light, middle and dark of each material: wood, stone, crystal, gold, diamond, legendary, void
const MT=[,['#ffd9a0','#dc9a55','#9a5c34'],['#e4e9fb','#9ba5cf','#5d658c'],['#c9fffb','#3ad0d8','#14808f'],['#fff3ad','#ffc22e','#c47d08'],['#f0f9ff','#7dbcf7','#3a72cc'],['#d6ffee','#57e6b4','#1d8f78'],['#b18cff','#6a39bd','#2a1550']];
const ac=[,'#ff9db4','#ff8f5a','#ff7ab8','#ff5a5f','#ffd24a','#ff7ae0','#7dfff0'];
let g;
const fl=(f,d,a)=>{const p=new Path2D(d);if(a!==undefined)g.globalAlpha=a;g.fillStyle=f;g.fill(p);g.globalAlpha=1},
 ln=(c,w,d,a)=>{if(a!==undefined)g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d));g.globalAlpha=1},
 gr=(x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q},
 ball=(x,y,r,a,b,c)=>{const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.05);q.addColorStop(0,a);q.addColorStop(.5,b);q.addColorStop(1,c);g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()},
 dot=(c,x,y,r,s=1,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*s,t,0,7);g.fill()},
 twinkle=(c,x,y,r)=>fl(c,`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`),
 hex=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<6;i++)g.lineTo(x+Math.sin(i*1.0472)*r,y-Math.cos(i*1.0472)*r);g.fill()},
 stand=(f,sc=.93)=>{g.save();g.translate(17,69);g.rotate(.76);g.scale(sc,sc);f();g.restore()};
const pole=(l,top)=>{const d=l===6||l===7;fl(d?gr(-4,0,4,0,'#6a4a8e','#2c1b45'):gr(-4,0,4,0,'#d08a5c','#7c4332'),`M-4 ${top}H4V8Q4 11 0 11Q-4 11 -4 8Z`);fl(d?ac[l]:'#5a2c2a','M-4.800 -12H4.800V-8H-4.800ZM-4.800 -5H4.800V-1H-4.800Z');if(d)dot(ac[l],0,10,6)};
const tool={
 axe(l){const[a,b,c]=MT[l];pole(l,-66);fl(gr(0,-76,10,-32,a,b,c),'M-5-64C6-64 15-71 24-78C36-64 36-44 24-30C15-38 6-44-5-44Z');fl(a,'M24-78C36-64 36-44 24-30L19-34C28-46 28-62 19-74Z');fl(c,'M-7-65H6V-43H-7Z');dot(a,-.5,-54,3)},
 pick(l){const[a,b,c]=MT[l];pole(l,-66);fl(gr(-34,-70,34,-44,a,b,c),'M-40-36C-34-60-16-74 0-74C16-74 34-60 40-36C28-50 14-57 0-57C-14-57-28-50-40-36Z');fl(a,'M-40-36C-34-60-16-74 0-74C12-74 20-70 27-63C18-67 10-69 0-69C-16-69-30-58-40-36Z',.85);fl(c,'M-8-77H8V-54H-8Z');dot(a,0,-65.500,3.500)},
 spear(l){const[a,b,c]=MT[l];pole(l,-58);fl(gr(-10,0,10,0,a,b),'M0-100L12-72L5-56H-5L-12-72Z');fl(c,'M0-100L12-72L5-56H0Z',.6);ln(a,1.800,'M0-92V-60');fl(ac[l],'M-6-60H6V-50H-6Z');fl(ac[l],'M5-52L16-44L12-34L4-48Z')},
 sword(l){const[a,b,c]=MT[l];fl(gr(-8,0,8,0,a,b),'M-8-16V-74L0-88L8-74V-16Z');fl(c,'M0-88L8-74V-16H0Z',.55);ln(a,2,'M0-76V-22');fl(l===6?gr(0,-14,0,10,'#6a4a8e','#2c1b45'):gr(0,-14,0,10,'#a5603f','#5a2c2a'),'M-4-12H4V8H-4Z');fl(l===4?'#b8383f':'#e0a01c','M-20-18Q0-12 20-18V-11Q0-5-20-11Z');fl(l===4?'#ff7a72':'#ffe07a','M-20-18Q0-12 20-18V-15.500Q0-9.500-20-15.500Z');dot(ac[l],0,-13,4.500);dot(l===4?'#b8383f':'#e0a01c',0,11,6);dot(ac[l],0,11,3)}};
const gem6=(c,x,y,w,h,t)=>{g.save();g.translate(x,y);g.rotate(t);fl(c[1],`M0 ${-h}L${w} ${-h*.55}V0H${-w}V${-h*.55}Z`);fl(c[0],`M0 ${-h}L${-w} ${-h*.55}V0H${-w*.3}V${-h*.5}Z`);fl(c[2],`M${w} ${-h*.55}V0H${w*.35}V${-h*.5}Z`);g.restore()};
const heart='M42 78C18 60 6 44 6 28C6 14 16 7 26 7C34 7 39 11 42 17C45 11 50 7 58 7C68 7 78 14 78 28C78 44 66 60 42 78Z';
const flake=(c,x,y,r,w)=>{for(let i=0;i<3;i++){g.save();g.translate(x,y);g.rotate(i*1.0472);ln(c,w,`M0 ${-r}V${r}M${-r*.3} ${-r*.85}L0 ${-r*.5}L${r*.3} ${-r*.85}M${-r*.3} ${r*.85}L0 ${r*.5}L${r*.3} ${r*.85}`);g.restore()}};
const apple=(a,b,c)=>{fl('#7c4332','M40 30C40 20 42 13 48 7L53 10C48 16 46 22 46 30Z');fl(gr(50,8,70,22,'#8ff0a0','#2a9a62'),'M49 22C52 9 64 5 76 9C73 21 61 27 49 22Z');const q=g.createRadialGradient(28,36,3,42,50,36);q.addColorStop(0,a);q.addColorStop(.45,b);q.addColorStop(1,c);fl(q,'M42 30C50 22 72 22 73 44C74 62 60 80 50 79C46 79 45 77 42 77C39 77 38 79 34 79C24 80 10 62 11 44C12 22 34 22 42 30Z');dot('#ffffffcc',25,39,5,1.700,.5)};
const jar=(f1,f2)=>{fl('#eaf6ff','M18 24H66C73 32 75 40 74 52C73 66 70 74 64 78H20C14 74 11 66 10 52C9 40 11 32 18 24Z');fl(gr(0,32,0,76,f1,f2),'M17 36Q29 41 42 36T67 36C70 42 70 48 69 54C68 64 66 69 62 73H22C18 69 16 64 15 54C14 48 14 42 17 36Z');fl('#ffffff','M19 42C17 50 18 60 21 66L25 65C22 58 22 50 24 42Z',.75)};
const egg='M42 5C58 5 70 30 70 50C70 68 58 80 42 80C26 80 14 68 14 50C14 30 26 5 42 5Z';
const meat=(rim,mid,hi,chop,done)=>{if(chop){ln('#fff4e6',10,'M50 42L68 20');dot('#fff4e6',66,14,7);dot('#fff4e6',74,21,7)}fl(rim,'M10 46C6 28 24 14 44 17C62 19 78 30 76 48C74 66 54 74 36 71C20 69 12 60 10 46Z');fl(gr(10,18,60,70,hi,mid),'M17 45C14 32 28 22 44 24C58 26 70 34 69 47C67 60 52 66 37 64C25 62 18 56 17 45Z');if(done)ln('#4a2013',4.500,'M28 52L40 30M42 56L54 34',.85);else ln('#ffe0dc',3.500,'M28 50Q34 40 44 42M46 54Q56 52 58 42',.9);if(!chop){dot('#fff4e6',38,36,7);dot(mid,38,36,3)}};
const D={
 gold(){const bar=(x,y)=>{fl('#c47d08',`M${x} ${y+22}L${x+7} ${y}H${x+33}L${x+40} ${y+22}Z`);fl(gr(x,y+6,x,y+22,'#ffcf3f','#e89c12'),`M${x} ${y+22}L${x+5} ${y+7}H${x+35}L${x+40} ${y+22}Z`);fl('#fff3ad',`M${x+7} ${y}H${x+33}L${x+35} ${y+7}H${x+5}Z`)};bar(1,48);bar(43,48);bar(22,23);twinkle('#ffffff',62,20,10)},
 diamond(){fl('#5b9bef','M20 12H64L80 32L42 76L4 32Z');fl('#d8f0ff','M20 12H64L54 32H30Z');fl('#a9d8ff','M20 12L30 32H4Z');fl('#7dbcf7','M64 12L54 32H80Z');fl('#8fcbfb','M4 32H30L42 76Z');fl('#bfe4ff','M30 32H54L42 76Z');fl('#3a72cc','M80 32H54L42 76Z');twinkle('#ffffff',24,22,10)},
 star(){for(const[c,R,r]of[['#a04be0',40,17],[gr(10,0,74,80,'#ff9df0','#ff5ac8'),35,14],['#8dffd8',24,9],['#ffffff',13,5]]){g.fillStyle=c;g.beginPath();for(let j=0;j<12;j++){const a=j*Math.PI/6-Math.PI/2,q=j%2?r:R;g.lineTo(42+Math.cos(a)*q,42+Math.sin(a)*q)}g.fill()}},
 amber(){fl(gr(20,8,60,78,'#ffe08a','#ff9d1f','#c75a08'),'M42 4C56 18 70 34 70 52C70 68 58 79 42 79C26 79 14 68 14 52C14 34 28 18 42 4Z');fl('#8a3c08','M30 62C30 46 40 38 54 36C56 52 48 62 34 64L29 70Z',.6);ln('#ffd98a',2,'M33 61L48 43',.8);dot('#fff6d8',28,40,4.500,2,.5)},
 crystal(){const c=['#d4fffc','#45d3de','#1487a0'];gem6(c,24,72,10,44,-.42);gem6(c,60,72,10,40,.42);gem6(c,42,76,14,72,0);fl('#0f6a80','M14 72H70L62 80H22Z');twinkle('#ffffff',62,18,9)},
 dust(){fl(gr(0,38,0,80,'#b48cff','#6a39bd','#3a1f78'),'M6 70C10 58 20 58 26 48C32 36 52 36 58 48C64 58 74 58 78 70C74 80 10 80 6 70Z');ln('#d9c4ff',3,'M24 62Q32 52 42 50M50 62Q56 62 62 66',.8);twinkle('#ffe27a',42,20,15);twinkle('#ffe27a',20,34,9);twinkle('#fff6c8',66,32,11)},
 berry(){for(const[x,y]of[[25,52],[59,52],[42,31],[42,64]])ball(x,y,17,'#ffc0d6','#ee3377','#9a0f4c');fl(gr(30,4,56,22,'#8ff0a0','#2a9a62'),'M42 21C30 23 22 17 20 8C31 6 39 11 42 21ZM42 21C54 23 62 17 64 8C53 6 45 11 42 21Z')},
 roast(){ln('#a5603f',5,'M8 76L76 8');for(const[x,y]of[[24,60],[42,42],[60,24]]){ball(x,y,15,'#ff9a78','#b5372f','#5a1518');ln('#4a1210',3,`M${x-8} ${y+2}L${x+2} ${y-8}M${x-2} ${y+8}L${x+8} ${y-2}`,.6)}},
 honey(){jar('#ffcf45','#f08a10');fl(gr(0,8,0,24,'#ffe3a0','#dc9a55'),'M14 10Q42 4 70 10V24Q42 30 14 24Z');fl('#ffb52e','M50 24V40Q54 46 58 40V24Z');hex('#fff4e6',40,54,13);hex('#ffab2e',40,54,8)},
 tea(){ln('#ffffff',4,'M28 24Q22 16 28 8M44 24Q38 14 44 5M58 24Q52 16 58 9',.9);ln('#eaf6ff',7,'M64 42C80 38 82 62 60 62');fl(gr(8,0,70,0,'#ffffff','#cfe0f5'),'M8 32H68C68 56 62 72 50 76H26C14 72 8 56 8 32Z');fl('#38c795','M12 32H64Q62 41 38 41Q14 41 12 32Z');fl('#5fd6a8','M38 46C48 50 48 62 38 68C28 62 28 50 38 46Z')},
 milk(){fl(gr(20,0,64,0,'#ffffff','#bcd6f5'),'M32 14H52V28C60 34 66 40 66 50V74Q66 80 60 80H24Q18 80 18 74V50C18 40 24 34 32 28Z');fl('#ffffff','M21 48Q32 43 42 48T63 48V73Q63 77 59 77H25Q21 77 21 73Z');fl(gr(0,3,0,16,'#ff8f82','#dd4038'),'M28 4H56V16H28Z');fl('#6b3f52','M30 56C36 52 42 56 40 63C37 69 28 66 30 56ZM48 62C54 60 58 64 55 69C50 72 46 68 48 62Z');fl('#ffffff','M24 52V70H28V50Z',.8)},
 wool(){for(const[x,y,r]of[[22,46,16],[62,46,16],[42,60,17],[30,28,15],[54,28,15],[42,42,20]])ball(x,y,r,'#ffffff','#f6eefc','#cbb8e6');ln('#b9a3dc',3,'M34 44C34 34 50 34 50 44C50 52 38 52 40 45M18 50Q20 42 28 44M58 54Q66 54 66 46')},
 cheese(){fl(gr(0,40,0,74,'#ffd23f','#f0a012'),'M5 46H79V68Q79 72 75 72H9Q5 72 5 68Z');fl(gr(20,14,60,46,'#fff0a0','#ffdc5a'),'M5 46L54 14Q76 20 79 46Z');dot('#c9860c',22,59,6);dot('#c9860c',50,62,7);dot('#c9860c',69,55,4);dot('#e8b02a',52,33,7,.6);dot('#e8b02a',33,40,4,.6)},
 pie(){fl(gr(0,44,0,74,'#e8b06a','#9a5c34'),'M8 44H76L66 72H18Z');for(const x of[18,30,42,54,66])ln('#7c4332',2,`M${x} 50L${42+(x-42)*.8} 70`,.5);dot('#ffd18a',42,42,38,.44);dot('#b01c56',42,40,30,.4);ln('#ffe0a8',5,'M20 34L52 53M34 28L68 48M64 34L32 53M50 28L16 48');ball(42,18,7,'#ffc0d6','#ee3377','#9a0f4c')},
 glider(){ln('#8e4f50',5,'M42 30V68Q42 78 50 78Q58 78 58 70');fl(gr(6,10,78,40,'#ffb3c9','#f0558a'),'M42 6C64 6 80 22 81 46Q71 36 62 46Q52 36 42 46Q32 36 22 46Q13 36 3 46C4 22 20 6 42 6Z');fl('#ffd86a','M42 6C52 14 60 28 62 46Q52 36 42 46Q32 36 22 46C24 28 32 14 42 6Z');fl('#ffeeb0','M42 6C44 18 44 32 42 46Q32 36 22 46C24 28 32 14 42 6Z',.7);dot('#f0558a',42,6,4)},
 bow(){ln('#fff4e6',2.500,'M20 8L20 76');ln('#7c4332',9,'M20 8C26 20 60 18 60 42C60 66 26 64 20 76');ln('#dc9a55',4,'M21 9C29 19 58 19 58 42C58 65 29 65 21 75');ln('#ff6f61',10,'M60 35V49');ln('#9ba5cf',3.500,'M10 42H68');fl('#e4e9fb','M66 34L82 42L66 50Z');fl('#ff86a4','M6 34H16L20 42L16 50H6L10 42Z')},
 arrow(){stand(()=>{fl(gr(-3,0,3,0,'#e0a06a','#8a4d34'),'M-3-66H3V6H-3Z');fl('#e4e9fb','M0-92L-12-64L0-70Z');fl('#6d76a3','M0-92L12-64L0-70Z');fl('#ff86a4','M-3-22L-15-10V12L-3 2Z');fl('#d8487a','M3-22L15-10V12L3 2Z')})},
 blade(){stand(()=>{fl(gr(-9,0,9,0,'#6a4a8e','#1d0f2e'),'M-7-16L-11-34L-6-44L-11-62L4-94L10-58L5-42L10-30L7-16Z');fl('#ff3f9e','M4-94L10-58L5-42L10-30L7-16H3L5-30L1-42L5-58Z');fl('#ffc94a','M-20-20L-12-15H12L20-20L15-8H-15Z');fl('#3a2552','M-4-8H4V8H-4Z');dot('#ff3f9e',0,10,6)})},
 hammer(){stand(()=>{pole(1,-60);fl(gr(-26,0,26,0,'#d8f6ff','#5bb8ff','#2456c4'),'M-26-82H26L30-76V-52L26-46H-26L-30-52V-76Z');fl('#ffffff','M-26-82H26L28-79H-28Z');fl('#2456c4','M-9-84H9V-44H-9Z');flake('#ffffff',0,-64,11,2.500)})},
 maul(){stand(()=>{pole(1,-60);fl(gr(-28,0,28,0,'#8b93a8','#4d5468','#2b2f3d'),'M-28-86H28V-44H-28Z');fl('#e0a24a','M-32-88H-20V-42H-32ZM20-88H32V-42H20Z');fl('#ffd98a','M-32-88H-28V-42H-32ZM20-88H24V-42H20Z');ball(0,-65,11,'#fff0a0','#ff8a2e','#c43a10')})},
 cloak(){fl(gr(0,8,0,80,'#6a4a8e','#3a2552','#1d0f2e'),'M28 14C36 8 48 8 56 14C66 32 74 54 78 76Q69 69 62 78Q52 70 42 79Q32 70 22 78Q15 69 6 76C10 54 18 32 28 14Z');ln('#8f6cc0',3,'M30 24C26 40 24 56 23 70M54 24C58 40 60 56 61 70M42 26V72',.7);fl(gr(0,6,0,26,'#ff7ab8','#d81f78'),'M26 14C34 4 50 4 58 14L50 26Q42 20 34 26Z');dot('#ffe07a',42,23,5)},
 egg(){fl(gr(20,8,62,78,'#ff9a78','#f0464c','#9a1a3c'),egg);g.save();g.clip(new Path2D(egg));for(let r=0;r<5;r++)for(let i=-1;i<5;i++){const x=10+i*17+(r%2)*8.500,y=20+r*15;fl(r%2?'#ffc94a':'#ff7a5a',`M${x-7} ${y-5}H${x+7}Q${x+7} ${y+6} ${x} ${y+9}Q${x-7} ${y+6} ${x-7} ${y-5}Z`,.85)}g.restore();dot('#ffffffaa',30,30,4,2,.4)},
 dinoegg(){fl(gr(20,8,62,78,'#d6f7c8','#8fd0a0','#3f8a63'),egg);for(const[x,y,r]of[[30,32,7],[52,24,5],[56,48,8],[30,56,6],[44,68,6],[42,42,4]])dot('#3f8a63',x,y,r,.8,.4);dot('#ffffffbb',28,46,3.500,2,.3)},
 charm(){fl(gr(10,10,74,74,'#8fa0ff','#5b6fd6','#2f3a94'),'M42 3L74 20V62L42 81L10 62V20Z');dot('#2f3a94',42,42,27);ball(42,42,24,'#ffffff','#e6ebff','#aab6f5');dot('#3a47a8',52,37,19);twinkle('#ffe27a',56,38,11)},
 fireheart(){fl(gr(10,8,70,78,'#ff9a4e','#e8401c','#8f1408'),heart);fl('#ffb03c','M44 18C46 30 60 34 60 48C60 60 52 66 42 66C32 66 25 59 25 49C25 42 30 38 32 32C36 36 37 38 38 41C42 34 44 28 44 18Z');fl('#fff0a0','M43 40C45 47 51 49 51 55C51 61 47 64 42 64C37 64 34 60 34 56C34 50 41 48 43 40Z');dot('#ffffffaa',20,24,4,1.700,.6)},
 iceheart(){fl(gr(10,8,70,78,'#bdeaff','#4aa2f0','#1b4fae'),heart);flake('#ffffff',42,39,20,4);dot('#ffffffcc',20,24,4,1.700,.6)},
 gloves(){const glove=(d,b,c)=>{fl(gr(0,0,0,60,b,c),'M8 22C6 8 18 2 32 3C48 4 56 14 54 28C53 38 46 42 42 44V48H16V42C10 38 9 32 8 22Z');fl(c,'M8 24C0 22 0 38 10 42C18 44 24 38 24 30C18 32 12 30 8 24Z');fl('#2d2f6b','M14 46H44V60H14Z');fl('#ffffff','M14 50H44V53H14Z')};g.save();g.translate(30,22);glove(0,'#ffc22e','#c47d08');g.restore();fl(INK,'M6 24C0 2 30-2 44 6C56 14 56 30 46 42V62H12V42C4 36 4 30 6 24Z',.35);glove(0,'#ffe27a','#eba018')},
 rope(){for(let i=0;i<5;i++){ln(i%2?'#d8503e':'#b83a30',12,`M14 ${24+i*10}Q42 ${38+i*10} 70 ${24+i*10}`);ln(i%2?'#ffb09c':'#ff8f78',7,`M14 ${23+i*10}Q42 ${37+i*10} 70 ${23+i*10}`)}dot('#b83a30',42,22,30,.42);dot('#ff8f78',42,20,27,.38);dot('#7c2420',42,20,15,.36);ln('#ff8f78',7,'M68 62Q82 68 74 80')},
 boulder(){fl('#6f483e','M24 8L58 6L78 30L72 64L44 80L14 68L6 36Z');fl('#dca48c','M24 8L58 6L62 32L34 42Z');fl('#b9806c','M24 8L34 42L6 36Z');fl('#a06a58','M6 36L34 42L40 66L14 68Z');fl('#8a574a','M34 42L62 32L72 64L40 66Z');fl('#5fd3c8','M48 46L60 42L62 58L52 62ZM18 46L28 48L24 60Z');fl('#c9fffb','M48 46L60 42L54 52Z')},
 armor(){chest('#e8faff','#4aa2f0','#1b4fae','#bdeaff');flake('#ffffff',42,40,13,3)},
 meat(){meat('#ffd9d0','#c93a48','#f5868c')},steak(){meat('#5a2c1a','#8a4a28','#c98250',0,1)},chop(){meat('#ffd9d0','#d85a68','#ffb0b0',1)},grill(){meat('#5a2c1a','#94502a','#d8935c',1,1)},
 lheart(){fl(gr(10,8,70,78,'#ff9db4','#f0355f','#96103c'),heart);fl('#ffd3de','M18 32C16 22 21 16 28 15C32 15 34 18 31 20C25 22 22 26 22 32C22 36 19 36 18 32Z',.9);twinkle('#ffffff',58,24,9)},
 gapple(){apple('#fffbd0','#ffc22e','#b86e04');twinkle('#ffffff',62,60,9)},
 oapple(){g.fillStyle='#ffe27a';g.beginPath();for(let i=0;i<24;i++){const q=i*Math.PI/12,r=i%2?33:42;g.lineTo(42+Math.cos(q)*r,44+Math.sin(q)*r)}g.fill();g.save();g.translate(6,5);g.scale(.86,.86);apple('#ffd3f3','#e23fb4','#7d1684');g.restore();twinkle('#ffffff',44,54,15)},
 hook(){ln('#b07818',7,'M8 78C4 56 26 62 32 44');ln('#ffd24a',3.500,'M8 78C4 56 26 62 32 44');ln('#5d658c',9,'M32 46L50 28M50 28C60 40 74 42 78 32M50 28C38 18 36 4 46 2M50 28L66 12');ln('#c6cdec',4,'M33 44L50 27M50 27C60 38 72 40 77 32M49 27C39 17 38 6 46 3M50 27L66 11');fl('#e4e9fb','M70 32L82 20V38ZM42 0L60 0L48 10ZM60 8L74 4L70 18Z');dot('#ffc22e',50,28,7)},
 dz(){const c=['#b9c0d8','#d9deee'];[[42,14,36],[45,27,29],[40,39,22],[45,50,16],[41,60,11],[44,69,6]].forEach(([x,y,r])=>{dot('#6d76a3',x,y+2,r,.26);dot(c[1],x,y-1,r*.94,.2);dot(c[0],x+r*.1,y,r*.62,.1)});fl('#ffd24a','M70 42L58 60H66L60 78L80 54H71L78 42Z')}};
const chest=(a,b,c,t)=>{fl(gr(14,10,66,76,a,b,c),'M22 14L32 10Q42 22 52 10L62 14L64 72Q42 82 20 72Z');fl(gr(0,10,0,38,a,b),'M26 10C12 10 4 20 4 36L18 42L24 30ZM58 10C72 10 80 20 80 36L66 42L60 30Z');ln(c,2.500,'M8 32L20 37M76 32L64 37M42 20V76M22 56Q42 64 62 56',.55);fl(c,'M20 62Q42 71 64 62V69Q42 78 20 69Z');hex(t,42,66,6)};
const suit=(p,l)=>{const[a,b,c]=MT[l],t=ac[l];
 if(p==='chest'){chest(a,b,c,t);hex(c,42,40,13);hex(t,42,40,10);hex('#ffffff',39,36,3);return}
 if(p==='head'){if(l===7)fl(gr(0,0,0,30,t,b),'M16 36C2 30 0 14 4 2C10 14 20 16 28 20ZM68 36C82 30 84 14 80 2C74 14 64 16 56 20Z');fl(gr(14,8,68,70,a,b,c),'M10 48C8 20 24 9 42 9C60 9 76 20 74 48V68L60 77L56 52H46V62H38V52H28L24 77L10 68Z');fl(c,'M9 42Q42 32 75 42V52Q42 42 9 52Z');fl(t,'M36 10Q42 1 48 10L47 46Q42 43 37 46Z');fl('#ffffff','M18 34C19 24 24 18 30 16L31 20C26 23 23 28 22 34Z',.7);return}
 const boot=()=>{ln(INK,7,'M8 10H34V42C48 44 54 52 54 66V72H8Z');fl(gr(8,8,46,70,a,b,c),'M8 10H34V42C48 44 54 52 54 66H8Z');fl('#3a2340','M7 64H55V72Q55 74 53 74H9Q7 74 7 72Z');fl(t,'M5 8H37V19H5Z');ln(c,2.500,'M9 46Q22 52 34 43',.6)};g.save();g.translate(27,-3);boot();g.restore();g.save();g.translate(0,6);boot();g.restore()};
function draw(k,it,ctx){g=ctx;g.lineCap=g.lineJoin='round';if(D[k]){D[k]();return true}if(it.set){suit(it.wear,it.set);return true}if(it.mod)return false;const l=Math.round(it.lv||0);if(it.sw){stand(()=>tool.sword(l));return true}if(tool[it.tool]){stand(()=>tool[it.tool](l));return true}return false}
// one sheet for drawing, two for the light and the edge: used again for every picture
let R,A,B,T;
function sheet(){if(!R){R=cv(300);A=cv(W);B=cv(W);for(const q of[R,A,B])q.getContext('2d',{willReadFrequently:true});T=document.createElement('canvas').getContext('2d',{willReadFrequently:true});T.canvas.width=T.canvas.height=75}const c=R.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,300,300);c.setTransform(3,0,0,3,24,24);return c}
const reset=c=>{c=c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,W);return c};
// kind 0 a drawing, 1 a block that has its own light, 2 a photo of a real model
function finish(src,kind){const n=src.width;T.clearRect(0,0,75,75);T.drawImage(src,0,0,75,75);const d=T.getImageData(0,0,75,75).data;let x0=75,y0=75,x1=0,y1=0;for(let i=3,p=0;p<5625;p++,i+=4)if(d[i]>24){const x=p%75,y=p/75|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<x0)return null;
 const u=n/75,w=(x1-x0+1)*u,h=(y1-y0+1)*u,s=(W-28)/Math.max(w,h),a=reset(A);a.drawImage(src,x0*u,y0*u,w,h,(W-w*s)/2,(W-h*s)/2-2,w*s,h*s);
 const b=reset(B),rim=(c,q,al)=>{b.globalCompositeOperation='source-over';b.clearRect(0,0,W,W);b.drawImage(A,0,0);b.globalCompositeOperation='source-in';b.fillStyle=c;b.fillRect(0,0,W,W);b.globalCompositeOperation='destination-out';b.drawImage(A,q,q);a.globalCompositeOperation='source-atop';a.globalAlpha=al;a.drawImage(B,0,0);a.globalAlpha=1};
 if(kind<2){rim('#ffffff',3.5,kind?.3:.5);rim(INK,-3.5,kind?.2:.28);const q=a.createLinearGradient(W*.15,0,W*.8,W);q.addColorStop(0,kind?'#ffffff22':'#ffffff38');q.addColorStop(.45,'#ffffff00');q.addColorStop(1,kind?INK+'22':INK+'40');a.globalCompositeOperation='source-atop';a.fillStyle=q;a.fillRect(0,0,W,W)}
 b.globalCompositeOperation='source-over';b.clearRect(0,0,W,W);b.drawImage(A,0,0);b.globalCompositeOperation='source-in';b.fillStyle=INK;b.fillRect(0,0,W,W);
 const o=cv(N),c=o.getContext('2d'),e=kind===2?2.5:7;c.imageSmoothingQuality='high';c.scale(N/W,N/W);c.globalAlpha=kind===2?.5:1;for(let i=0;i<12;i++)c.drawImage(B,Math.cos(i*.5236)*e,Math.sin(i*.5236)*e+(i<7?1.5:0));c.globalAlpha=1;c.drawImage(A,0,0);return o}
return{draw,sheet,finish,N,get raw(){return R},copy(s){const c=cv(N);c.getContext('2d').drawImage(s,0,0);return c}}})();
