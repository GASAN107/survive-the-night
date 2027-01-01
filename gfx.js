'use strict';
// ---------- Looks: tone, smooth shapes, mirrors, light shafts and the feeling of speed ----------
// Fog first, then an ACES curve worked out in linear light. A negative exposure means "leave the colour alone" (used while drawing mirrors).
{const c=THREE.ShaderChunk;
 c.tonemapping_pars_fragment=c.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) {
  if(toneMappingExposure<0.)return color;vec3 x=max(color,0.);x*=x*toneMappingExposure;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=sqrt(clamp(x*1.12,0.,1.));float l=dot(x,vec3(.3,.59,.11));return clamp(mix(vec3(l),x,1.12),0.,1.);}`);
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
  if(fx.frame%(q?2:3)===0||fx.frame<4)ren.shadowMap.needsUpdate=true;ren.render(scene,cam);if(ray)over(rays);
  if(q===2&&!fx.lite&&fx.spd>.12){const s=ren.getDrawingBufferSize(dbs);if(!shot||shot.image.width!==s.x||shot.image.height!==s.y){if(shot)shot.dispose();shot=new THREE.DataTexture(null,s.x,s.y,THREE.RGBFormat);shot.minFilter=shot.magFilter=THREE.LinearFilter;shot.generateMipmaps=false;bU.m.value=shot}ren.copyFramebufferToTexture(zero,shot);bU.k.value=fx.spd*(q===2?1.15:.85);over(blur)}
 };
 return fx}
