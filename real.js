'use strict';
// ---------- The realistic look ----------
// A second way to draw the same world. The six-sided cells stay the truth (digging, building, saves, friends);
// here they are only turned into smooth ground, real materials, trees and plants. Nothing in this file changes a cell.
const REAL=(()=>{
const st=(()=>{try{return localStorage.getItem('sudasia-style')}catch(e){}return null})();
const gl2=(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch(e){return false}})();
const R9={ray:m=>m,on:gl2&&(st?st==='real':window.REAL_FIRST===true),can:gl2,ready:false,base:'real/',ms:0};
R9.pick=s=>{try{localStorage.setItem('sudasia-style',s)}catch(e){}location.reload()};
if(!R9.on)return R9;
const V3=THREE.Vector3,q=()=>R9.q;R9.q=2;
// ---------- Materials: which picture, how big, colour, and veins of ore ----------
//            picture, size in metres, tint, roughness, metal, vein colour, vein glow
const MT=[[0,2.6,[1,1,1],1,0],[1,2.4,[1,1,1],1,0],[2,3.4,[1,1,1],1,0],[3,3,[1,1,1],1,0],[4,3,[1,1,1],.8,0],
 [5,1.9,[1,1,1],1,0],[6,2.6,[1,1,1],1,0],[7,2.2,[1,1,1],1,0],[8,1.9,[1,1,1],.8,0],[9,2.2,[1,1,1],.6,0],[10,1.4,[1,1,1],1,0],
 [11,3,[1,1,1],1,0],[11,3,[.8,.5,.4],1,0,[1,.33,.05],2.2],[4,4,[.55,.8,1],.16,0],[12,2.4,[1,1,1],.45,0],[2,3,[.28,.27,.3],.8,0],
 [2,3,[.9,.9,.95],1,0,[.95,.45,.08],.06],[2,3,[.9,.95,1],1,0,[.5,.9,.95],.12],[2,3,[1,1,1],1,0,[1,.68,.18],0],[2,3,[1,1,1],1,0,[.75,.92,1],.12],[2,3,[.6,.6,.7],1,0,[.35,1,.75],.3],[2,3,[.35,.33,.38],1,0]];
const MID={1:0,2:1,3:2,4:3,5:10,6:5,10:7,13:6,14:9,15:8,16:4,17:16,18:17,24:21,25:11,26:12,27:13,28:14,29:15,30:18,31:19,32:20};
const SOIL=new Uint8Array(64),WALL=new Uint8Array(64);for(const c of[1,2,3,4,16,17,18,24,25,26,27,29,30,31,32])SOIL[c]=1;for(const c of[6,10,13,14,15,28])WALL[c]=1;
const LEAF=c=>c>=7&&c<=9;
// ---------- Light bridge: our materials work in real (linear) light, the game's own in painted light ----------
const U={kS:{value:3.4},kA:{value:1},kE:{value:1},wt:{value:0},aimP:{value:new THREE.Vector4(0,-99,0,0)},sea:{value:SEAY},rain:{value:0},tA:{value:null},tB:{value:null},far:{value:30}};
const OUT=`gl_FragColor.rgb=sqrt(max(gl_FragColor.rgb,0.));\n#include <tonemapping_fragment>`;
const LIT=`#include <lights_fragment_end>\nreflectedLight.directDiffuse*=kS;reflectedLight.directSpecular*=kS;reflectedLight.indirectDiffuse*=kA;reflectedLight.indirectSpecular*=kE;`;
function adapt(m,o={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.fragmentShader='uniform float kS,kA,kE;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',LIT).replace('#include <tonemapping_fragment>',OUT);
  if(o.leaf){s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')
    .replace('#include <color_fragment>',o.tint?`#ifdef USE_COLOR\n{float l=dot(diffuseColor.rgb,vec3(.25,.65,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*l*${o.tint.toFixed(2)},.92);}\n#endif`:'#include <color_fragment>')
    // light that shines through a leaf from behind
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=kS*diffuseColor.rgb*directionalLights[0].color*.32*pow(max(dot(normalize(vViewPosition),-directionalLights[0].direction),0.),2.);\n#endif')}
  if(o.sway){s.vertexShader='uniform float wt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
   {vec3 w0=instanceMatrix[3].xyz;float a=sin(wt*1.3+w0.x*.35+w0.z*.25+position.y*1.2)+.5*sin(wt*2.9+w0.x+position.x*3.);float b=position.y*position.y*${o.sway.toFixed(3)};transformed.x+=a*b;transformed.z+=a*b*.6;
   ${o.fade?`float d0=distance(cameraPosition.xz,w0.xz);transformed*=smoothstep(far0,far0*.72,d0);`:''}}
   #endif`);if(o.fade){s.vertexShader='uniform float far0;\n'+s.vertexShader;s.uniforms.far0=o.fade}}
  if(o.up)s.vertexShader=s.vertexShader.replace('#include <defaultnormal_vertex>','objectNormal=normalize(mix(objectNormal*(objectNormal.y<0.?-1.:1.),vec3(0.,1.,0.),.78));\n#include <defaultnormal_vertex>');
  if(o.up)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vec3('+(o.up===2?'.42,.56,.24':'.72,.74,.62')+');');
  if(o.crown){s.vertexShader='varying float vCr;\n'+s.vertexShader.replace('#include <begin_vertex>','vCr=clamp(length(position.xz)*1.5+max(position.y-.45,0.)*.75,0.,1.);\n#include <begin_vertex>');s.fragmentShader='varying float vCr;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','diffuseColor.rgb*=mix(.28,1.12,vCr*vCr);\n#include <normal_fragment_begin>').replace('float faceDirection=1.;','diffuseColor.rgb*=mix(.28,1.12,vCr*vCr);float faceDirection=1.;')}
  if(o.more)o.more(s)};m.customProgramCacheKey=()=>'R'+[o.leaf,o.tint,o.sway,!!o.fade,o.up|0,!!o.crown,o.key].join();return m}
// ---------- Ground material ----------
const MN=MT.length;
let n9=null;const noise9=()=>{if(n9)return n9;const d=new Uint8Array(65536*4);let a=1234567;for(let i=0;i<65536;i++){a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);d[i*4]=(a^a>>>14)&255;a=a+0x6D2B79F5|0}for(let y=0;y<256;y++)for(let x=0;x<256;x++)d[(x+y*256)*4+1]=d[((x+37&255)+(y+17&255)*256)*4];
 n9=new THREE.DataTexture(d,256,256,THREE.RGBAFormat);n9.wrapS=n9.wrapT=THREE.RepeatWrapping;n9.minFilter=n9.magFilter=THREE.LinearFilter;n9.needsUpdate=true;return n9};
function groundMat(glassy){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});
 const uM=MT.map(a=>new THREE.Vector4(a[0],1/a[1],a[3],a[4])),uT=MT.map(a=>new THREE.Vector4(...a[2],0)),uV=MT.map(a=>new THREE.Vector4(...(a[5]||[0,0,0]),a[5]?1+(a[6]||0):0));
 return adapt(m,{key:'ground'+(q()>0),more:s=>{Object.assign(s.uniforms,{tN:{value:noise9()},uM:{value:uM},uT:{value:uT},uV:{value:uV}});
  s.vertexShader='attribute vec3 mi;attribute vec4 mw;flat varying vec3 gI;varying vec4 gW;varying vec3 gP,gNw;varying float gL;attribute float lt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngI=mi;gW=mw;gP=position;gNw=normal;gL=lt;');
  s.fragmentShader=`precision highp sampler2DArray;uniform sampler2DArray tA,tB;uniform sampler2D tN;uniform vec4 uM[${MN}],uT[${MN}],uV[${MN}],aimP;uniform float sea,rain,wt;uniform mat3 normalMatrix;flat varying vec3 gI;varying vec4 gW;varying vec3 gP,gNw;varying float gL;
  float gR,gM,gO;vec3 gN,gG,gDX,gDY;
  // soft noise from one small picture: one look instead of eight sums
  float gn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 v=textureLod(tN,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).rg;return mix(v.x,v.y,f.z);}
  // one picture laid on a plane with sides T (right) and B (up)
  void lay(float id,vec3 p,vec3 T,vec3 B,vec3 n,float w,inout vec4 c,inout vec3 nn,inout float r){int k=int(id+.5);float l=uM[k].x,z=uM[k].y;vec2 u=vec2(dot(p,T),-dot(p,B))*z;vec2 dx=vec2(dot(gDX,T),-dot(gDX,B))*z,dy=vec2(dot(gDY,T),-dot(gDY,B))*z;
   ${q()>0?'':'float L=.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-12))+7.5;'}vec3 a=${q()>0?'textureGrad(tA,vec3(u,l),dx,dy)':'textureLod(tA,vec3(u,l),L)'}.rgb;
   if(k<5||k==11){vec2 u2=mat2(.8,-.6,.6,.8)*u*.23+.37;mat2 m2=mat2(.8,-.6,.6,.8)*.23;vec3 a2=${q()>0?'textureGrad(tA,vec3(u2,l),m2*dx,m2*dy)':'textureLod(tA,vec3(u2,l),L-2.12)'}.rgb;a=mix(a,a2,.42);}
   a*=a;${q()>0?`vec3 b=textureGrad(tB,vec3(u,l),dx,dy).rgb;vec2 t=(b.xy*2.-1.)*${q()>1?'1.15':'.9'};nn+=w*normalize(n+T*t.x+B*t.y);r+=w*b.z*uM[k].z;`:`nn+=w*n;r+=w*.9*uM[k].z;`}
   c+=w*vec4(a*uT[k].rgb*uT[k].rgb,1.);}
  void one(float id,float w,vec3 n,inout vec4 c,inout vec3 nn,inout float r){int k=int(id+.5);vec3 b=pow(abs(n),vec3(5.));b/=b.x+b.y+b.z;vec3 T=vec3(0.,0.,-sign(n.x));
   if(k>=5&&k<=9||k==14){ // built things: the picture follows the wall
     if(abs(n.y)>.7)b=vec3(0.,1.,0.);else{b=vec3(1.,0.,0.);float a=atan(n.z,n.x),st=.5235988;a=floor(a/st+.5)*st;T=vec3(sin(a),0.,-cos(a));}}
   float lo=${q()>0?'.04':'.1'};if(b.y>lo)lay(id,gP,vec3(1.,0.,0.),vec3(0.,0.,-1.),n,w*b.y,c,nn,r);if(b.x>lo)lay(id,gP,T,vec3(0.,1.,0.),n,w*b.x,c,nn,r);if(b.z>lo)lay(id,gP,vec3(sign(n.z),0.,0.),vec3(0.,1.,0.),n,w*b.z,c,nn,r);}
  `+s.fragmentShader.replace('#include <map_fragment>',`{vec3 n=normalize(gNw);vec3 w=gW.xyz/max(.001,gW.x+gW.y+gW.z);float e=gn(gP*2.7)*.5+gn(gP*6.1)*.25;w=w*(.55+e);w=pow(w,vec3(3.));w/=w.x+w.y+w.z;
   vec4 c=vec4(0.);vec3 nn=vec3(0.);float r=0.;gM=0.;gG=vec3(0.);
   gDX=dFdx(gP);gDY=dFdy(gP);if(gI.y==gI.x&&gI.z==gI.x)w=vec3(1.,0.,0.);if(w.x>${q()>0?'.03':'.08'})one(gI.x,w.x,n,c,nn,r);if(w.y>${q()>0?'.03':'.08'})one(gI.y,w.y,n,c,nn,r);if(w.z>${q()>0?'.03':'.08'})one(gI.z,w.z,n,c,nn,r);
   vec3 a=c.rgb/max(c.a,.001);r/=max(c.a,.001);nn=normalize(nn);
   int k=int((w.x>=w.y&&w.x>=w.z?gI.x:w.y>=w.z?gI.y:gI.z)+.5);float kw=w.x*float(int(gI.x+.5)==k)+w.y*float(int(gI.y+.5)==k)+w.z*float(int(gI.z+.5)==k);
   if(uV[k].w>0.){float v=abs(gn(gP*5.3)+gn(gP*13.)*.5-.75),g=smoothstep(.10,.02,v)*smoothstep(.42,.62,gn(gP*3.3+7.))*smoothstep(.4,.85,kw);a=mix(a,uV[k].rgb*uV[k].rgb*(.35+.5*gn(gP*41.)),g);r=mix(r,.22,g);gM=g*(uV[k].w<1.01?.85:.1);gG=uV[k].rgb*g*(uV[k].w-1.)*(.8+.3*sin(wt*1.6+gP.x+gP.z));nn=normalize(nn+(vec3(gn(gP*31.),gn(gP*33.+5.),gn(gP*29.+9.))-.5)*g*1.1);}
   // big soft light and dark patches, so wide land does not look like one stamp
   if(k<5)a*=.78+.44*gn(vec3(gP.x*.13,gP.y*.1,gP.z*.13));
   if(k==0){float d=gn(vec3(gP.xz*.21,3.));a=mix(a,a*vec3(1.22,1.08,.72),smoothstep(.45,.85,d)*.55);}
   // wet sand and wet rock by the water, and rain on flat ground
   float wet=gP.y<sea+.81?smoothstep(sea+.55+.25*gn(gP*1.3),sea-.05,gP.y):0.,pud=0.;if(rain>0.){wet=max(wet,rain*.75*gL);pud=rain*gL*smoothstep(.965,.995,n.y)*smoothstep(.56,.7,gn(vec3(gP.xz*1.05,1.)));}
   a*=1.-wet*.45;r=mix(r,r*.45,wet);nn=normalize(mix(nn,n,pud));r=mix(r,.04,pud);a*=1.-pud*.4;
   // a soft ring where you aim, in place of the cell lines
   if(aimP.w>0.){float d=distance(gP,aimP.xyz);a*=1.+.9*smoothstep(.13,.0,abs(d-.52));}
   diffuseColor.rgb=a;gR=clamp(r,.04,1.);gN=nn;gO=gW.w;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
  .replace('#include <normal_fragment_maps>','normal=normalize(normalMatrix*gN);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gG;')
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=gO;reflectedLight.indirectSpecular*=gO*gO;');
  s.vertexShader=s.vertexShader.replace(/flat varying/g,'flat out');s.fragmentShader=s.fragmentShader.replace('flat varying','flat in')}})}
// ---------- From cells to smooth ground ----------
const MG=4,GX=2*(CS+2*MG)+6,GZ=3*(CS+2*MG)+6,GY=HT+2,GN=GX*GZ*GY,vid=[new Int32Array(GN).fill(-1),new Int32Array(GN).fill(-1)];
const CU=[[1,-1],[1,1],[0,2],[-1,1],[-1,-1],[0,-2]]; // the six corners, in half steps
const noise=(x,y,z)=>{const s=Math.sin;return s(x*1.7+s(z*1.1)*1.3)*s(y*2.1+x*.6)+.6*s(z*2.3+y*1.7+s(x*.9))*s(x*2.9-z*1.3)};
const own=new Uint8Array((CS+2*MG)*(CS+2*MG)*HT);
function shape(qx,qz){
 const X0=qx*CS,Z0=qz*CS,x0=X0-MG,z0=Z0-MG,nW=CS+2*MG,props=[],trees=[];
 const lab=(x,y,z)=>x-x0+(z-z0)*nW+y*nW*nW;
 // whole trees first: a trunk standing on the ground with enough leaves round its top
 own.fill(0);
 for(let z=Math.max(1,z0);z<Math.min(D-1,z0+nW);z++)for(let x=Math.max(1,x0);x<Math.min(W-1,x0+nW);x++){const h=tops[x+z*W];
  for(let y=2;y<h;y++){const i=x+z*W+y*N;if(cells[i]!==5||!SOIL[cells[i-N]])continue;let t=y;while(t<HT-1&&cells[x+z*W+(t+1)*N]===5)t++;const c=get(x,t+1,z);if(t-y<2||!LEAF(c)){y=t;continue}
   let n=0,top=t+1;while(top<HT-1&&LEAF(get(x,top+1,z)))top++;for(let e=0;e<6;e++){const o=nb(z,e);for(let k=0;k<3;k++)if(get(x+o[0],t+k,z+o[1])===c)n++}if(n<9){y=t;continue}
   for(let yy=y;yy<=t;yy++)own[lab(x,yy,z)]=1;let big=0;disc(x,z,3,(a,b,d)=>{if(a<x0||b<z0||a>=x0+nW||b>=z0+nW)return;for(let yy=t-1;yy<=top;yy++)if(get(a,yy,b)===c){own[lab(a,yy,b)]=1;if(d===3)big=1}});
   if(x>=X0&&x<X0+CS&&z>=Z0&&z<Z0+CS)trees.push([x,y,z,(top+1-y)*H,c,big]);y=t}}
 const kind=(x,y,z)=>{const c=get(x,y,z);if(!c)return 0;if(SOIL[c])return 1;if(WALL[c])return 2;if(c===GLASS)return 3;if(c===5)return x<x0||z<z0||x>=x0+nW||z>=z0+nW||own[lab(x,y,z)]?0:1;return 0};
 const P=[[],[]],F=[[],[]],ov=[[],[]],used=[[],[]];
 const vert=(s,ux,uz,y)=>{const k=ux-(2*x0-2)+(uz-(3*z0-3))*GX+y*GX*GZ,m=vid[s];let v=m[k];if(v<0){v=m[k]=P[s].length/3;used[s].push(k);P[s].push(ux*SX/2,y*H,uz*R/2)}return v};
 const pin=[],glass=[];
 for(let z=Math.max(0,z0);z<Math.min(D,z0+nW);z++)for(let x=Math.max(0,x0);x<Math.min(W,x0+nW);x++){const h=tops[x+z*W],ns=z&1?ODD:EVEN,ux=2*x+(z&1),uz=3*z,inn=x>=X0&&x<X0+CS&&z>=Z0&&z<Z0+CS;
  for(let y=1;y<h;y++){const c=cells[x+z*W+y*N];if(!c)continue;const k=kind(x,y,z);
   if(!k){if(inn&&!own[lab(x,y,z)]&&(LEAF(c)||c===19||c===20))props.push([x,y,z,c]);continue}
   if(k===3){if(inn)glass.push([x,y,z]);continue}
   const s=k-1,m=MID[c],V=P[s],Q=F[s];
   for(let i=0;i<8;i++){const nx=i<6?x+ns[i][0]:x,nz=i<6?z+ns[i][1]:z,ny=i===6?y+1:i===7?y-1:y,b=kind(nx,ny,nz);if(b===k)continue;
    if(b&&b!==3&&s===1){if(i===7){ // a wall goes a little into the ground, so no gap shows
       for(let e=0;e<6;e++){const a=ns[e];if(kind(x+a[0],y,z+a[1])!==2){const A=CU[e],C=CU[(e+1)%6];Q.push(vert(1,ux+A[0],uz+A[1],y-1),vert(1,ux+C[0],uz+C[1],y-1),vert(1,ux+C[0],uz+C[1],y),vert(1,ux+A[0],uz+A[1],y),m,inn?e:e|16)}}}else if(i<6&&b===1){const A=CU[i],C=CU[(i+1)%6];Q.push(vert(1,ux+A[0],uz+A[1],y),vert(1,ux+C[0],uz+C[1],y),vert(1,ux+C[0],uz+C[1],y+1),vert(1,ux+A[0],uz+A[1],y+1),m,i|16)}continue}
    if(i<6){const A=CU[i],C=CU[(i+1)%6];Q.push(vert(s,ux+A[0],uz+A[1],y),vert(s,ux+C[0],uz+C[1],y),vert(s,ux+C[0],uz+C[1],y+1),vert(s,ux+A[0],uz+A[1],y+1),m,inn?i:i|16);if(s===0&&b===2)pin.push(Q[Q.length-6],Q[Q.length-5],Q[Q.length-4],Q[Q.length-3])}
    else{const yy=i===6?y+1:y,ce=vert(s,ux,uz,yy),r=CU.map(o=>vert(s,ux+o[0],uz+o[1],yy));if(s===0&&b===2)pin.push(ce,...r);for(let e=0;e<6;e++)Q.push(ce,r[e],r[(e+1)%6],-1,m,inn?i:i|16)}}}}
 // smoothing: every point drifts to the middle of its neighbours, but never far from its cell
 const out={p:[],n:[],i:[],w:[],l:[]};
 let wallP=null;const mesh=s=>{const p0=Float32Array.from(P[s]),n=p0.length/3,f=F[s];if(!n)return;let p=p0.slice();const sx=new Float32Array(n*3),ct=new Float32Array(n),hold=new Uint8Array(n);if(s===0)for(const v of pin){hold[v]=1;if(wallP){const w=vid[1][used[0][v]];if(w>=0){hold[v]=2;for(let e=0;e<3;e++)p0[v*3+e]=p[v*3+e]=wallP[w*3+e]}}}
  const add=(a,b)=>{for(let e=0;e<3;e++){sx[a*3+e]+=p[b*3+e];sx[b*3+e]+=p[a*3+e]}ct[a]++;ct[b]++};
  for(let it=0;it<(s?3:5);it++){sx.fill(0);ct.fill(0);for(let j=0;j<f.length;j+=6){const[a,b,c,d]=[f[j],f[j+1],f[j+2],f[j+3]];if(s===0){if(d<0){add(a,b);add(b,c)}else{add(a,b);add(b,c);add(c,d);add(d,a)}}else if(d>=0){add(a,b);add(d,c)}}
   const k=s?.5:.62,lx=s?.33:.25,ly=s?0:.43;for(let v=0;v<n;v++){if(!ct[v]||hold[v]===2)continue;for(let e=0;e<3;e++){const L=e===1?(hold[v]?.04:ly):hold[v]?.12:lx,j=v*3+e,g=p[j]+(sx[j]/ct[v]-p[j])*k;p[j]=g<p0[j]-L?p0[j]-L:g>p0[j]+L?p0[j]+L:g}}}
  if(s)wallP=p;
  // what each point is made of: the cells round it vote
  const vm=new Uint8Array(n).fill(255),vc=new Uint8Array(n),vo=new Float32Array(n);
  const nr=new Float32Array(n*3);const tri=(a,b,c)=>{const ax=p[a*3],ay=p[a*3+1],az=p[a*3+2],ux=p[b*3]-ax,uy=p[b*3+1]-ay,uz=p[b*3+2]-az,vx=p[c*3]-ax,vy=p[c*3+1]-ay,vz=p[c*3+2]-az,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const v of[a,b,c]){nr[v*3]+=x;nr[v*3+1]+=y;nr[v*3+2]+=z}};
  if(s===0){for(let j=0;j<f.length;j+=6){const d=f[j+3],m=f[j+4],g=f[j+5]&15;if(d<0){tri(f[j],g===7?f[j+1]:f[j+2],g===7?f[j+2]:f[j+1]);}else{tri(f[j],f[j+2],f[j+1]);tri(f[j],d,f[j+2])}
     const wt=(m>=16&&m<=20||m===12?5:0)+(m===0?g===6?14:9:g===6?3:1);for(let e=0;e<4;e++){const v=f[j+e];if(v<0)continue;if(vm[v]===m)vc[v]=Math.min(250,vc[v]+wt);else if(vm[v]===255||vc[v]<wt){vm[v]=m;vc[v]=wt}else vc[v]-=wt>>1}}
   // rock gets real bumps, soil soft ones
   for(let v=0;v<n;v++){if(hold[v])continue;const l=Math.hypot(nr[v*3],nr[v*3+1],nr[v*3+2])||1,m=vm[v],a=(m===2||m>=15?.12:m===1?.05:.03)*noise(p0[v*3],p0[v*3+1],p0[v*3+2]);p[v*3]+=nr[v*3]/l*a;p[v*3+1]+=nr[v*3+1]/l*a;p[v*3+2]+=nr[v*3+2]/l*a}
   nr.fill(0);for(let j=0;j<f.length;j+=6){const d=f[j+3],g=f[j+5]&15;if(d<0)tri(f[j],g===7?f[j+1]:f[j+2],g===7?f[j+2]:f[j+1]);else{tri(f[j],f[j+2],f[j+1]);tri(f[j],d,f[j+2])}}
   for(let v=0;v<n;v++){const l=Math.hypot(nr[v*3],nr[v*3+1],nr[v*3+2])||1;for(let e=0;e<3;e++)nr[v*3+e]/=l;const y=nr[v*3+1];if(vm[v]===0&&y<.5)vm[v]=y<.3?2:1;if(vm[v]===4&&y<.42)vm[v]=2;if(vm[v]===3&&y<.3)vm[v]=2;
    // shade: how much sky does this point see?
    const[a,b]=toCell(p0[v*3],p0[v*3+2]);let hi=0,cn=0;for(let e=-1;e<6;e++){const o=e<0?[0,0]:nb(b,e),X=a+o[0],Z=b+o[1];if(X<0||Z<0||X>=W||Z>=D)continue;cn++;let t=tops[X+Z*W];while(t>1&&(LEAF(cells[X+Z*W+(t-1)*N])||cells[X+Z*W+(t-1)*N]===5))t--;hi+=Math.min(3,Math.max(0,t*H-p0[v*3+1]-.1))}vo[v]=Math.max(.62,1-hi/(cn||1)*.2)}
  }
  const sides=s?new Float32Array(n*3):null;if(s){for(let j=0;j<f.length;j+=6){if(f[j+3]<0)continue;const[a,b,c,d]=[f[j],f[j+1],f[j+2],f[j+3]],ux=p[b*3]-p[a*3],uz=p[b*3+2]-p[a*3+2],x=uz,z=-ux;for(const v of[a,b,c,d]){sides[v*3]+=x;sides[v*3+2]+=z}}for(let v=0;v<n;v++){const l=Math.hypot(sides[v*3],sides[v*3+2])||1;sides[v*3]/=l;sides[v*3+2]/=l}}
  for(let j=0;j<f.length;j+=6){if(f[j+5]&16)continue;const g=f[j+5]&15,d=f[j+3],m=f[j+4],T=d<0?[g===7?[f[j],f[j+1],f[j+2]]:[f[j],f[j+2],f[j+1]]]:[[f[j],f[j+2],f[j+1]],[f[j],d,f[j+2]]];
   for(const t of T){const ma=s?[m,m,m]:[vm[t[0]],vm[t[1]],vm[t[2]]];t.forEach((v,e)=>{out.p.push(p[v*3],p[v*3+1],p[v*3+2]);if(s===0)out.n.push(nr[v*3],nr[v*3+1],nr[v*3+2]);else if(d<0)out.n.push(0,g===7?-1:1,0);else out.n.push(sides[v*3],0,sides[v*3+2]);out.i.push(ma[0],ma[1],ma[2]);const o=s?(g===7?.55:.92):vo[v];out.w.push(e===0?255:0,e===1?255:0,e===2?255:0,o*255);out.l.push(o>.9?255:0)})}}
 };mesh(1);mesh(0);for(const s of[0,1])for(const k of used[s])vid[s][k]=-1;
 return{out,props,trees,glass,X0,Z0}}
function geo(o){const g=new THREE.BufferGeometry(),B=THREE.BufferAttribute;g.setAttribute('position',new B(new Float32Array(o.p),3));const n=new Int8Array(o.n.length/3*4);for(let i=0,j=0;i<o.n.length;i+=3,j+=4){n[j]=o.n[i]*127;n[j+1]=o.n[i+1]*127;n[j+2]=o.n[i+2]*127}const ib=new THREE.InterleavedBuffer(n,4);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,0,true));
 g.setAttribute('mi',new B(new Uint8Array(o.i),3));g.setAttribute('mw',new B(new Uint8Array(o.w),4,true));g.setAttribute('lt',new B(new Uint8Array(o.l),1,true));g.computeBoundingSphere();return g}
// ---------- Models ----------
const M={};let ctx,ground,glassM,scene;
function bake(o){const m=o.matrixWorld,g0=o.geometry,g=new THREE.BufferGeometry();for(const k of['position','normal','uv']){const a=g0.attributes[k];if(!a)continue;const s=k==='uv'?2:3,arr=a.array||a.data.array,nm=a.normalized?(arr instanceof Int8Array?127:arr instanceof Uint8Array?255:arr instanceof Int16Array?32767:65535):1,f=new Float32Array(a.count*s);for(let i=0;i<a.count;i++){f[i*s]=a.getX(i)/nm;f[i*s+1]=a.getY(i)/nm;if(s>2)f[i*s+2]=a.getZ(i)/nm}g.setAttribute(k,new THREE.BufferAttribute(f,s))}if(g0.index)g.setIndex(g0.index);const t=o.material&&o.material.map;if(t&&g.attributes.uv){const u=g.attributes.uv,r=t.repeat,f=t.offset;if(r.x!==1||r.y!==1||f.x||f.y){for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*r.x+f.x,u.getY(i)*r.y+f.y)}}g.applyMatrix4(m);return g}
const plantFar={value:26},seen=new Map();
// one picture on the card for every material that uses it
const texs=new Map(),texOf=t0=>{const k=t0.uuid+t0.encoding;let t=texs.get(k);if(!t){t=t0.clone();t.needsUpdate=true;t.repeat.set(1,1);t.offset.set(0,0);t.anisotropy=4;texs.set(k,t)}return t};
// unpacks the pictures of a model away from the game's own work, and makes them smaller on phones
const MAPS=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'];
async function unpack(sc){const by=new Map();sc.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))for(const k of MAPS){const t=m[k],i=t&&t.image;if(i&&i.tagName==='IMG'){if(!by.has(i))by.set(i,new Set());by.get(i).add(t)}}});const cap=R9.q?4096:512;
 for(const[i,ts]of by){const s=Math.min(1,cap/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.max(1,Math.round(i.naturalWidth*s)),h=Math.max(1,Math.round(i.naturalHeight*s));let b=null;try{b=await createImageBitmap(i,{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'none',...(s<1?{resizeWidth:w,resizeHeight:h,resizeQuality:'high'}:{})})}catch(e){}
  if(!b||b.width!==w){b=null;if(s<1){b=document.createElement('canvas');b.width=w;b.height=h;b.getContext('2d').drawImage(i,0,0,w,h)}}if(b)for(const t of ts)t.image=b}}
function matOf(m0,o){const k=m0.uuid+JSON.stringify([o.leaf,o.tint,o.sway,!!o.fade,o.up,o.crown]);if(seen.has(k))return seen.get(k);const m=m0.clone();for(const t of['map','normalMap','roughnessMap','metalnessMap','aoMap'])if(m[t])m[t]=texOf(m[t]);if(m.transparent&&!/glass/i.test(m.name)||m.alphaTest){m.transparent=false;m.alphaTest=o.leaf?.38:.45;m.depthWrite=true}m.side=m0.side;if(o.leaf)m.side=THREE.DoubleSide;adapt(m,o);seen.set(k,m);return m}
function depthOf(m){if(!m.alphaTest)return null;return m.userData.dm||(m.userData.dm=(()=>{const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:m.map,alphaTest:m.alphaTest,side:THREE.DoubleSide});return d})())}
const pics=(u,S)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,S,S);ok(g.getImageData(0,0,S,S).data)};i.onerror=()=>no(Error(u));i.src=R9.base+u});
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=R9.base+u;s.onload=ok;s.onerror=()=>no(Error(u));document.head.append(s)});
let loader=null;const bytes=async u=>{if(window.REAL_RAW){const r=await fetch(R9.base+u);if(!r.ok)throw Error(u);return new Uint8Array(await r.arrayBuffer())}const r=await fetch(R9.base+u+'.json');if(!r.ok)throw Error(u);const t=atob((await r.json()).b64),d=new Uint8Array(t.length);for(let i=0;i<t.length;i++)d[i]=t.charCodeAt(i);return d};
let loading=null;R9.load=p=>loading||(loading=load(p));
async function load(tell=()=>{}){const S=R9.q>1?1024:R9.q?512:256,L=13;let done=0;const all=L*(R9.q?2:1)+8,tick=x=>{tell(++done/all);return x};
 await Promise.all([script('GLTFLoader.js'),script('meshopt_decoder.js')]);await MeshoptDecoder.ready;const gl=new THREE.GLTFLoader();gl.setMeshoptDecoder(MeshoptDecoder);
 const arr=async k=>{const d=new Uint8Array(S*S*4*L);await Promise.all(Array.from({length:L},(_,i)=>pics(k+i+'.jpg',S).then(a=>{d.set(a,i*S*S*4);tick()})));const t=new THREE.DataTexture2DArray(d,S,S,L);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=R9.q?8:2;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t};
 const tx=(u,f)=>new Promise((ok,no)=>new THREE.TextureLoader().load(R9.base+u,t=>{t.wrapS=THREE.RepeatWrapping;t.wrapT=f?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=4;tick();ok(t)},undefined,()=>no(Error(u))));
 loader=gl;const glb=u=>new Promise(async(ok,no)=>{let d;try{d=await bytes(u)}catch(e){no(Error(u));return}gl.parse(d.buffer,'',async g=>{await unpack(g.scene);g.scene.updateMatrixWorld(true);for(const n of g.scene.children)M[n.name]=[];g.scene.traverse(o=>{if(!o.isMesh)return;let p=o;while(p.parent!==g.scene)p=p.parent;M[p.name].push([bake(o),o.material])});tick();ok()},()=>no(Error(u)))});
 const[a,b,sk,wa]=await Promise.all([arr('a'),R9.q?arr('b'):null,tx('sky.jpg'),tx('water.jpg',1),tx('fire.webp').then(t=>{t.wrapS=THREE.ClampToEdgeWrapping;t.premultiplyAlpha=false;R9.fire=t}).catch(e=>console.error(e)),glb('trees.glb'),glb('plants.glb'),glb('rocks.glb'),glb('things.glb'),glb('tools.glb'),glb('weapons.glb'),glb('gear.glb'),glb('guns.glb').catch(e=>console.error(e))]);U.tA.value=a;U.tB.value=b;R9.sk=sk;R9.wa=wa;dress();R9.ready=true}
// ---------- Trees far away: a picture of the same tree from eight sides ----------
const TREE=[['ash',1.05],['oak',1.1],['aspen',1],['oak2',1.1]],IMP=q0=>q0>1?256:160;let impM=null,impG=null;
function impostors(){const S=IMP(R9.q),n=8,rt=new THREE.WebGLRenderTarget(S*n,S*TREE.length,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),sc=new THREE.Scene(),c=new THREE.OrthographicCamera(-.62,.62,1.08,-.16,.1,10),ren=ctx.ren;const was=ren.getClearColor(new THREE.Color()).clone(),wa=ren.getClearAlpha(),tm=ren.toneMapping;ren.toneMapping=THREE.NoToneMapping;ren.setClearColor(0x3a4a2a,0);ren.setRenderTarget(rt);ren.clear();const ac=ren.autoClear;ren.autoClear=false;
 TREE.forEach(([k],r)=>{const g=new THREE.Group();for(const[ge,m]of M[k]){const b=new THREE.MeshBasicMaterial({map:m.map,alphaTest:m.alphaTest||m.transparent?.35:0,side:THREE.DoubleSide});g.add(new THREE.Mesh(ge,b))}sc.add(g);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;c.position.set(Math.sin(a)*4,.46,Math.cos(a)*4);c.lookAt(0,.46,0);rt.viewport.set(i*S,r*S,S,S);rt.scissor.set(i*S,r*S,S,S);rt.scissorTest=true;ren.setRenderTarget(rt);ren.render(sc,c)}sc.remove(g)});
 ren.setRenderTarget(null);ren.autoClear=ac;ren.toneMapping=tm;ren.setClearColor(was,wa);
 impG=new THREE.PlaneGeometry(1.24,1.24);impG.translate(0,.46,0);
 const m=new THREE.MeshStandardMaterial({map:rt.texture,alphaTest:.42,roughness:1,side:THREE.DoubleSide});
 impM=adapt(m,{key:'imp',more:s=>{s.vertexShader='attribute float row;varying float iR;varying float iA;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;{vec3 o=(modelMatrix*instanceMatrix[3]).xyz;vec2 d=normalize(cameraPosition.xz-o.xz);float a=atan(d.x,d.y);float sc=length(instanceMatrix[0].xyz),ro=atan(instanceMatrix[2].x,instanceMatrix[2].z);iA=mod(floor((a-ro)/.7853982+.5)+16.,8.);iR=row;
   vec3 wp=vec3(d.y*position.x,position.y,-d.x*position.x);float l=a-ro;transformed=vec3(cos(-ro)*wp.x+sin(-ro)*wp.z,wp.y,-sin(-ro)*wp.x+cos(-ro)*wp.z);}`)
   .replace('#include <defaultnormal_vertex>',`vec3 transformedNormal;{vec3 o=(modelMatrix*instanceMatrix[3]).xyz;vec2 d=normalize(cameraPosition.xz-o.xz);vec3 n=normalize(vec3(d.y*position.x*1.5+d.x*.55,(position.y-.45)*1.6+.35,-d.x*position.x*1.5+d.y*.55));transformedNormal=(viewMatrix*vec4(n,0.)).xyz;}`);
  s.fragmentShader='varying float iR;varying float iA;\n'+s.fragmentShader.replace('#include <map_fragment>',`{vec4 t=texture2D(map,vec2((iA+clamp(vUv.x,.01,.99))/8.,(iR+clamp(vUv.y,.01,.99))/${TREE.length}.));if(t.a<.22)discard;vec3 c=t.rgb/max(t.a,.3);
    #ifdef USE_COLOR
    if(c.g>c.r*1.08){float l=dot(c,vec3(.25,.65,.1));c=mix(c,vColor.rgb*l*TINT,.92);}
    #endif
    diffuseColor.rgb=c;}`.replace('TINT',(LT*1.35).toFixed(2))).replace('#include <color_fragment>','').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')}})}
const LT=2.7;
// ---------- Sky, water, and hooks into the game's own objects ----------
function dress(){const{ren,sky,skyU,sea,seaU,clouds,bits}=ctx;ground=groundMat();impostors();
 clouds.material.visible=false;
 skyU.ck={value:R9.sk};sky.material=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:sky.material.vertexShader,fragmentShader:`varying vec3 d;uniform vec3 hi,lo,sd,sc;uniform float nt,du,rl,tm,rn;uniform sampler2D ck;
 float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 n=normalize(d);float s=max(dot(n,sd),0.),up=max(n.y,0.);
 // clear air: deep above, pale and hazy at the edge, brighter round the sun
 vec3 day=mix(vec3(.62,.75,.88),vec3(.14,.34,.66),pow(smoothstep(0.,.75,up),.55));day=mix(day,vec3(.80,.86,.90),exp(-up*9.)*.75);
 vec3 eve=mix(vec3(.95,.52,.28),vec3(.20,.24,.44),pow(smoothstep(0.,.55,up),.6));float az=.5+.5*dot(normalize(n.xz+1e-4),normalize(sd.xz+1e-4));eve=mix(mix(vec3(.52,.42,.50),vec3(.2,.24,.42),smoothstep(0.,.5,up)),eve,az);
 vec3 ngt=mix(vec3(.10,.13,.21),vec3(.016,.026,.06),pow(smoothstep(0.,.6,up),.6));
 vec3 c=mix(day,eve,clamp(du,0.,1.));c=mix(c,ngt,nt);if(rl<.5)c=mix(lo,hi,pow(clamp(n.y*1.7,0.,1.),.65));
 vec3 sl=mix(vec3(1.,.93,.80),vec3(1.,.55,.25),du);float dayk=1.-nt;
 c+=sl*(pow(s,8.)*.10+pow(s,60.)*.22+pow(s,500.)*.5)*mix(1.,.25,nt)*(1.-rn*.8);
 if(n.y>.02){vec3 g=floor(n*140.);float k=h(g);c+=nt*step(.9972,k)*(.4+.6*h(g+3.))*smoothstep(.45,.05,length(fract(n*140.)-.5))*smoothstep(.02,.25,n.y)*.9;}
 float disc=smoothstep(.99955,.9997,s);vec3 dc=mix(vec3(1.35,1.25,1.05)*1.25,vec3(.9,.93,1.),nt);
 if(rl>.5){ // photographed clouds, lit by the sun of the hour
  float u=atan(n.z,n.x)/6.2831853+.5+tm*.00035,v=1.-acos(clamp(n.y,-1.,1.))/1.5707963;vec2 k=textureLod(ck,vec2(u,clamp(v,.004,.996)),0.).rg;float a=smoothstep(.06,.75,k.r)*smoothstep(-.01,.05,n.y);a=max(a,rn*.92*smoothstep(-.02,.2,n.y+.1));
  vec3 lit=mix(vec3(1.,.99,.97),vec3(1.,.62,.42),du),shd=mix(vec3(.50,.55,.64),vec3(.40,.30,.40),du);vec3 cc=mix(shd,lit,smoothstep(.45,1.,k.g));cc+=sl*pow(s,12.)*.25;cc=mix(cc,vec3(.45,.48,.52)*(.75+.35*k.g),rn);cc=mix(cc,mix(vec3(.05,.065,.11),vec3(.16,.19,.28),k.g),nt);
  c=mix(c,cc,a*.95);disc*=1.-a*.97;}
 c=mix(c,dc,disc);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 }`});
 seaU.nm={value:R9.wa};seaU.nt=skyU.nt;const S0=sea.material,f0=S0.fragmentShader,landFn=f0.slice(f0.indexOf('bool land('),f0.indexOf('void main'));
 sea.material=new THREE.ShaderMaterial({uniforms:seaU,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:S0.vertexShader,fragmentShader:f0.slice(0,f0.indexOf('bool land('))+`uniform sampler2D nm;uniform float nt;`+landFn+`
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 k=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5);return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
 void main(){vec2 x=w.xz;if(land(x)&&land(x+vec2(2.,0.))&&land(x-vec2(2.,0.))&&land(x+vec2(0.,2.))&&land(x-vec2(0.,2.)))discard;
 vec2 u=vec2((x.x/${SX.toFixed(5)}+.25)/${W}.,(x.y/${SZ.toFixed(5)}+.5)/${D}.);float g=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 e=vec2(.9/${W}.,.9/${D}.);g=(texture2D(h,u).r*2.+texture2D(h,u+vec2(e.x,0.)).r+texture2D(h,u-vec2(e.x,0.)).r+texture2D(h,u+vec2(0.,e.y)).r+texture2D(h,u-vec2(0.,e.y)).r)/6.*51.;}float dp=max(0.,(${SEAY.toFixed(3)}-g*${H}+.18));
 vec3 a=texture2D(nm,x*.045+vec2(t*.012,t*.007)).xyz*2.-1.,b=texture2D(nm,x*.13+vec2(-t*.02,t*.016)).xyz*2.-1.,c0=texture2D(nm,x*.41+vec2(t*.03,-t*.035)).xyz*2.-1.;float fl=1./(1.+z*.02);vec3 n=normalize(vec3((a.xy*.5+b.xy*.45+c0.xy*.35*fl)*.30*(.35+.65*smoothstep(0.,1.5,dp)),1.)).xzy;
 vec3 vd=normalize(cp-w);if(vd.y<0.)n=-n;float fr=.02+.98*pow(1.-max(dot(n,vd),0.),5.);vec3 e=reflect(-vd,n);vec3 rc=mix(lo,hi,pow(clamp(e.y*1.7,0.,1.),.65));
 if(mOn>.5){vec4 m=mm*vec4(w,1.);vec2 mu=m.xy/m.w+n.xz*vec2(.22,.5)/(1.+z*.03);rc=texture2D(mi,clamp(mu,.002,.998)).rgb;}
 // light is lost with depth: red first, then green
 vec3 body=mix(vec3(.30,.52,.50),vec3(.035,.17,.23),1.-exp(-dp*.42))*l;float al=1.-exp(-dp*.75);
 // waves running up the beach
 float sw=sin(t*.55+vn(x*.12)*6.28),ed=dp+sw*.10+vn(x*.9+t*.05)*.10-.05,line=smoothstep(.34,.10,ed)*smoothstep(-.06,.05,ed),sec=smoothstep(.10,.0,abs(ed-.62-.12*sw))*.35,fm=(line+sec)*smoothstep(.34,.72,vn(x*3.1+t*.12)*.6+vn(x*9.3-t*.2)*.4+.12);
 vec3 c=mix(body,rc,clamp(fr+.05*smoothstep(0.,2.,dp),0.,1.));float aa=clamp(max(al*.96,fr),0.,1.)*smoothstep(0.,.10,dp);
 vec3 hv=normalize(vd+normalize(sd));c+=sc*l*(pow(max(dot(n,hv),0.),420.)*1.6+pow(max(dot(n,hv),0.),60.)*.10)*(1.-nt*.6);c=mix(c,vec3(.93,.95,.95)*l,clamp(fm,0.,.9));aa=max(aa,fm*.9);
 float f=smoothstep(45.,160.,z);gl_FragColor=vec4(mix(c,fc,f),mix(aa,1.,f));
 #include <tonemapping_fragment>
 }`});
 glassM=adapt(new THREE.MeshStandardMaterial({color:0xdfeeee,roughness:.06,metalness:0,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}),{key:'glass'});
 {const g=M.r3[0][0].clone();g.computeBoundingSphere();const k=.045/g.boundingSphere.radius;bits.geometry=g.scale(k,k,k).center()}
}
R9.attach=c=>{if(!c.scene.environment)c.scene.environment=new THREE.PMREMGenerator(c.ren).fromCubemap(new THREE.WebGLCubeRenderTarget(16,{generateMipmaps:false}).texture).texture;ctx=c;scene=c.scene;R9.q=c.q;R9.ease(R9.k)};
// ---------- Instances ----------
const AX=new V3(0,1,0),mt=new THREE.Matrix4(),qt=new THREE.Quaternion(),sv=new V3(),pv=new V3(),col=new THREE.Color();
const IDF=()=>new THREE.Matrix4();
// list: [x,y,z,turn,scale x,scale y,colour?]
function crowd(name,list,mid,o){const out=[];if(o.thin)for(let i=list.length-1;i>0;i--){const j=hash(i,list.length,7)*(i+1)|0,t=list[i];list[i]=list[j];list[j]=t}if(!list.length||!M[name])return out;let bs=null;for(const[g,m0]of M[name]){const leaf=o.leafy&&(m0.alphaTest||m0.transparent||/leaf|L/.test(m0.name)&&m0.alphaTest>0),m=matOf(m0,leaf?{leaf:1,tint:o.tint||0,sway:o.sway||0,fade:o.fade,up:o.up,crown:o.crown}:{sway:o.sway||0,fade:o.fade});
  const s=new THREE.BufferGeometry();s.index=g.index;for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);if(!bs){const b=new THREE.Box3();for(const d of list)b.expandByPoint(pv.set(d[0],d[1],d[2]));b.min.addScalar(-(o.size||1)*1.1);b.max.addScalar((o.size||1)*1.1);bs=b.getBoundingSphere(new THREE.Sphere())}s.boundingSphere=bs;
  const I=new THREE.InstancedMesh(s,m,list.length);if(leaf&&o.tint)I.setColorAt(0,col);list.forEach((d,i)=>{qt.setFromAxisAngle(AX,d[3]);if(d[7])qt.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(d[7],0,d[8])));mt.compose(pv.set(d[0],d[1],d[2]),qt,sv.set(d[4],d[5],d[4]));I.setMatrixAt(i,mt);if(leaf&&o.tint)I.setColorAt(i,col.setRGB(...d[6]))});
  I.matrixAutoUpdate=false;I.castShadow=!!o.shadow;I.receiveShadow=true;const dm=depthOf(m);if(dm)I.customDepthMaterial=dm;I.userData={sh:!!o.shadow,n:o.near||0,f:o.far,all:o.thin?list.length:0};out.push(I)}return out}
const PET={7:[.95,.42,.52],8:[.95,.58,.12],9:[.50,.34,.78]};
// the height of the smooth ground right here
const pos=[];
R9.ground=(x,y,z,up=.7,down=.8)=>{let best=null,bd=9;const[a,b]=toCell(x,z),i=(a/CS|0)+(b/CS|0)*Math.ceil(W/CS),c=ctx.chunks[i];for(const j of[i]){const m=ctx.chunks[j]&&ctx.chunks[j][0];if(!m||!m.userData.grid)continue;const g=m.userData.grid,p=m.geometry.attributes.position.array,l=g.get(a+b*W);if(!l)continue;for(const k0 of l){const k=k0*9,ax=p[k],az=p[k+2],bx=p[k+3]-ax,bz=p[k+5]-az,ex=p[k+6]-ax,ez=p[k+8]-az,d=bx*ez-ex*bz;if(Math.abs(d)<1e-6)continue;const u=((x-ax)*ez-ex*(z-az))/d,v=(bx*(z-az)-(x-ax)*bz)/d;if(u<-.02||v<-.02||u+v>1.02)continue;const h=p[k+1]+u*(p[k+4]-p[k+1])+v*(p[k+7]-p[k+1]),e=h-y;if(e<up&&e>-down&&Math.abs(e)<bd){bd=Math.abs(e);best=h}}}return best};
function gridOf(g){const p=g.attributes.position.array,G=new Map();for(let k=0;k<p.length/9;k++){const j=k*9,x0=Math.min(p[j],p[j+3],p[j+6]),x1=Math.max(p[j],p[j+3],p[j+6]),z0=Math.min(p[j+2],p[j+5],p[j+8]),z1=Math.max(p[j+2],p[j+5],p[j+8]);const s=new Set();for(const X of[x0,(x0+x1)/2,x1])for(const Z of[z0,(z0+z1)/2,z1]){const[a,b]=toCell(X,Z);s.add(a+b*W)}for(const c of s){const l=G.get(c);l?l.push(k):G.set(c,[k])}}return G}
R9.build=i=>{const t0=performance.now(),QX=Math.ceil(W/CS),qx=i%QX,qz=i/QX|0,s=shape(qx,qz),out=[];const g=s.out.p.length?geo(s.out):null;
 if(g){const m=new THREE.Mesh(g,ground);m.castShadow=m.receiveShadow=true;m.userData.grid=gridOf(g);ctx.chunks[i]=[m];out.push(m)}else{ctx.chunks[i]=[null];out.push(null)}
 const mid=[cx(s.X0+8,0),cz(s.Z0+8)],gy=(x,y,z)=>{const h=R9.ground(x,y,z);return h===null?y:h};
 // trees
 const near={},far=[];for(const[x,y,z,hh,c,big]of s.trees){const r=hash(x,z,61),k=c===8?(r<.6?1:3):r<.42?0:r<.8?1:3,px=cx(x,z),pz=cz(z),sy=hh*TREE[k][1]*(1+.14*r),sx=sy*(big?1.12:.98),v=.85+hash(x,z,62)*.3,p=PET[c],d=[px,gy(px,y*H,pz)-.08,pz,hash(x,z,63)*6.28,sx,sy,[p[0]*v,p[1]*v*(.9+.2*r),p[2]*v]];(near[k]=near[k]||[]).push(d);far.push([d,k])}
 const TN=[12,20,30][R9.q];for(const k in near)out.push(...crowd(TREE[k][0],near[k],mid,{leafy:1,tint:LT,sway:.022,shadow:1,far:TN,size:9,crown:1}));
 if(far.length){const e=impG.clone();e.boundingSphere=new THREE.Sphere(new V3(mid[0],far[0][0][1]+3,mid[1]),22);e.setAttribute('row',new THREE.InstancedBufferAttribute(new Float32Array(far.map(f=>f[1])),1));const I=new THREE.InstancedMesh(e,impM,far.length);far.forEach(([d],n)=>{qt.setFromAxisAngle(AX,d[3]);I.setMatrixAt(n,mt.compose(pv.set(d[0],d[1],d[2]),qt,sv.set(d[4],d[5],d[4])));I.setColorAt(n,col.setRGB(...d[6]))});I.matrixAutoUpdate=false;I.userData={n:TN,f:1e3};out.push(I)}
 // loose leaves, bushes
 const bag={},put=(k,d)=>(bag[k]=bag[k]||[]).push(d);for(const[x,y,z,c]of s.props){const r=hash(x,z,y+70),px=cx(x,z),pz=cz(z);if(LEAF(c)){const p=PET[c];put('loose',[px,y*H-.1,pz,r*6.28,1.25,1.05,p])}else put(c===19?'shrub0':'bush2',[px,gy(px,y*H,pz)-.05,pz,r*6.28,c===19?.72:1.15,c===19?.72:1,[.45,.62,.3]])}
 if(bag.loose)out.push(...crowd('bush1',bag.loose,mid,{leafy:1,tint:LT,sway:.01,shadow:1,far:[50,70,90][R9.q],size:2}));if(bag.shrub0)out.push(...crowd('shrub0',bag.shrub0,mid,{leafy:1,sway:.02,shadow:1,far:[34,48,70][R9.q],size:2}));if(bag.bush2)out.push(...crowd('bush2',bag.bush2,mid,{leafy:1,sway:.02,shadow:1,far:[34,48,70][R9.q],size:2}));
 // grass, flowers, ferns and stones on free ground
 const sc={},add=(k,d)=>(sc[k]=sc[k]||[]).push(d),dens=[2,5,9][R9.q];for(let z=s.Z0;z<s.Z0+CS;z++)for(let x=s.X0;x<s.X0+CS;x++){const c0=x+z*W;if(x<1||z<1||x>=W-1||z>=D-1)continue;for(let y=tops[c0];y>1;y--){const c=cells[c0+(y-1)*N],a=y<HT?cells[c0+y*N]:0;if(a||!SOIL[c]){if(a&&!LEAF(a)&&a!==5)break;continue}const lush=hash(x>>2,z>>2,80)*.5+hash(x,z,81)*.5;
   if(c===1&&y*H>SEAY+.3)for(let k=0;k<dens;k++){const r=hash(x,z,90+k),r2=hash(x,z,100+k),r3=hash(x,z,110+k);if(r3>.55+lush*.5)continue;const px=cx(x,z)+(r-.5)*1.1,pz=cz(z)+(r2-.5)*.95,h=R9.ground(px,y*H,pz);if(h===null||h<SEAY+.25)continue;const sz=(1.1+r3*1.5)*(.85+lush*.5);add('g'+(r*7|0),[px,h-.015,pz,r2*6.28,sz*1.25,sz])}
   const u=hash(x,z,23),px=cx(x,z)+(u*7%1-.5)*.6,pz=cz(z)+(u*13%1-.5)*.6;if(c===1&&u>.88){const h=R9.ground(px,y*H,pz);if(h!==null&&h>SEAY+.3){const e=u*97%1;if(e<.3)add('fern'+(e<.15?0:1),[px,h-.02,pz,u*600,.9+e,.9+e]);else if(e<.5)add('dan'+(e<.4?0:1),[px,h,pz,u*600,1.3,1.3]);else if(e<.72)add('per'+(e<.6?0:1),[px,h,pz,u*600,1.4,1.3]);else if(e<.9)add('cel'+(e<.8?0:1),[px,h,pz,u*600,1.3,1.3]);else add('gaz'+(e<.95?0:1),[px,h,pz,u*600,.45,.45])}}
   else if(u<(c===3?.06:c===1?.012:c===4?.02:0)){const h=R9.ground(px,y*H,pz);if(h!==null){const e=u*331%1,z9=c===4?.1+e*.16:.16+e*.3;add('r'+(e*6|0),[px,h-z9*.16,pz,u*4e3,z9,z9,0,e*.4-.2,.2-e*.3])}}break}}
 for(const k in sc){const rock=k[0]==='r';out.push(...crowd(k,sc[k],mid,rock?{far:45,size:1}:{leafy:1,sway:k[0]==='g'&&k[1]!=='a'?.5:.25,fade:plantFar,far:plantFar.value,size:1,up:k[0]==='g'&&k[1]!=='a'?2:1,thin:k[0]==='g'&&k[1]!=='a'}))}
 // glass
 if(s.glass.length){const o=blank();for(const[x,y,z]of s.glass){const ns=z&1?ODD:EVEN;let f=0;for(let e=0;e<8;e++){const n=e<6?get(x+ns[e][0],y,z+ns[e][1]):get(x,e===6?y+1:y-1,z);if(!n||(n!==GLASS&&!SOIL[n]&&!WALL[n]))f|=1<<e}pushCell(o,GLASS,cx(x,z),y*H,cz(z),1,e=>f>>e&1,()=>1)}if(o.ix.length){const g2=toGeo(o);g2.deleteAttribute('color');const m=new THREE.Mesh(g2,glassM);m.renderOrder=2;out.push(m)}}
 for(const m of out)if(m){m.matrixAutoUpdate=false;scene.add(m)}R9.ms=performance.now()-t0;R9.max=Math.max(R9.max||0,R9.ms);R9.sum=(R9.sum||0)+R9.ms;R9.cnt=(R9.cnt||0)+1;return out};
// which pieces to draw, by distance from the edge of their square
// k: a slow computer draws plants only close by, and trees turn into flat pictures sooner
R9.see=(o,d2,lim)=>{const d=Math.sqrt(d2),k=R9.k;for(const m of o)if(m){const u=m.userData,f=u.f===1e3?u.f:u.f*k;m.visible=d2<lim&&(u.f===undefined||d-9<f&&(!u.n||d-9>=u.n*k));if(u.sh)m.castShadow=k>.6;if(u.all)m.count=Math.ceil(u.all*Math.min(1,k*1.2)*Math.max(.12,Math.min(1,1.25-(d-9)/f*1.3)))}};
R9.k=1;R9.ease=k=>{R9.k=k;plantFar.value=[14,20,30][R9.q]*k};
R9.soft=()=>{const o=[];for(const i of Object.keys(ctx.chunks))for(const m of ctx.chunks[i])if(m&&m.isInstancedMesh)o.push(m);return o};
R9.drop=m=>{if(m.isInstancedMesh){m.dispose();if(m.userData.f===1e3)m.geometry.dispose()}else m.geometry.dispose()};
// ---------- Furniture ----------
const THING={12:[['lantern','ldoor','lhandle'],1.35],21:[['table'],1.02],22:[['stove'],1],23:[['bed'],.95],39:[['chest','lid','lock'],1]};
R9.isThing=c=>c===12||c===21||c===22;
// Lanterns, tables and stoves stand in the world by the hundred: each kind is drawn in one go, and only near the player.
const many=new Set(),MANY={12:64,21:32,22:32};let lot=null,lotT=0;
const thingMat=m=>/glass/i.test(m.name)?glassM:matOf(m,{});
R9.thing=(c,held)=>{const T=THING[c];if(!T)return null;const g=new THREE.Group();if(MANY[c]&&!held){g.userData.c=c;g.userData.born=1;many.add(g);lotT=0;return g}
 for(const n of T[0])for(const[ge,m]of M[n]||[]){const o=new THREE.Mesh(ge,thingMat(m));o.castShadow=o.receiveShadow=true;o.scale.setScalar(T[1]);g.add(o)}return g};
R9.things=dt=>{if((lotT-=dt)>0)return;lotT=.25;const cp=ctx.cam.position;
 if(!lot){lot={};for(const c in MANY){lot[c]=[];for(const n of THING[c][0])for(const[ge,m]of M[n]||[]){const I=new THREE.InstancedMesh(ge,thingMat(m),MANY[c]);I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.count=0;scene.add(I);lot[c].push(I)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(900),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(900),3));g.setDrawRange(0,0);lot.p=new THREE.Points(g,new THREE.PointsMaterial({map:glow(),size:.95,vertexColors:true,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));lot.p.frustumCulled=false;scene.add(lot.p)}
 const L=[];for(const g of many){if(!g.parent){if(g.userData.born){g.userData.born=0;continue}many.delete(g);continue}g.userData.born=0;const d=g.position.distanceToSquared(cp);if(d<14400)L.push([d,g])}L.sort((a,b)=>a[0]-b[0]);
 const n={12:0,21:0,22:0},P=lot.p.geometry.attributes.position,C=lot.p.geometry.attributes.color;let k=0;for(const[d,g]of L){const c=g.userData.c,s=THING[c][1];if(d<1764&&n[c]<MANY[c]){mt.compose(g.position,g.quaternion,sv.set(s,s,s));for(const I of lot[c])I.setMatrixAt(n[c],mt);n[c]++}
  if(c!==21&&k<300){P.setXYZ(k,g.position.x,g.position.y+(c===12?.24:.4),g.position.z);const f=1-Math.sqrt(d)/120;c===12?C.setXYZ(k,f,.77*f,.42*f):C.setXYZ(k,f,.48*f,.16*f);k++}}
 for(const c in MANY)for(const I of lot[c]){I.count=n[c];I.visible=n[c]>0;I.instanceMatrix.needsUpdate=true}
 P.needsUpdate=C.needsUpdate=true;lot.p.geometry.setDrawRange(0,k);lot.p.visible=k>0};
let gt=null;const glow=()=>{if(gt)return gt;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.2,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return gt=new THREE.CanvasTexture(c)};
R9.glow=glow;
// ---------- Doors: two heavy leaves that swing ----------
R9.door=(open,h,w)=>{const g=new THREE.Group(),sy=h*1.14/2.94,sx=w*1.55/2.01,mk=(n,p)=>{for(const[ge,m]of M[n]||[]){const o=new THREE.Mesh(ge,matOf(m,{}));o.castShadow=o.receiveShadow=true;p.add(o)}};g.userData={door:1,open,a:open?1:0};
 const b=new THREE.Group();b.scale.set(sx,sy,1.25);b.position.x=.045*sx;g.add(b);mk('dframe',b);const L=[['dleft',-.987,1.165],['dright',.896,1.164]].map(([n,x,y])=>{const j=new THREE.Group(),q=new THREE.Group();j.position.set((x+.045)*sx,0,.022);q.scale.set(sx,sy,1.25);q.position.y=y*sy;j.add(q);mk(n,q);g.add(j);return j});g.userData.step=dt=>{const u=g.userData;u.a+=((u.open?1:0)-u.a)*(1-Math.exp(-dt*6));L[0].rotation.y=-u.a*1.5;L[1].rotation.y=u.a*1.5};g.userData.step(0);return g};
// ---------- Things that fly: a hot or cold light, a rock, a slim arrow of light ----------
const tracer=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),tracerM=new THREE.MeshBasicMaterial({map:glow(),color:0xffd28a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
R9.shot=(k,s)=>{if(!R9.ready||/bomb|bounce|firework/.test(k))return null;const g=new THREE.Group(),c=k==='ice'?'#9fdcff':k==='arrow'?'#ffe9c0':s.c||'#ffffff';
 if(k==='arrow'||k==='ice'){const o=new THREE.Group();for(const[ge,m]of M.arrow){const a=new THREE.Mesh(ge,tintOf(m,k==='ice'?0x8fd8ff:0));o.add(a)}o.rotation.x=-Math.PI/2;o.scale.setScalar(.85);g.add(o);return g}if(k==='boulder'||k==='snow'){const[ge,m]=M.r1[0],o=new THREE.Mesh(ge,k==='snow'?tintOf(m,0xffffff):matOf(m,{}));ge.boundingSphere||ge.computeBoundingSphere();const b=ge.boundingSphere,f=s.r/b.radius*1.1;o.scale.setScalar(f);o.position.copy(b.center).multiplyScalar(-f);o.castShadow=true;g.add(o);return g}
 if(k==='flame'){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:0xff7a2a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5}));o.scale.setScalar(.3);g.add(o);return g}if(k==='bullet'||k==='rocket'||k==='laser'){const b=k!=='rocket';for(const a of[0,1]){const o=new THREE.Mesh(tracer,k==='laser'?(R9.lzM=R9.lzM||(m=>{m.color.set(0xff3050);return m})(tracerM.clone())):tracerM);o.rotation.z=a*Math.PI/2;o.scale.set(b?.05:.3,1,b?1.5:.9);g.add(o)}return g}const long=k==='arrow'||k==='ice',n=long?6:4;for(let i=0;i<n;i++){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:new THREE.Color(i||long?c:'#ffffff'),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:1-i/n*.75}));o.scale.setScalar(long?.16-i*.015:Math.max(.35,s.r*2.6)*(1-i*.16));o.position.z=-i*(long?.1:s.r*.7);g.add(o)}return g};
// ---------- Gates between the worlds: a slow whirl of light ----------
// a tall beam of light: soft at its edges, fading out towards the sky
R9.ray=m=>{if(!R9.on)return m;m.blending=THREE.AdditiveBlending;m.onBeforeCompile=s=>{s.vertexShader='varying vec3 rN,rV;varying float rH;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrN=normalMatrix*normal;rV=-mvPosition.xyz;rH=uv.y;');
 s.fragmentShader='varying vec3 rN,rV;varying float rH;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float e=abs(dot(normalize(rN.xz+vec2(1e-5)),normalize(rV.xz+vec2(1e-5))));diffuseColor.a*=e*e*e*pow(1.-rH,1.6)*.9;}')};m.defines={USE_UV:''};m.customProgramCacheKey=()=>'ray';return m};
R9.gate=g=>{if(g.beam){g.o.geometry=new THREE.CylinderGeometry(.5,1,70,32,1,true);return}const c=g.d.material.color.clone(),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:c},t:U.wt,a:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u;uniform vec3 c;uniform float t,a;void main(){float r=length(u),w=atan(u.y,u.x);float s=sin(w*3.+log(r+.05)*6.-t*2.2)*.5+.5,q=sin(w*5.-log(r+.08)*9.+t*1.4)*.5+.5;float rim=smoothstep(.16,.0,abs(r-.82)),body=smoothstep(.86,.2,r)*(.25+.5*s+.3*q);gl_FragColor=vec4((c*(body+rim*1.3)+vec3(1.)*(rim*rim*.6+smoothstep(.3,.0,r)*.5))*a*smoothstep(1.,.9,r),1.);}'});
 m.opacity=1;g.d.geometry=new THREE.PlaneGeometry(2.9,3.4);g.d.position.y=1.65;g.d.material=m;g.d.onBeforeRender=()=>{m.uniforms.a.value=m.opacity*1.3};g.e.scale.setScalar(0);const b=g.o.children[2];if(b)b.geometry=new THREE.CylinderGeometry(.35,.6,60,32,1,true)};
// ---------- Things in the hand ----------
// name: [model, scale, tilt x, y, z, hold point along the handle, colour]
const TIER=[0,0xffffff,0xc9ccd4,0x8fe6ea,0xffc558,0x9fd0ff,0x86f5c6];
const TOOLS={axe:['axeA','axeB','axeC','axeC','axeC','axeC'],pick:['pickA'],shovel:['spade'],sword:['machete','saber','estoc','katana','katana','katana'],spear:['spear'],bow:['bow']};
const GRIP={axeA:[1.05,0,0,0,-.12],axeB:[1.05,0,0,0,-.12],axeC:[2,0,0,0,-.02],pickA:[.62,0,Math.PI/2,0,-.2],spade:[.75,0,0,0,-.2],machete:[1.05,0,0,0,-.1],saber:[.8,0,0,0,-.02],spear:[1.5,-.95,0,0,-.12],bow:[1.15,0,0,0,0,.09],arrow:[.8,0,0,0,-.15],estoc:[.68,Math.PI/2,0,0,0,-.08],katana:[.9,0,0,0,-.18],warham:[1.25,0,Math.PI/2,0,-.02],sledge:[.8,0,Math.PI/2,0,-.55],dagger:[1.6,0,0,0,-.03],drill:[1.5,0,Math.PI/2,0,.02],apple:[1.25,0,0,0,.03],cake:[1,0,0,0,.05],cheese:[1,0,.5,0,.03],bucket:[.75,0,0,0,.3],bhandle:[.75,0,0,0,.3]};
// guns, bombs, gold, stones: [thing, length, colour, x turn, y turn, height, forward]
const GEAR={pistol:['pistol',.3,0,0,0,-.02,-.06],smg:['smg',.46,0,0,0,-.04,-.1],shotgun:['shotgun',.72,0,0,0,-.02,-.05],sniper:['sniper',1.15,0,0,0,.02,-.2],launcher:['launcher',1,0,0,0,.03,-.05],heavy:['heavy',.36,0,0,0,-.02,-.08],rifle:['rifle',.85,0,0,0,-.02,-.1],minigun:['minigun',.95,0,0,0,-.1,-.3],laser:['laser',.68,0,0,0,-.01,-.1],icegun:['icegun',.72,0x8fd4ff,0,0,-.01,-.12],flamer:['flamer',.95,0,0,0,-.03,-.2],plasma:['plasma',.85,0,0,0,-.02,-.12],bossgun:['bossgun',.6,0,0,0,-.03,-.12],bomb:['rbomb',.25],bigbomb:['dyna',.33,0,.25,0],icebomb:['rbomb',.25,0x8fd4ff],bounce:['rbomb',.25,0x2fbf8f],gold:['nugget',.17],diamond:['diamond',.16],crystal:['crystal',.26,0x4fb0ff],amber:['crystal',.26,0xff8a1a],star:['crystal',.28,0xffe27a],void:['crystal',.26,0x6a3fc0],meat:['rib',.3],chop:['rib',.22],steak:['cooked',.3],grill:['cooked',.22],laptop:['laptop',.34,0,.25,.35],ammo:['rounds',.42,0,.5],saw:['chainsaw',.95,0,0,0,0,-.2],dinoegg:['degg',.3],spyglass:['spyglass',.5,0,0,0,.02,-.1],garage:['key',.2,0,.5,.5],car1:['key',.2,0,.5,.5],car2:['key',.2,0,.5,.5],car3:['key',.2,0,.5,.5],car4:['key',.2,0,.5,.5]};
const dyed=(m,c,f)=>{const k=m.uuid+'d'+c;if(tinted.has(k))return tinted.get(k);const t=m.clone();t.color=new THREE.Color(c).convertSRGBToLinear();if(t.map&&/rbomb/.test(m.name))t.map=null;t.metalness=f?.5:.25;t.metalnessMap=null;t.roughness=f?.05:.22;t.roughnessMap=null;if(f)t.flatShading=true;adapt(t,{});tinted.set(k,t);return t};
const gear=(k,s)=>{const G=GEAR[k],g=new THREE.Group();for(const[ge,m]of M[G[0]]||[])g.add(new THREE.Mesh(ge,G[2]?dyed(m,G[2]):G[0]==='diamond'?dyed(m,0xa8e4ff,1):matOf(m,{})));g.scale.setScalar(s||G[1]);return g};
R9.bomb=(k,s)=>{const g=new THREE.Group();if(!GEAR[k])return null;g.add(gear(k,s*2.6));return g};
const SPECIAL={arrow:['arrow'],vbow:['bow',0x7a5aff],hammer:['warham',0x9fd8ff],maul:['sledge'],blade:['katana',0x4a3a5a],drill:['drill'],gapple:['apple',0xffc43a],oapple:['apple',0xff8ae8],pie:['cake'],cheese:['cheese'],milk:['bucket'],berry:['apple',0xd05a80],vsword:['katana',0x7a5aff],vaxe:['axeC',0x7a5aff],vshovel:['spade',0x7a5aff],vpick:['pickA',0x7a5aff],pick3x:['pickA',0xffe0a0],pick4x:['pickA',0x9fd0ff],tntpick:['pickA',0xff8a7a]};
const ELC=[0,0xff9a4e,0x9fdcff,0xffe78a,0xc8f5e8,0x86e08a,0xff9ad0],tinted=new Map();
const tintOf=(m,c)=>{if(!c||c===0xffffff)return matOf(m,{});const k=m.uuid+c;if(tinted.has(k))return tinted.get(k);const t=m.clone();if(c===0xffc43a||c===0xff8ae8){t.map=null;t.metalness=.75;t.metalnessMap=null;t.roughness=.28;t.roughnessMap=null}t.color=new THREE.Color(1,1,1).lerp(new THREE.Color(c).convertSRGBToLinear(),t.map?.62:1);t.color.multiplyScalar(1.25);adapt(t,{});tinted.set(k,t);return t};
const lump=new Map();
// a handful of the same ground you dig, never a block
function handful(c,g){const src=(M[['r0','r1','r2'][c%3]]||[])[0];if(!src)return;let ge=lump.get(c);if(!ge){ge=src[0].clone();ge.computeBoundingBox();const b=ge.boundingBox,z=new THREE.Vector3(),q=new THREE.Vector3();b.getSize(z);b.getCenter(q);ge.translate(-q.x,-q.y,-q.z);const k=1.5/Math.max(z.x,z.y,z.z);ge.scale(k,k*.8,k);ge.translate(0,60,0);ge=ge.toNonIndexed();const n=ge.attributes.position.count,i=new Float32Array(n*3).fill(MID[c]??2),w=new Float32Array(n*4).fill(1);for(let e=0;e<n;e++){w[e*4+1]=w[e*4+2]=0}ge.setAttribute('mi',new THREE.BufferAttribute(i,3));ge.setAttribute('mw',new THREE.BufferAttribute(w,4));ge.setAttribute('lt',new THREE.BufferAttribute(new Float32Array(n),1));lump.set(c,ge)}
 const o=new THREE.Mesh(ge,ground);o.scale.setScalar(.13);o.position.y=-60*.13;g.add(o)}
// pictures for the bag and the bar: a photo of the real thing
let sh=null;
R9.icon=(k,it)=>{if(!R9.ready||!it||it.set||it.wear)return null;const g=R9.held(k,it);let ok=!!g.userData.tool;g.traverse(o=>{if(o.isMesh)ok=true;if(o.isSprite)o.visible=false});if(!ok)return null;const ren=ctx.ren,N=168;if(!sh){sh={rt:new THREE.WebGLRenderTarget(N,N),cam:new THREE.PerspectiveCamera(24,1,.05,20),b:new Uint8Array(N*N*4)};sh.cam.layers.set(5);scene.traverse(o=>{if(o.isLight)o.layers.enable(5)})}
 const P=ctx.cam.position,box=new THREE.Box3(),z=new THREE.Vector3(),c=new THREE.Vector3();if(g.userData.tool)g.rotation.set(0,it.tool==='axe'||SPECIAL[k]?-.9:-.5,-.78);else if(g.userData.gun)g.rotation.set(0,1.25,0);else g.rotation.set(.25,.6,0);g.updateMatrixWorld(true);box.setFromObject(g);box.getSize(z);box.getCenter(c);const s=1/Math.max(z.x,z.y,.01);g.scale.setScalar(s);g.position.copy(P).addScaledVector(c,-s);g.position.y+=60;
 g.traverse(o=>o.layers.set(5));scene.add(g);sh.cam.position.set(P.x+.9,P.y+60.75,P.z+2.3);sh.cam.lookAt(P.x,P.y+60,P.z);sh.cam.updateMatrixWorld();
 const keep=[ren.getRenderTarget(),ren.toneMappingExposure,ren.getClearAlpha(),ren.shadowMap.autoUpdate,ren.shadowMap.needsUpdate,U.kS.value,U.kA.value,U.kE.value,ctx.sun.position.clone(),ctx.sun.intensity,ctx.hemi.intensity,scene.fog.near,scene.fog.far],cc=ren.getClearColor(new THREE.Color()).clone();
 ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=false;U.kS.value=3.4;U.kA.value=1.5;U.kE.value=1;ctx.sun.intensity=.6;ctx.hemi.intensity=.7;scene.fog.near=500;scene.fog.far=900;ctx.sun.position.copy(ctx.sun.target.position).add(new THREE.Vector3(30,55,50));ctx.sun.updateMatrixWorld();
 ren.setRenderTarget(sh.rt);ren.setClearColor(0,0);ren.clear();ren.render(scene,sh.cam);ren.readRenderTargetPixels(sh.rt,0,0,N,N,sh.b);
 ren.setRenderTarget(keep[0]);ren.toneMappingExposure=keep[1];ren.setClearColor(cc,keep[2]);ren.shadowMap.autoUpdate=keep[3];ren.shadowMap.needsUpdate=keep[4];U.kS.value=keep[5];U.kA.value=keep[6];U.kE.value=keep[7];ctx.sun.position.copy(keep[8]);ctx.sun.intensity=keep[9];ctx.hemi.intensity=keep[10];scene.fog.near=keep[11];scene.fog.far=keep[12];scene.remove(g);
 const a=document.createElement('canvas');a.width=a.height=N;const x=a.getContext('2d'),im=x.createImageData(N,N);for(let j=0;j<N;j++)im.data.set(sh.b.subarray((N-1-j)*N*4,(N-j)*N*4),j*N*4);x.putImageData(im,0,0);return a};
// the arm comes from the same person you see from behind (V)
const arms={};let armArg=null;
const ARM='arms',CURL={grip:[[.95,1.35,.9],[.35,.55,.5]],open:[[.1,.2,.15],[0,.1,.1]],idle:[[.3,.4,.3],[.1,.15,.15]]},BASE={grip:[.1,-.1,1.35],open:[.1,0,0],idle:[.1,0,.6]};
// the right arm of a pair: the left one is folded away, fingers bend at their own joints, and the palm sits at the centre of the group
function armOf(pose){if(arms[pose])return arms[pose];const F=want(ARM);if(!F.ok)return null;const s=copyOf(F.scene),B={};s.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}if(o.isBone)B[o.name.replace(/_\d+$/,'')]=o});B.L_arm.scale.setScalar(.0001);
 const[c,t]=CURL[pose];for(const n of['point','middle','ring','pink'])for(let j=1;j<4;j++){const b=B['R_'+n+j];if(b)b.rotateX(-c[j-1])}for(let j=1;j<4;j++){const b=B['R_thumb'+j];if(b)b.rotateX(-t[j-1])}
 const g=new THREE.Group(),r=new THREE.Group(),q=new THREE.Group();q.add(s);s.rotation.y=Math.PI;s.scale.setScalar(.0098);q.updateMatrixWorld(true);const v=new THREE.Vector3(),w=new THREE.Vector3();B.R_middle1.getWorldPosition(v);B.R_thumb1.getWorldPosition(w);v.lerp(w,.35);s.position.sub(v);r.rotation.set(...BASE[pose]);r.add(q);g.add(r);return arms[pose]=g}
R9.arm=(hand,k,it)=>{armArg=[hand,k,it];const h=hand.children[0],tool=h&&h.userData.tool,pose=tool?'grip':it?'open':'idle',a=armOf(pose);if(!a)return;armArg=null;a.position.set(0,0,0);if(tool)a.rotation.set(.12,.22,-.1);else if(it){a.rotation.set(.18,.25,1.45);a.position.set(0,-.05,.02);h.position.y=it.block?(THING[it.block]||it.block===33?.09:.045):.05}else{a.rotation.set(.25,.3,.5);a.position.set(.06,-.1,.05)}hand.add(a)};
R9.held=(k,it)=>{const g=new THREE.Group();if(!it||!R9.ready)return g;if(SEAH[k]){SEAH[k](g);return g}let t=k==='cutlass'?['machete',0xe8e2d4]:k==='capsword'?['saber',0xffc94a]:SPECIAL[k],b=1;if(!t&&/^bow/.test(k))t=['bow'];
 if(!t&&it.ty&&TOOLS[it.ty==='hammer'?'pick':it.ty])t=it.ty==='hammer'?['warham',ELC[it.el]]:[TOOLS[it.ty].at(-1),ELC[it.el]];
 if(!t&&it.tool&&b){const n=it.sw?'sword':it.tool,a=TOOLS[n],l=it.lv|0;if(a&&!it.mod)t=[a[Math.min(l,a.length)-1],TIER[l]]}
 if(GEAR[k]&&M[GEAR[k][0]]){const G=GEAR[k],o=gear(k);o.rotation.set(G[3]||0,G[4]||0,0);o.position.set(0,G[5]||0,G[6]||0);g.add(o);if(it.gun)g.userData.gun=1}
 else if(t)for(const n of t[0]==='bucket'?['bucket','bhandle']:[t[0]]){const G=GRIP[n];for(const[ge,m]of M[n]||[]){const o=new THREE.Mesh(ge,tintOf(m,t[1])),h=new THREE.Group();o.position.set(0,-G[4],G[5]||0);h.add(o);h.scale.setScalar(G[0]);h.rotation.set(G[1],G[2],G[3]);g.add(h)}g.userData.tool=1}
 else if(it.block&&THING[it.block]){const o=R9.thing(it.block,true);o.scale.setScalar(it.block===12?.55:.3);o.position.y=-.1;g.add(o)}
 else if(it.block===33){const d=R9.door(false,2.25,1.1);d.scale.setScalar(.15);g.add(d)}
 else if(it.block&&it.block!==40&&(LEAF(it.block)||it.block===19||it.block===20||it.block===5)){const n=it.block===5?'r0':it.block===20?'gaz0':'shrub0';if(it.block===5){for(const[ge,m]of M.hammer?M.chest?[]:[]:[]){}handful(6,g)}else for(const[ge,m]of M[n]||[]){const o=new THREE.Mesh(ge,matOf(m,{leaf:1}));o.scale.setScalar(.22);o.position.y=-.1;g.add(o)}}
 else if(it.block&&it.block!==40)handful(it.block,g);
 else{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:0xffe2a0,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(.22);g.add(s)}
 g.traverse(o=>{o.castShadow=false});return g};
// ---------- Living things: a real animated body laid over the game's own creature, which keeps all its rules ----------
// kind: [file, height in metres of the file, how tall it should be against the creature's size]
const HT0={'red-dragon':2.4,'ankylosaurus':1.66,'baby-dragon':.44,'bay-horse':2.07,'bone-colossus':5.4,'brachiosaurus':11.83,'brown-rabbit':.35,'dairy-cow':1.48,'dilophosaurus':3.08,'fire-dragon':3.25,'forest-ranger':1.81,'frost-troll':3.1,'heavy-battle-mech':4.1,'helper-robot':.95,'ice-dragon':3.2,'lava-giant':5.24,'leather-warrior':1.8,'man-casual':1.8,'minotaur':2.8,'mushroom-king':3.11,'old-wizard':1.8,'parasaurolophus':4.94,'pteranodon':1.66,'robot-dog':.62,'sand-worm':5.92,'scout-mech':2.9,'spider-robot':.62,'spinosaurus':6.46,'stegosaurus':4.18,'stone-golem':4.13,'storm-dragon':3.5,'swamp-ogre':2.29,'three-headed-hound':1.33,'triceratops':3.83,'tyrannosaurus-rex':5.56,'velociraptor':.99,'wild-boar':1.04,'woolly-sheep':.83,'wyvern':2.98};
const CAST={puff:['brown-rabbit',.75],horse:['bay-horse',1.02],cow:['dairy-cow',1.03],sheep:['woolly-sheep',1],shade:['three-headed-hound',1],zombie:['swamp-ogre',1.05],archer:['bone-colossus',1.05],roller:['wild-boar',1.1],
 ember:['lava-giant',1.2],jelly:['wyvern',.6],flake:['ice-dragon',.55],golem:['stone-golem',1],frost:['frost-troll',1],bat:['wyvern',.6],guard:['minotaur',1],owner:['minotaur',1],bug:['spider-robot',.5],alien:['scout-mech',1.1],moony:['robot-dog',.8],
 black:['three-headed-hound',.85],yeti:['frost-troll',1],dragon:['red-dragon',3.6],pieces:['bone-colossus',1],smith:['lava-giant',1],boxer:['mushroom-king',1],titan:['stone-golem',1],spool:['sand-worm',1],hacker:['heavy-battle-mech',1],
 dlong:['brachiosaurus',1.25],ddiplo:['brachiosaurus',1.25],dthero:['brachiosaurus',1],draptor:['velociraptor',.85],dutah:['velociraptor',.85],dtroo:['velociraptor',.85],dtiny:['velociraptor',.9],dgalli:['velociraptor',.9],drex:['tyrannosaurus-rex',1],dcarno:['tyrannosaurus-rex',1],dallo:['tyrannosaurus-rex',1],dgiga:['tyrannosaurus-rex',1],dlava:['tyrannosaurus-rex',1],dfrost:['dilophosaurus',1],ddilo:['dilophosaurus',1],dspino:['spinosaurus',1],dbary:['spinosaurus',1],dptera:['pteranodon',1.1],dstego:['stegosaurus',1.05],dankylo:['ankylosaurus',1],dpara:['parasaurolophus',1],diguan:['parasaurolophus',1],dplaty:['parasaurolophus',1],dpachy:['dilophosaurus',1],dstyra:['triceratops',1],dbaby:['baby-dragon',1],
 pal:['helper-robot',.75],hero:['man-casual',1.78]};
const files={},actors=new Set();
// A model is shown only after its pictures and shaders are on the card: one small piece a frame, one model at a time, so the game never stops for it.
let turn9=Promise.resolve();let slow9=0;const frame9=()=>new Promise(y=>{const a=performance.now(),t=setTimeout(y,400);requestAnimationFrame(()=>{clearTimeout(t);slow9=Math.min(400,performance.now()-a);y()})});
// materials with the same mark share one shader, so only the first of them costs time
const made9=new Set(),mark9=(o,m)=>[o.isSkinnedMesh?1:0,m.type,MAPS.map(k=>m[k]?1:0).join(''),m.alphaTest>0?1:0,m.transparent?1:0,m.side,m.vertexColors?1:0,o.receiveShadow?1:0,m.customProgramCacheKey()].join();
const getReady=c=>turn9=turn9.then(async()=>{if(!ctx||!ctx.ren)return;const ts=new Set();c.scene.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))for(const k of MAPS)if(m[k]&&m[k].image)ts.add(m[k])});
 let t0=performance.now();for(const t of ts){ctx.ren.initTexture(t);if(performance.now()-t0>Math.max(5,slow9*.3)){await frame9();t0=performance.now()}}
 const s=copyOf(c.scene),g=new THREE.Group(),all=[];g.add(s);g.scale.setScalar(1e-4);s.traverse(o=>{if(o.isMesh){o.visible=true;const l=[].concat(o.material).map(m=>mark9(o,m)).filter(k=>!made9.has(k));if(l.length){l.forEach(k=>made9.add(k));o.layers.mask=0;all.push(o)}}});scene.add(g);
 try{g.position.copy(ctx.cam.position);g.position.y-=30;await frame9();for(const o of all){o.layers.mask=1;g.position.copy(ctx.cam.position);g.position.y-=30;await frame9()}await frame9()}finally{scene.remove(g);s.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})}}).catch(e=>console.error(e));
const want=f=>files[f]||(files[f]={f,ok:0},bytes('cast/'+f+'.glb').then(d=>new Promise((y,n)=>loader.parse(d.buffer,'',y,n))).then(async g=>{await unpack(g.scene);const c=files[f];c.scene=g.scene;c.clips={};g.animations.forEach(a=>c.clips[a.name]=a);g.scene.traverse(o=>{if(!o.isMesh)return;const mk=m=>/glass/i.test(m.name)&&!/^glass_/.test(m.name)?m:matOf(m,{});o.material=Array.isArray(o.material)?o.material.map(mk):mk(o.material);o.castShadow=!/eye|lid/i.test(o.name);o.receiveShadow=true;o.frustumCulled=false});await getReady(c);c.ok=1}).catch(e=>{console.error(e);files[f].bad=1}),files[f]);
// ---------- Cars: real models for the garage's 43, painted in the player's colour ----------
// number in the garage -> [model, longer body, bigger wheels, keeps its own colours unless the player picks one]
const AUTO=[0,['sport'],['bokaroo'],['lifted',1,1.75],['shvan'],['goblin'],['goblin'],['bokaroo'],['fair'],['fair'],['fair',1.28],['sport'],['goblin'],['phoenix'],['coupe'],['phoenix'],['phoenix'],['compact'],['fair'],['hatch'],['compact'],['sedan'],['goblin'],['taxi',1,1,1],['police',1,1,1],['ambulance',1,1,1],['firetruck',1,1,1],['citybus',1,1,1],['schoolbus',1,1,1],['lct'],['garbage',1,1,1],['minivan'],['conquer'],['lifted'],['offroad'],['wagon'],['buggy',1,1,1],['shvan'],['postvan',1,1,1],['tractor',1,1,1],['goblin'],['offroad'],['compact'],['explorer'],['explorer']];
const ROOF={phoenix:.27,fair:.27,lifted:.34,conquer:.36,bokaroo:.42,shvan:.42,lct:.4,goblin:.25,compact:.4,coupe:.3,hatch:.34,minivan:.38,offroad:.4,sedan:.31,sport:.27,suv:.38,wagon:.32,ambulance:.3,citybus:.25,firetruck:.3,garbage:.33,police:.3,schoolbus:.275,taxi:.29,postvan:.36,tractor:.64,buggy:.42,explorer:.345};
// how far behind the nose the driver sits, as a part of the length
const SEAT={phoenix:.53,fair:.47,lifted:.43,conquer:.44,bokaroo:.47,shvan:.3,lct:.17,goblin:.47,compact:.44,coupe:.5,hatch:.45,minivan:.4,offroad:.48,sedan:.47,sport:.45,suv:.42,wagon:.45,ambulance:.27,citybus:.11,firetruck:.12,garbage:.15,police:.47,schoolbus:.3,taxi:.47,postvan:.33,tractor:.68,buggy:.55,explorer:.45};
// big ones: [length in metres, eye height as a part of it]
const LONG9={firetruck:[7.5,.235],citybus:[9,.185],schoolbus:[8,.235],garbage:[7.5,.24],ambulance:[6,.235],lct:[6.4,.285],postvan:[5.2,.29]};
const paints=new Map(),paintOf9=(m,c)=>{const k=m.uuid+c;if(paints.has(k))return paints.get(k);const t=m.clone();t.color.set(c).convertSRGBToLinear();if(!t.map){t.roughness=.3;t.metalness=.25;t.polygonOffset=true;t.polygonOffsetFactor=-2;t.polygonOffsetUnits=-6}adapt(t,{});paints.set(k,t);return t};
let winM=null;
R9.auto=(n,q,picked,c0)=>{const A0=AUTO[n];if(!A0)return null;const A=[A0[0],A0[1]||1,A0[2]||1,A0[3]];const F=want('c-'+A[0]);if(!F.ok)return F.bad?null:0;const G9=LONG9[A[0]],L=G9?G9[0]:Math.max(3.9,(q.b-q.f)/A[1])*1.05,g=new THREE.Group(),whs=[];let door=null;const c=picked||(A[3]?0:c0);
 if(!winM)winM=adapt(new THREE.MeshStandardMaterial({color:0x0c1416,roughness:.05,metalness:0,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false}),{key:'glass'});
 const dress=o=>o.traverse(m=>{if(!m.isMesh)return;const k=m.material.name;m.material.side=THREE.DoubleSide;if(/^glass/.test(k)&&!/light|stop|turn|brake/i.test(o.name))m.material=winM;else if(c&&(/^paint/.test(k)||A[3]&&/^(ambulance|citybus|firetruck|garbage|police_s|schoolbus|taxi$|postvan$)/.test(k)))m.material=paintOf9(m.material,c);m.frustumCulled=true});
 const up=A[2]&&A[2]>1?A[2]:1;let rise=0;for(const n0 of (F.scene.children.length>1||F.scene.children[0].name==='body'?F.scene:F.scene.children[0]).children){const o=n0.clone(true),p=n0.position,w=/^w(\d)$/.exec(o.name);dress(o);
  if(w){const s=new THREE.Group(),r=p.y*L*up;s.position.set(p.x*L*(up>1?1.18:1),r,p.z*L*A[1]);o.position.set(0,0,0);o.scale.multiplyScalar(L*up);s.add(o);g.add(s);whs.push([s,o,+w[1]<2,r]);rise=p.y*L*(up-1)}
  else if(o.name==='door'){door=new THREE.Group();const h=n0.userData.h||p.toArray();door.position.set(h[0]*L,h[1]*L,h[2]*L*A[1]);o.position.set((p.x-h[0])*L,(p.y-h[1])*L,(p.z-h[2])*L*A[1]);o.scale.multiplyScalar(L);o.scale.z*=A[1];door.add(o);g.add(door)}
  else{o.position.multiplyScalar(L);o.scale.multiplyScalar(L);o.scale.z*=A[1];g.add(o)}}
 // where the driver's eyes are: under the roof of this model
 if(!q.e0)q.e0=q.e;q.e=Math.min(q.e0+(rise?rise*1.5+.3:.15),ROOF[A[0]]*L*.87+rise*1.5);if(G9)q.e=L*G9[1];q.lift=q.e-1.45;q.back=L*A[1]*(1-SEAT[A[0]]);
 if(rise)for(const o of g.children)if(!whs.some(w=>w[0]===o))o.position.y+=rise*1.5;
 const i=new THREE.Group();i.add(g);g.position.z=L*A[1]*(.5-SEAT[A[0]]);return{g:i,whs,door}};
R9.adapt=adapt;R9.boat=()=>{const F=want('c-rowboat');return F.ok?copyOf(F.scene):null};R9.carOk=n=>{const A=AUTO[n];if(!A)return true;const F=want('c-'+A[0]);return F.ok||F.bad};R9.want=want;R9.castOf=k=>CAST[k][0];R9.actors=()=>[...actors].map(a=>[a.kind,a.now&&a.now.getClip().name,a.r.visible,+a.v.toFixed(1)]);
// a copy with its own bones
// The pieces of one body hang on the same bones, each with its own small shift. Put that shift into the piece, then all pieces share one skeleton: one upload a frame, not one for every piece.
const D9=new THREE.Matrix4(),near9=(a,b)=>{for(let i=0;i<16;i++)if(Math.abs(a.elements[i]-b.elements[i])>2e-4*Math.max(1,Math.abs(a.elements[i])))return false;return true};
const shiftOf=(K,k)=>{const d=new THREE.Matrix4().copy(K.boneInverses[0]).invert().multiply(k.boneInverses[0]);for(let j=1;j<k.bones.length;j++)if(!near9(d,D9.copy(K.boneInverses[j]).invert().multiply(k.boneInverses[j])))return null;return d};
function copyOf(s){const c=s.clone(true),a=[],b=[],sk=[];s.traverse(o=>a.push(o));c.traverse(o=>b.push(o));const at=new Map(a.map((o,i)=>[o,b[i]]));a.forEach((o,i)=>{if(o.isSkinnedMesh){const k=o.skeleton;if(o.userData.sk9===undefined){o.userData.sk9=-1;for(let j=0;j<i;j++){const q=a[j];if(!q.isSkinnedMesh||q.userData.sk9!==-1)continue;const K=q.skeleton;if(K.bones.length===k.bones.length&&K.bones.every((v,n)=>v===k.bones[n])){const d=shiftOf(K,k);if(d){o.userData.sk9=j;o.userData.sd9=d.multiply(o.bindMatrix).toArray();break}}}}
 const j=o.userData.sk9;if(j>=0){b[i].skeleton=b[j].skeleton;b[i].bindMatrix.fromArray(o.userData.sd9);b[i].bindMatrixInverse.copy(o.bindMatrixInverse)}else{b[i].skeleton=new THREE.Skeleton(k.bones.map(q=>at.get(q)),k.boneInverses);b[i].bindMatrix.copy(o.bindMatrix);b[i].bind(b[i].skeleton,b[i].bindMatrix)}}});return c}
const first=(c,l)=>{for(const n of l)if(c[n])return c[n];return null};
const IDLE=['Idle'],WALK=['Walk','Hop','Roll','Idle'],RUN=['Gallop','Run','Trot','Walk','Roll','Hop','Idle'],TROT=['Trot','Walk','Hop','Roll','Idle'],FLY=['Fly','Glide','Idle'],HOVER=['Hover','Fly','Idle'],DOWN=['Lie Down','Sleep','Power Down','Idle'],EAT=['Graze','Nibble','Eat','Idle'];
const HITS=['Bite','Claw Swipes','Claw Swipe','Angry Punch','Punch','Attack','Strike','Overhead Chop','Horn Toss','Club Swing','Tail Spike Swing','Tail Swing','Leap and Slash','Fire','Punch Combo'],SHOT=['Throw a Bone','Throw an Ice Block','Fire From the Air','Breathe Fire','Hiccup a Flame','Spit Sand','Fire'],BIG=['Ground Slam','Claw Swipes','Stomp','Punch','Overhead Chop','Wide Swing','Roar','Bite','Strike','Charge','Howl','Fire','Breathe Fire','Claw Swipe','Throw a Lava Rock','Throw a Rock'];
function cast(own,g,kind,size,C=CAST[kind]){const F=want(C[0]);if(!F.ok)return null;const s=copyOf(F.scene),r=new THREE.Group();r.add(s);if(C[0]==='sand-worm')s.position.y=-size*.1;if(C[0]==='red-dragon')s.position.y=size*.95-3.1*size*C[1]/2.4;s.rotation.y=Math.PI;const k=size*C[1]/(HT0[C[0]]||1);s.scale.setScalar(k);g.add(r);const a={own,g,r,s,F,k,kind,mx:new THREE.AnimationMixer(s),act:{},now:null,px:g.position.x,pz:g.position.z,v:0,one:0,st:'',hit:0};const cam1=ctx.cam;a.len=size;actors.add(a);return seaBody(a)}
function play(a,clip,once,rate=1){if(!clip)return;let q=a.act[clip.name];if(!q)q=a.act[clip.name]=a.mx.clipAction(clip);q.timeScale=rate;if(a.now===q&&!once)return;if(once){q.reset();q.setLoop(THREE.LoopOnce,1);q.clampWhenFinished=true}else{q.reset();q.setLoop(THREE.LoopRepeat,Infinity)}q.enabled=true;q.setEffectiveWeight(1);if(a.now&&a.now!==q){q.crossFadeFrom(a.now,.22,false)}q.play();a.now=q}
const fw=new THREE.Vector3(),tp=new THREE.Vector3();let tick9=0;
function step(a,dt,o){const c=a.F.clips,g=a.g,p=g.position,n=Math.hypot(p.x-a.px,p.z-a.pz)/Math.max(dt,.001);a.px=p.x;a.pz=p.z;a.v+=(Math.min(n,14)-a.v)*Math.min(1,dt*7);a.one-=dt;
 tp.set(p.x,p.y,p.z).sub(ctx.cam.position);const d=tp.length(),sz=a.len*g.scale.x*3+2,see=d<sz||tp.dot(fw)>-sz,sh=d<34+sz;if(a.sh!==sh){a.sh=sh;a.s.traverse(o=>{if(o.isMesh&&!/eye|lid/i.test(o.name))o.castShadow=sh})}a.r.visible=see&&d<95;if(!a.r.visible||o.still)return;
 const v=a.v/Math.max(.35,a.len*g.scale.x/1.7);let clip,rate=1,once=0;
 if(o.say&&o.say!==a.st){a.st=o.say;if(o.big){once=o.big}}else if(!o.say)a.st='';
 if(o.hit&&!a.hit)once=first(c,o.shot?SHOT.concat(HITS):HITS);a.hit=o.hit;
 if(once){play(a,once,1,o.fast||1.25);a.one=once.duration/(o.fast||1.25)-.1}
 if(a.one<=0){if(o.pose)clip=first(c,o.pose);else if(o.fly)clip=first(c,v>1.5?FLY:HOVER);else if(v<.25)clip=first(c,o.eat?EAT:IDLE);else if(v<2){clip=first(c,WALK);rate=Math.max(.7,v/1.3)}else if(v<4.2){clip=first(c,TROT);rate=Math.max(.75,v/2.8)}else{clip=first(c,RUN);rate=Math.min(1.7,Math.max(.8,v/5.5))}if(a.F.f==='red-dragon'){clip=c.Fly;rate=v>1.5?2.1:1.5}play(a,clip,0,rate)}
 if(d<28||(tick9+a.s.id)%2===0){a.mx.update(d<28?dt:dt*2)}}
// ---------- Armour: real plates on the player's own bones ----------
// piece: [bone, height on a 1.84 m knight, forward, size]
const PLATE={head:['Neck',1.5,.0,1.06,'head'],chest:['Spine2',1.25,.02,1.24,'chest'],hips:['Hips',.98,0,1.12,'chest'],padL:['Spine2',1.47,0,1.1,'chest',.185],padR:['Spine2',1.47,0,1.1,'chest',-.185],shinL:['LeftLeg',.49,0,1.1,'feet'],shinR:['RightLeg',.49,0,1.1,'feet'],bootL:['LeftFoot',.09,0,1.1,'feet'],bootR:['RightFoot',.09,0,1.1,'feet']};
const BARE={head:/^(Head|Hair|Eye_|Mouth)/,feet:/^Shoe_/};
function armour(a,wear,cape,hue){const K=a.F,src=K.scene;const key=(wear.head||'')+'|'+(wear.chest||'')+'|'+(wear.feet||'')+'|'+(cape?1:0);if(a.wkey===key)return;const any=wear.head||wear.chest||wear.feet||cape,F=any?want('armor'):null;if(F&&!F.ok)return;a.wkey=key;if(a.plates)for(const o of a.plates)o.parent.remove(o);a.plates=[];
 a.s.traverse(o=>{if(o.isMesh)for(const p in BARE)if(BARE[p].test(o.name)||o.parent&&BARE[p].test(o.parent.name)&&!o.parent.isBone)o.visible=!wear[p]});if(!any)return;
 src.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(src.matrixWorld).invert(),v=new THREE.Vector3(),H=HT0[K.f]||1.78,z=H/1.84,bone=(r,n)=>{let b=null;r.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o});return b};
 const hang=(name,bn,y,fwd,k,mat)=>{const b0=bone(src,bn),b=bone(a.s,bn),pc=F.scene.getObjectByName(name);if(!b0||!b||!pc)return;const m0=new THREE.Matrix4().multiplyMatrices(inv,b0.matrixWorld);v.setFromMatrixPosition(m0);const L=new THREE.Matrix4().makeScale(z*k,z*k,z*k);L.setPosition(/^(shin|boot)/.test(name)?v.x:PLATE[name]&&PLATE[name][5]*z||0,y?y*z:v.y,v.z+fwd);const o=pc.clone(true),h=new THREE.Group();h.add(o);const loc=m0.invert().multiply(L);loc.decompose(h.position,h.quaternion,h.scale);o.traverse(q=>{if(q.isMesh){q.material=mat(q.material);q.castShadow=true}});b.add(h);a.plates.push(h);return h};
 for(const n in PLATE){const[bn,y,f,k,slot]=PLATE[n],w=wear[slot];if(w)hang(n,bn,y,f,k,m=>m.name==='metal'?steel(m,hue(w)):matOf(m,{}))}
 a.cape=cape?hang('cape','Spine2',1.5,-.04,1.02,m=>cloth9(m)):null;if(a.cape)a.cq=a.cape.quaternion.clone()}
const steel=(m,c)=>{const k=m.uuid+'s'+c;if(tinted.has(k))return tinted.get(k);const t=m.clone();t.color=new THREE.Color(1,1,1).lerp(new THREE.Color(c).convertSRGBToLinear(),.55).multiplyScalar(2.1);adapt(t,{});tinted.set(k,t);return t};
const cloth9=m=>{const k=m.uuid+'c';if(tinted.has(k))return tinted.get(k);const t=m.clone();t.color=new THREE.Color(0x3a3250).convertSRGBToLinear();t.roughness=.8;t.side=THREE.DoubleSide;adapt(t,{});tinted.set(k,t);return t};
const CQ=new THREE.Quaternion();
function sway(a){if(!a.cape)return;const t=performance.now()/1000,s=Math.min(1,a.v/7);CQ.setFromAxisAngle(SX9,.06+s*.7+Math.sin(t*(2+s*5))*(.02+s*.05));a.cape.quaternion.copy(a.cq).multiply(CQ)}
// what the player holds goes to the real hand
function inHand(a,h){const H=h.hold;if(!H)return;if(H.parent!==h.g)h.g.add(H);if(!a.hb)a.s.traverse(o=>{if(!a.hb&&o.isBone&&o.name==='RightHand')a.hb=o});H.visible=!!a.hb&&a.r.visible&&!a.sat;if(!H.visible)return;a.s.updateMatrixWorld(true);a.hb.getWorldPosition(H.position);h.g.worldToLocal(H.position);H.position.y-=.07;H.position.z-=.04}
const SQ=new THREE.Quaternion(),SX9=new THREE.Vector3(1,0,0),SZ9=new THREE.Vector3(0,0,1);
// riding: thighs forward and apart, knees bent, hands on the reins. Turned in the body's own space, so the bone axes do not matter.
function sitDown(a){const B=a.B||(a.B=(()=>{const b={};a.s.traverse(o=>{if(o.isBone)b[o.name]=o});return b})());a.s.updateMatrixWorld(true);const root=new THREE.Quaternion();a.s.getWorldQuaternion(root);if(a.sat)for(const[o,was,put]of a.sat)if(o.quaternion.equals(put))o.quaternion.copy(was);const keep=['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftArm','RightArm','LeftForeArm','RightForeArm'].map(n=>B[n]).filter(Boolean).map(o=>[o,o.quaternion.clone()]);a.s.updateMatrixWorld(true);const turn=(n,ax,w)=>{const o=B[n];if(!o)return;const pq=new THREE.Quaternion();o.parent.getWorldQuaternion(pq);const v=ax.clone().applyQuaternion(root).applyQuaternion(pq.invert());o.quaternion.premultiply(SQ.setFromAxisAngle(v,w));o.updateMatrixWorld(true)};
 for(const[n,s]of[['Left',1],['Right',-1]]){turn(n+'UpLeg',SX9,-1.25);turn(n+'UpLeg',SZ9,.42*s);turn(n+'Leg',SX9,1.35);turn(n+'Arm',SX9,-.55);turn(n+'ForeArm',SX9,-.75)}a.sat=keep.map(([o,w])=>[o,w,o.quaternion.clone()])}
function standUp(a){for(const[o,was,put]of a.sat)if(o.quaternion.equals(put))o.quaternion.copy(was);a.sat=null}
const early=['bay-horse','dairy-cow','woolly-sheep','brown-rabbit','swamp-ogre','bone-colossus','three-headed-hound','wild-boar'];
const gone=a=>{a.g.remove(a.r);a.mx.stopAllAction();a.s.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});actors.delete(a)};
// bosses: which move goes with which state of the fight
const BOSS={in:['Roar','Howl','Idle'],apart:['Death'],join:['Rise Again'],tired:DOWN,dizzy:DOWN,stuck:DOWN,rest:IDLE,crash:['Power Down'],throw:['Throw a Rock','Throw a Lava Rock','Throw an Ice Block','Claw Swipes','Bite','Fire'],breath:['Breathe Fire','Fire From the Air','Roar'],stomp:['Stomp','Ground Slam'],smash:['Ground Slam','Overhead Chop'],flurry:['Claw Swipes','Punch'],walk:0,roll:0,back:0,air:0,fly:0,show:0};
R9.live=(dt,L)=>{if(!R9.ready)return;R9.fx(dt,L.lamps);R9.things(dt);tick9++;if(armArg&&want(ARM).ok)R9.arm(...armArg);if(early.length&&tick9%20===0&&!Object.values(files).some(f=>!f.ok&&!f.bad))want(early.shift());ctx.cam.getWorldDirection(fw);const seen9=new Set();
 const put=(own,g,kind,size,o,C)=>{const old=g.children;let a=own.rx;if(a&&(a.g!==g||C&&a.F.f!==C[0])){gone(a);a=own.rx=null}if(!a)a=own.rx=cast(own,g,kind,size,C);for(const q of old)if(!a||q!==a.r)if(!q.isSprite&&!(own.box===q))q.visible=false;if(!a)return null;seen9.add(a);step(a,dt,o);return a};
 for(const m of L.mobs){const K=L.KIND[m.kind],C=CAST[m.kind];if(!C||m.kind==='horse'&&(m.look>>3&63))continue;const o={eat:m.eat,hit:m.aimT>0||m.hitT>0?1:0,shot:!!K.shot,fly:K.move==='fly',still:m.ice>0};
  if(K.boss){const b=(SEABOSS[m.kind]||BOSS)[m.st],F=files[C[0]],c=F&&F.ok?F.clips:{};o.hit=0;o.say=m.st;if(m.st==='walk'||b===0){}else if(b&&m.st!=='throw'&&m.st!=='stomp'&&m.st!=='smash'&&m.st!=='breath'&&m.st!=='flurry')o.pose=b;o.big=b===0||o.pose&&m.st!=='apart'&&m.st!=='join'&&m.st!=='in'?0:first(c,b||BIG.slice(m.st?m.st.length%5:0).concat(BIG));if(m.st==='apart'||m.st==='join')o.pose=null;o.fly=m.kind==='dragon'&&!!c.Fly&&m.st!=='rest'&&m.st!=='tired';if(m.kind==='hacker')o.fly=false;if(m.kind==='captain'&&m.st==='walk')o.hit=m.hitT>0?1:0}
  const a=put(m,m.g,m.kind,K.size,o);if(a){const b=m.body;seaStep(a);a.r.position.copy(b.position);a.r.scale.setScalar(b.scale.y);if(m.fly&&!K.boss&&!b.position.y)a.r.position.y=m.fly;if(m.kind==='spool')a.r.position.y=0}}
 if(L.hoss&&!L.car){const a=put(L.hoss,L.hoss.g,(L.hoss.look&3)===3?'dlong':'horse',(L.hoss.look&3)===3?4.4:1.95,{},CAST[(L.hoss.look&3)===3?'dlong':'horse']);if(a){a.r.position.y=(L.hoss.lift||0)*0}}
 if(L.pet){const s=L.petS,C=['red-dragon',3.1],m=L.pet,o=m.rest?{pose:DOWN}:{fly:1};o.hit=m.cd>2.2?1:0;o.shot=1;const a=put(m,m.g,'pet',1,o,C);if(a)a.r.position.y=L.ride?.1:0}
 if(L.pal)put(L.pal,L.pal.g,'pal',1,{});
 if(L.hero){if(L.ride){const q=L.hero.g,a=L.pet&&L.pet.rx;if(a){if(!a.seat)a.s.traverse(o=>{if(!a.seat&&/^spine_07/.test(o.name))a.seat=o});if(a.seat){a.s.updateMatrixWorld(true);a.seat.getWorldPosition(q.position);q.position.y-=.8-L.petS*.12}}}const a=put(L.hero,L.hero.g,'hero',1,{hit:L.swing>0?1:0,pose:L.sit?['Idle']:null,fast:2});if(a){armour(a,L.wear||{},L.cape,L.hue);sway(a)}if(a&&L.sit){if(a.r.visible)sitDown(a)}else if(a&&a.sat)standUp(a);if(a)inHand(a,L.hero)}
 // friends: the same body, armour, horse, car and dragon as your own
 for(const m of L.mates||[]){const h=m.h;if(!h||!h.g.visible)continue;const dr=m.pet&&m.pet[5]===1,hs=!dr&&m.hs>0,car=hs&&(m.hs-1>>3&63);
  if(m.pet&&m.d&&m.d.g.visible)put(m.d,m.d.g,'pet',1,{fly:1,shot:1},['red-dragon',3.1]);
  if(hs&&!car&&m.hg&&m.hg.g.visible){const k=(m.hs-1&3)===3?'dlong':'horse';put(m.hg,m.hg.g,k,k==='horse'?1.95:4.4,{},CAST[k])}else if(m.hg&&m.hg.rx&&car){const a=m.hg.rx;gone(a);m.hg.rx=null;for(const o of m.hg.g.children)o.visible=true}
  const a=put(h,h.g,'hero',1,{hit:m.swing>0?1:0,pose:dr||hs?['Idle']:null,fast:2});if(!a)continue;armour(a,{head:m.wear[0],chest:m.wear[1],feet:m.wear[2]},L.cloak(m.wear[3]),L.hue);sway(a);if(dr||hs){if(a.r.visible)sitDown(a)}else if(a.sat)standUp(a);inHand(a,h)}
 for(const a of[...actors])if(!seen9.has(a)){gone(a);if(a.own.rx===a)a.own.rx=null}};
// ---------- The pirate sea, the deep sea, races, hide and seek: real models ----------
// boats are still models: [file, scale, height of the middle, where the one who steers stands (along the boat)]
const BOATS={ship:['ship',.5,5.16,-4.5],pship:['pship',.37,5.22,-.4],sub:['sub',3.1,.95,.1]};
const seaM=new Map(),seaMat=(m,c)=>{const k=m.uuid+(c||'');if(!seaM.has(k)){const t=m.clone();if(c)t.color.multiply(new THREE.Color(c).convertSRGBToLinear());seaM.set(k,adapt(t,{}))}return seaM.get(k)};
// waits for a file, then fills the group: nothing stands in for it
const later=(f,g,put,n=0)=>{const F=want(f);if(F.ok)put(F,g);else if(!F.bad&&n<400)setTimeout(()=>later(f,g,put,n+1),150);return g};
const seaThing=(name,g,k,c,f)=>later('seathings',g,F=>{const o=F.scene.getObjectByName(name);if(!o)return;const q=o.clone(true);q.traverse(m=>{if(m.isMesh){m.castShadow=!f;if(c)m.material=/Material\.002/.test(m.material.name)?m.material:seaMat(m.material,c)}});q.scale.setScalar(k);f&&f(q);g.add(q)});
R9.model=n=>{const g=new THREE.Group();
 if(BOATS[n]){const[f,k,y,z]=BOATS[n];return later(f,g,F=>{const q=F.scene.clone(true),h=new THREE.Group();h.add(q);h.scale.setScalar(k);h.position.y=y;if(n==='sub')h.rotation.y=Math.PI;else h.rotation.y=Math.PI/2;h.position.z=z;q.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=n!=='sub';m.material=n==='pship'?seaMat(m.material,/sail/.test(m.material.name)?'#a83a3a':'#8d7f86'):m.material;m.material.side=THREE.DoubleSide}});g.add(h)})}
 if(n==='chest')return seaThing('chest',g,1.25,0,q=>{q.position.y=.38});
 if(n==='box'){const o=R9.thing(39,true);if(o)g.add(o);return g}
 const many=(l,s,leaf)=>{for(const[ge,m]of l||[]){const o=new THREE.Mesh(ge,matOf(m,leaf?{leaf:1}:{}));o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;g.add(o)}};
 if(n==='rock')many(M.r1||M.r0,1.15);else if(n==='bush')many(M.shrub0,1.15,1);else if(n==='tree')many(M[TREE[1][0]],4.6,1);return g};
// what is in the hand
const cloth=(k)=>{const c=document.createElement('canvas');c.width=128;c.height=96;const x=c.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<6;j++){x.fillStyle=(i+j)%2?'#f2f0ea':'#16161a';x.fillRect(i*16,j*16,16,16)}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const ge=new THREE.PlaneGeometry(.42,.3,14,6),p=ge.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)+.21)*17)*.022*(p.getX(i)+.21)/.42*2);ge.computeVertexNormals();return new THREE.Mesh(ge,new THREE.MeshStandardMaterial({map:t,roughness:.85,side:THREE.DoubleSide}))};
const SEAH={ship:g=>{const o=R9.model('ship');o.scale.setScalar(.035);o.rotation.y=.9;o.position.y=-.14;g.add(o)},sub:g=>{const o=R9.model('sub');o.scale.setScalar(.09);o.rotation.y=.9;o.position.y=-.08;g.add(o)},
 trident:g=>seaThing('trident',g,1.35,0,q=>{q.rotation.y=Math.PI/2;q.position.y=.18}),tmap:g=>seaThing('tmap',g,.42,0,q=>{q.rotation.y=.5}),cup1:g=>seaThing('cup',g,.42,'#ffd35a'),cup2:g=>seaThing('cup',g,.42,'#d9dde6'),cup3:g=>seaThing('cup',g,.42,'#b8743c'),
 rflag:g=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.011,.013,.95,10),new THREE.MeshStandardMaterial({color:0x6b4a30,roughness:.7}));r.position.y=.05;const f=cloth();f.position.set(.21,.36,0);g.add(r,f)},hflag:g=>{for(const[ge,m]of M.shrub0||[]){const o=new THREE.Mesh(ge,matOf(m,{leaf:1}));o.scale.setScalar(.2);o.position.y=-.1;g.add(o)}}};
Object.assign(HT0,{pirate:1.7,captain:1.8,kraken:.96,shark:1,jelly:1,angler:1});
Object.assign(CAST,{bucc:['pirate',1.02],gunner:['pirate',1.02],captain:['captain',1],squid:['kraken',1.55],shark:['shark',.85],jelly2:['jelly',1],angler:['angler',2.3]});
const SEABOSS={captain:{in:['Roar'],aim:['Fire'],charge:['Roar'],dash:['Strike'],volley:['Roar'],spin:['Strike'],dizzy:DOWN,walk:0},squid:{in:HOVER,slam:HOVER,ink:HOVER,spin:HOVER,rest:HOVER,walk:0}};
// the blue coat of one crew, the red coat of the other: red and blue change places in the picture
let coatT=null;const redCoat=m=>{const k=m.uuid+'red';if(seaM.has(k))return seaM.get(k);const t=m.clone(),im=m.map&&m.map.image;if(im&&!coatT){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const r=a[i];a[i]=Math.min(255,a[i+2]*1.15);a[i+2]=r*.8}x.putImageData(d,0,0);coatT=m.map.clone();coatT.image=c;coatT.needsUpdate=true}if(coatT)t.map=coatT;adapt(t,{});seaM.set(k,t);return t};
const seaBody=a=>{const k=a.kind;if(k==='bucc'||k==='gunner')a.s.traverse(o=>{let n='';for(let q=o;q&&q!==a.s;q=q.parent)n+=' '+q.name;if(/held_Sword/.test(n))o.visible=k==='bucc';if(/held_Gun/.test(n))o.visible=k==='gunner';if(k==='bucc'&&o.isMesh&&/Coat/.test(o.material.name))o.material=redCoat(o.material)});if(k==='jelly2')a.s.rotation.set(.93,Math.PI,0,'YXZ');if(k==='jelly2'||k==='angler'||k==='shark')a.s.position.y=a.len*.45;return a};
const seaStep=a=>{const t=performance.now()/1000+a.s.id;if(a.kind==='jelly2'){const q=Math.sin(t*2.6)*.09;a.s.scale.set(a.k*(1+q),a.k*(1+q),a.k*(1-q))}else if(a.kind==='angler')a.s.rotation.y=Math.PI+Math.sin(t*3.2)*.16;else if(a.kind==='captain')a.r.rotation.y=a.own.body?a.own.body.rotation.y:0};
// ---------- Fire, smoke, sparks, dust ----------
// The fire and smoke are photographs of a small fluid simulation (real/fire.webp, 64 pictures: red = light on the smoke, green = heat, alpha = thickness).
const FXN=()=>R9.q?420:220,px=[];let fxm=null,fxA=null,fxU=null;
function fxMake(){const n=420,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setIndex([0,1,2,0,2,3]);fxA={};for(const k of['iP','iV','iC','iX'])g.setAttribute(k,fxA[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
 fxU={t:{value:R9.fire},lum:{value:1}};
 const m=new THREE.ShaderMaterial({uniforms:fxU,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 iP,iV,iC,iX;varying vec2 v;varying vec4 C;varying vec4 X;varying float K;
void main(){v=position.xy+.5;C=iC;X=iX;K=iV.w;vec4 c=viewMatrix*vec4(iP.xyz,1.);float d=max(.05,length(c.xyz));
 if(K>.5&&K<1.5){vec3 a=(viewMatrix*vec4(iV.xyz,0.)).xyz;vec3 s=cross(a,c.xyz);s/=max(1e-5,length(s));c.xyz+=a*position.y+s*position.x*iP.w;}
 else{float k=K<.5?1.-min(.35,iP.w*.3/d):1.;float a=iX.y,q=cos(a),e=sin(a);c.xyz*=k;c.xy+=vec2(position.x*q-position.y*e,position.x*e+position.y*q)*iP.w*k;}
 C.a*=K<.5?smoothstep(.2,.7,d):1.;gl_Position=projectionMatrix*c;}`,
  fragmentShader:`uniform sampler2D t;uniform float lum;varying vec2 v;varying vec4 C;varying vec4 X;varying float K;
vec4 cell(float f){float y=floor(f/8.),x=f-y*8.;return texture2D(t,vec2((x+v.x)/8.,1.-(y+1.-v.y)/8.));}
void main(){vec2 p=v*2.-1.;
 if(K<.5){float f=clamp(X.x,0.,63.),f0=floor(f);vec4 s=mix(cell(f0),cell(min(63.,f0+1.)),f-f0);float h=s.g*X.z;
  vec3 fire=X.w>.5?C.rgb*h*2.2+vec3(h*h*h):vec3(h*2.6,pow(h,1.7)*2.,h*h*h*1.3);float a=s.a*C.a;
  vec3 sm=(X.w>.5?mix(C.rgb,vec3(1.),.35):C.rgb)*(s.r*1.4-.04)*lum;gl_FragColor=vec4(sm*a+min(fire,vec3(1.3))*C.a,a);}
 else if(K<1.5){float w=1.-abs(p.x),l=K>1.15?1.:(1.-abs(p.y))*smoothstep(-1.,.9,p.y);float a=w*w*min(1.,l*1.8)*C.a;gl_FragColor=vec4(C.rgb*a+vec3(pow(w,6.)*a*.7),0.);}
 else if(K<2.5){float r=max(0.,1.-length(p));float a=(r*r*.7+pow(r,7.))*C.a;gl_FragColor=vec4(C.rgb*a,0.);}
 else{float n=atan(p.y,p.x),r=length(p)-.66-.16*sin(n*3.+X.x)-.1*sin(n*5.+X.x*2.3);if(r>0.)discard;gl_FragColor=vec4(C.rgb*lum*(.95+.45*(p.y-p.x*.5)),1.)*C.a;}}`});
 fxm=new THREE.Mesh(g,m);fxm.frustumCulled=false;fxm.renderOrder=4;scene.add(fxm)}
const rnd=(a=1)=>(Math.random()-.5)*2*a,rgb9=new Map(),rgbOf=c=>{let r=rgb9.get(c);if(!r){const q=new THREE.Color(c);rgb9.set(c,r=[q.r,q.g,q.b])}return r};
// k: 0 smoke and fire, 1 streak of light, 2 glow, 3 chip of earth
function bitOf(k,x,y,z,o){if(px.length>=FXN()){const i=px.findIndex(q=>q.k===0&&q.t>q.L*.55||q.k===3);px.splice(i<0?0:i,1)}const q={k,x,y,z,vx:0,vy:0,vz:0,t:-(o.wait||0),L:1,s0:1,s1:1,c:[1,1,1],a:1,h:0,f0:0,f1:63,g:0,d:0,r:Math.random()*6.28,w:0,tint:0,...o};px.push(q);return q}
const SMK=[.56,.53,.5],lite9=()=>R9.q?1:.5;
function sparks(x,y,z,n,v,c,o={}){n=Math.ceil(n*lite9());for(let i=0;i<n;i++){const a=Math.random()*6.28,u=rnd(),s=Math.sqrt(1-u*u),q=v*(.35+Math.random()*.65);bitOf(1,x,y,z,{vx:Math.cos(a)*s*q,vy:Math.abs(u)*q*(o.up??1)+(o.all?u<0?-2*Math.abs(u)*q:0:0),vz:Math.sin(a)*s*q,L:(.35+Math.random()*.55)*(o.L||1),s0:o.s||.035,s1:.01,c:Array.isArray(c[0])?c[i%c.length]:c,g:o.g??9,d:o.d??.9,len:o.len||.045,a:1})}}
function chips(x,y,z,n,c,v){n=Math.ceil(n*lite9());for(let i=0;i<n;i++)bitOf(3,x+rnd(.3),y+rnd(.25),z+rnd(.3),{vx:rnd(v),vy:Math.random()*v+1,vz:rnd(v),L:.5+Math.random()*.5,s0:.045+Math.random()*.06,s1:.03,c:c[i%c.length],g:11,d:.3,f0:Math.random()*6,f1:0,w:rnd(9),chip:1})}
function dust(x,y,z,n,s,c,v=.6,a=.35){n=Math.ceil(n*lite9());for(let i=0;i<n;i++)bitOf(0,x+rnd(s*.35),y+rnd(s*.25),z+rnd(s*.35),{vx:rnd(v),vy:Math.random()*v*.7+.1,vz:rnd(v),L:.7+Math.random()*.6,s0:s*.7,s1:s*1.7,c,a,f0:34,f1:62,d:1.6,w:rnd(.4)})}
let lit=null;const light9=(x,y,z,c,i,d,L)=>{if(!lit||lit.i*(1-lit.t/lit.L)<i)lit={x,y,z,c,i,d,L,t:0}};
const HOT=new Set(['#ff8a2e','#ff5a2a','#ff7a2f','#ff5a5f']);let earth={};
R9.earth=C=>earth=C;
// every small burst of the game comes here: earth gives chips and dust, magic gives fine sparks
R9.burst=(x,y,z,cols,n,up)=>{if(!fxm)return false;const c=cols.map(rgbOf);
 if(Object.values(earth).includes(cols)){const d=c.map(q=>q.map(v=>v*.8));chips(x,y,z,Math.min(14,n),d,1.6+up*.4);if(n>2)dust(x,y,z,n>9?4:2,n>9?.8:.45,d[0].map(v=>v*.55+.3),.5,n>9?.4:.28);return true}
 sparks(x,y,z,Math.min(34,n+2),1.4+up*1.25,c.map(q=>q.map(v=>v*.9+.08)),{L:1,s:.03,len:.06,g:6});
 if(n>=12||HOT.has(cols[0])){const hot=HOT.has(cols[0]),s=Math.min(1.8,.5+n*.03);for(let i=0;i<(hot?2:1)+(n>25?1:0);i++)bitOf(0,x+rnd(.2),y+rnd(.2),z+rnd(.2),{vy:.5,L:.55+Math.random()*.4,s0:s*.8,s1:s*1.6,c:hot?SMK:c[0],tint:hot?0:1,h:hot?1:.5,a:hot?.7:.4,f0:hot?5:16,f1:60,d:1,w:rnd(.5)})}
 return true};
R9.boom=(k,p,R)=>{if(!fxm)return;const x=p.x,y=p.y+.2,z=p.z;
 if(k==='firework'){const P9=[[1,.37,.63],[1,.85,.45],[.5,1,.8],[.4,.8,1]],c=P9[Math.random()*4|0];bitOf(2,x,y,z,{L:.25,s0:9,s1:5,c,a:.8});sparks(x,y,z,R9.q?130:170,15,[c,c,[1,.95,.85]],{all:1,g:2.2,d:1.5,L:2.3,s:.17,len:.11});dust(x,y,z,3,2,SMK,.5,.2);light9(x,y,z,c,2,26,.7);return}
 if(k==='icebomb'||k==='bounce'){const ice=k==='icebomb',c=ice?[.75,.9,1]:[.55,.95,.85];bitOf(2,x,y,z,{L:.18,s0:R*2.2,s1:R,c,a:.8});for(let i=0;i<9*lite9();i++){const a=i*2.4;bitOf(0,x+Math.cos(a)*.4,y+rnd(.4),z+Math.sin(a)*.4,{vx:Math.cos(a)*R*1.3,vy:.3+Math.random(),vz:Math.sin(a)*R*1.3,L:1.1+Math.random()*.9,s0:R*.45,s1:R*1.05,c,tint:1,a:.5,f0:24,f1:62,d:2.2,w:rnd(.3)})}sparks(x,y,z,36,9,[c,[1,1,1]],{s:.045,len:.05});light9(x,y,z,c,1.6,R*4,.4);return}
 bitOf(2,x,y,z,{L:.13,s0:R*4.2,s1:R*2.5,c:[1,.9,.7],a:1});bitOf(2,x,y+R*.2,z,{L:.55,s0:R*4.5,s1:R*3,c:[1,.42,.12],a:.38});
 for(let i=0;i<(R9.q?7:4);i++){const a=i*2.4+Math.random(),o=i?R*.33:0;bitOf(0,x+Math.cos(a)*o,y+R*.18+rnd(R*.2),z+Math.sin(a)*o,{vx:Math.cos(a)*R*.5,vy:R*(.2+Math.random()*.35),vz:Math.sin(a)*R*.5,L:1.5+Math.random()*.9,s0:R*1.25,s1:R*(1.9+Math.random()*.5),c:[.3,.28,.27],h:1,a:.92,f0:0,f1:62,d:1.5,w:rnd(.15),r:rnd(.9),wait:i*.02,ease:.62})}
 for(let i=0;i<8*lite9();i++){const a=i*.785*(R9.q?1:2)+Math.random()*.4;bitOf(0,x+Math.cos(a)*R*.3,y-.1,z+Math.sin(a)*R*.3,{vx:Math.cos(a)*R*1.7,vy:.25,vz:Math.sin(a)*R*1.7,L:1.2+Math.random()*.6,s0:R*.4,s1:R*.95,c:[.62,.55,.46],a:.42,f0:32,f1:62,d:2.1,w:rnd(.3)})}
 sparks(x,y,z,R>4?40:26,R*3.6,[[1,.72,.32],[1,.5,.16],[1,.88,.6]],{L:1.15,s:.05});chips(x,y,z,R>4?34:22,[[.3,.23,.17],[.4,.33,.26],[.2,.17,.14]],R*1.7);light9(x,y+.6,z,[1,.6,.28],3.2,R*5,.6)};
R9.muzzle=(at,d,big)=>{if(!fxm)return;const r=ctx.cam.matrixWorld.elements,s=big?1.5:1,x=at.x+d.x*.12+r[0]*.41-r[4]*.1,y=at.y+d.y*.12+r[1]*.41-r[5]*.1,z=at.z+d.z*.12+r[2]*.41-r[6]*.1;
 bitOf(2,x,y,z,{L:.06,s0:.6*s,s1:.4*s,c:[1,.72,.36],a:.9});for(let i=0;i<2;i++)bitOf(0,x+d.x*i*.12,y+d.y*i*.12,z+d.z*i*.12,{vx:d.x*3,vy:d.y*3,vz:d.z*3,L:.085,s0:.3*s,s1:.46*s,c:SMK,h:1.1,a:.9,f0:3,f1:13,near:1});
 for(let i=0;i<5;i++)bitOf(1,x,y,z,{vx:d.x*11+rnd(3),vy:d.y*11+rnd(3),vz:d.z*11+rnd(3),L:.08+Math.random()*.08,s0:.02,s1:.005,c:[1,.75,.4],len:.03,g:2});
 bitOf(0,x+d.x*.15,y+d.y*.15,z+d.z*.15,{vx:d.x*1.6+rnd(.2),vy:d.y*1.6+.35,vz:d.z*1.6+rnd(.2),L:.9,s0:.25*s,s1:1.05*s,c:[.7,.69,.68],a:.26,f0:36,f1:62,d:2,w:rnd(.6),near:1});light9(x,y,z,[1,.7,.38],1.5,9,.07)};
// where a bullet lands: a puff, a few chips, a few sparks
R9.hit=(p,v)=>{if(!fxm)return false;const l=Math.hypot(v.x,v.y,v.z)||1,x=p.x-v.x/l*.25,y=p.y-v.y/l*.25,z=p.z-v.z/l*.25;dust(x,y,z,2,.3,[.66,.6,.52],.5,.45);chips(x,y,z,4,[[.4,.34,.28],[.3,.25,.2]],1.8);sparks(x,y,z,5,4,[1,.78,.42],{L:.45,s:.018});return true};
// what flies leaves something behind it
R9.trail=(q,dt)=>{if(!fxm)return;const p=q.g.position,k=q.kind;if(k==='flame'&&!q.g.visible)return;if(k==='rocket'||k==='heart'||k==='flame'){q.tr=(q.tr||0)+dt*(R9.q?42:22);while(q.tr>1){q.tr--;const u=Math.random()*dt,x=p.x-q.v.x*u,y=p.y-q.v.y*u,z=p.z-q.v.z*u;bitOf(0,x,y,z,{vx:rnd(.3),vy:.35,vz:rnd(.3),L:k==='rocket'?.9:k==='flame'?.3:.5,s0:.4,s1:k==='rocket'?1.15:.8,c:k==='rocket'?[.72,.7,.68]:SMK,h:1,a:k==='rocket'?.5:.6,f0:4,f1:k==='flame'?30:60,d:1,ease:.55,w:rnd(.6)})}light9(p.x,p.y,p.z,[1,.6,.3],1.1,8,.1)}
 else if(/bomb|tnt/.test(k)&&Math.random()<dt*26)sparks(p.x,p.y+.3,p.z,2,1.6,[1,.75,.35],{L:.4,s:.016})};
// a wave on the ground: a soft ring, and the dust it pushes along
let ringT=null,markT=null;const ringPic=f=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);for(const[a,o]of f)r.addColorStop(a,`rgba(255,255,255,${o})`);g.fillStyle=r;g.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)};
const flat9=(t,c,y)=>{const g=new THREE.PlaneGeometry(2,2);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,color:c,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=3;return m};
R9.ring=(x,y,z,max,col)=>{ringT=ringT||ringPic([[0,0],[.6,0],[.86,.22],[.95,.9],[1,0]]);if(fxm){const n=R9.q?18:10,c=rgbOf(col).map(v=>v*.35+.42);for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.2,L=Math.max(.3,(max-.5)/8.5);bitOf(0,x+Math.cos(a)*.5,y+.25,z+Math.sin(a)*.5,{vx:Math.cos(a)*8.5,vy:.2,vz:Math.sin(a)*8.5,L,s0:.7,s1:1.5+max*.1,c,a:.42,f0:30,f1:60,w:rnd(.5)})}}return flat9(ringT,col)};
R9.mark=col=>{markT=markT||ringPic([[0,.12],[.7,.22],[.93,.75],[.97,.9],[1,0]]);return flat9(markT,col)};
// lightning: a bright thread with branches, its light, and smoke where it lands
R9.bolt=a=>{if(!fxm)return false;const seg=(x,y,z,X,Y,Z,w,o)=>{for(const[s,c,l]of[[w*7,[.45,.6,1],.28*o],[w,[.95,.97,1],o]])bitOf(1,(x+X)/2,(y+Y)/2,(z+Z)/2,{ax:[(X-x)*1.04,(Y-y)*1.04,(Z-z)*1.04],L:.24,s0:s,s1:s*.6,c,a:l,flick:1})};
 for(let i=0;i<12;i++){const g=j=>[a.getX(j),a.getY(j),a.getZ(j)],p=g(i),q=g(i+1);seg(...p,...q,.16,1);if(i%3===1){let b=p;for(let k=0;k<3;k++){const e=[b[0]+rnd(2.2),b[1]-1.6-Math.random(),b[2]+rnd(2.2)];seg(...b,...e,.07,.6);b=e}}}
 const x=a.getX(12),y=a.getY(12),z=a.getZ(12);bitOf(2,x,y+.5,z,{L:.25,s0:9,s1:6,c:[.7,.8,1],a:.9});sparks(x,y+.2,z,22,8,[.85,.9,1],{s:.04});dust(x,y+.3,z,4,1.3,[.4,.39,.4],.7,.5);light9(x,y+2,z,[.7,.8,1],3.4,30,.28);return true};
const camP=new V3();let lampWas=null;
R9.fx=(dt,lamps)=>{if(!R9.fire)return;if(!fxm)fxMake();fxU.lum.value=1.05-.78*ctx.skyU.nt.value-.2*ctx.skyU.du.value;dt=Math.min(dt,.1);
 for(let i=px.length;i--;){const q=px[i];q.t+=dt;if(q.t>=q.L){px.splice(i,1);continue}if(q.t<0)continue;const k=Math.exp(-q.d*dt);q.vx*=k;q.vz*=k;q.vy=q.vy*k-q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.r+=q.w*dt}
 const c=camP.setFromMatrixPosition(ctx.cam.matrixWorld);for(const q of px)q.D=(q.x-c.x)**2+(q.y-c.y)**2+(q.z-c.z)**2+(q.k&&q.k<3?-1e6:0);px.sort((a,b)=>b.D-a.D);
 const{iP,iV,iC,iX}=fxA;let n=0;for(const q of px){if(q.t<0||n>=420)continue;const u=q.t/q.L,j=n*4,e=1-(1-u)*(1-u),s=q.s0+(q.s1-q.s0)*(q.k===0?e:u);let a=q.a*(q.k===0?Math.min(1,(1-u)*2.2):q.k===3?1:1-u*u);if(q.k===0&&q.f0>20)a*=Math.min(1,q.t/.12);if(q.flick&&Math.random()<.3)a*=.35;
  iP.array.set([q.x,q.y,q.z,q.k===1?Math.max(s,Math.sqrt(q.D+(1e6))*.0016):s],j);const A=q.ax,l=q.len||0;iV.array.set(A?[A[0],A[1],A[2],1.3]:[q.vx*l,q.vy*l,q.vz*l,q.k],j);iC.array.set([q.c[0],q.c[1],q.c[2],a],j);iX.array.set([q.chip?q.f0:q.f0+(q.f1-q.f0)*(q.ease?Math.pow(u,q.ease):u),q.r,q.h,q.tint],j);n++}
 fxm.geometry.instanceCount=n;fxm.visible=n>0||tick9<40;if(n)for(const k in fxA){fxA[k].updateRange.count=n*4;fxA[k].needsUpdate=true}
 const o=lamps&&lamps[3];if(o){if(lit){lit.t+=dt;if(lit.t>=lit.L)lit=null}if(lit){if(!lampWas)lampWas=[o.position.clone(),o.color.getHex(),o.distance];const k=1-lit.t/lit.L;o.position.set(lit.x,lit.y,lit.z);o.color.setRGB(...lit.c);o.distance=lit.d;o.intensity=lit.i*k*k}else if(lampWas){o.position.copy(lampWas[0]);o.color.setHex(lampWas[1]);o.distance=lampWas[2];o.intensity=0;lampWas=null}}};
R9.fxCount=()=>px.length;R9.fxMesh=()=>fxm;
// ---------- Every frame ----------
let foot=0;
R9.light=(night,dusk,sun,hemi,rain,clock,fog,under,Q)=>{U.wt.value=clock;U.rain.value=Q?0:rain;if(Q){U.kS.value=2.4;U.kA.value=.9;U.kE.value=.8;return}
 U.kS.value=mix(mix(4.6,4.2,dusk),3.6,night)*(1-rain*.75);U.kA.value=mix(mix(.72,.74,dusk),.62,night);U.kE.value=mix(.9,.35,night);
 sun.color.setRGB(1,.94,.84).lerp(col.setRGB(1,.62,.36),dusk).lerp(col.setRGB(.62,.72,1),night);hemi.color.setRGB(.72,.84,1).lerp(col.setRGB(.86,.68,.66),dusk).lerp(col.setRGB(.42,.52,.85),night);hemi.groundColor.setRGB(.34,.32,.24).lerp(col.setRGB(.1,.11,.16),night);
 if(!under){fog.color.setRGB(.74,.82,.89).lerp(col.setRGB(.80,.56,.44),dusk*.9).lerp(col.setRGB(.13,.17,.27),night).lerp(col.setRGB(.5,.54,.58),rain*(1-night)*.8);fog.near*=.8}else fog.color.setRGB(.05,.20,.24).multiplyScalar(1-night*.7)};
R9.aim=(on,x,y,z)=>{U.aimP.value.set(x,y,z,on?1:0)};
R9.leafy=(get,a,y,b)=>{for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(let q=0;q<3;q++)if(LEAF(get(a+i,y+q,b+j)))return true;return false};
R9.feet=(dt,P,on)=>{let g=0;if(on){const h=R9.ground(P.x,P.y,P.z);if(h!==null)g=Math.max(-.45,Math.min(.45,h-P.y))}foot+=(g-foot)*Math.min(1,dt*14);return foot};
// ---------- Glow round bright things, and a little film colour: one copy of the picture, worked on at a quarter of the size ----------
let po=null;
R9.post=fx=>{if(!R9.ready||fx.q<2||fx.lite)return;const ren=ctx.ren;if(!po){const mk=(f,u)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D m;uniform vec2 p;'+f}));m.frustumCulled=false;const s=new THREE.Scene();s.add(m);return{s,u:m.material.uniforms,m:m.material}},u=()=>({m:{value:null},p:{value:new THREE.Vector2()}});
  po={cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),z:new THREE.Vector2(),o:new THREE.Vector2(),
   cut:mk('void main(){vec3 c=.25*(texture2D(m,v+p*vec2(-1.,-1.)).rgb+texture2D(m,v+p*vec2(1.,-1.)).rgb+texture2D(m,v+p*vec2(-1.,1.)).rgb+texture2D(m,v+p).rgb);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.84,1.,l),1.);}',u()),
   blur:mk('void main(){vec3 c=texture2D(m,v).rgb*.2;c+=(texture2D(m,v+p*1.4).rgb+texture2D(m,v-p*1.4).rgb)*.17;c+=(texture2D(m,v+p*3.3).rgb+texture2D(m,v-p*3.3).rgb)*.12;c+=(texture2D(m,v+p*5.6).rgb+texture2D(m,v-p*5.6).rgb)*.07;c+=(texture2D(m,v+p*8.).rgb+texture2D(m,v-p*8.).rgb)*.04;gl_FragColor=vec4(c,1.);}',u()),
   add:mk('void main(){vec2 d=v-.5;gl_FragColor=vec4(texture2D(m,v).rgb*.42,dot(d,d)*.42);}',u())};
  Object.assign(po.add.m,{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor})}
 const s=ren.getDrawingBufferSize(po.z);if(!po.shot||po.w!==s.x||po.h!==s.y){for(const k of['shot','a','b'])po[k]&&po[k].dispose();po.w=s.x;po.h=s.y;const t=po.shot=new THREE.DataTexture(null,s.x,s.y,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;for(const k of['a','b'])po[k]=new THREE.WebGLRenderTarget(s.x>>2,s.y>>2,{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter})}
 const go=(q,t,x,y,to)=>{q.u.m.value=t;q.u.p.value.set(x,y);ren.setRenderTarget(to);ren.render(q.s,po.cam)},su=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.copyFramebufferToTexture(po.o.set(0,0),po.shot);const ac=ren.autoClear;ren.autoClear=false;
 go(po.cut,po.shot,1/s.x,1/s.y,po.a);const w=4/s.x,h=4/s.y;go(po.blur,po.a.texture,w,0,po.b);go(po.blur,po.b.texture,0,h,po.a);go(po.blur,po.a.texture,w*2.4,0,po.b);go(po.blur,po.b.texture,0,h*2.4,po.a);go(po.add,po.a.texture,0,0,null);ren.autoClear=ac;ren.shadowMap.autoUpdate=su};
return R9})();

// the graphics card stopped: say so instead of an empty picture
// ---------- Who made the models: their licences ask for this page ----------
const MADE=['Rowboat',"Ankylosaurus", "Baby Dragon", "Bay Horse", "Bone Colossus", "Brachiosaurus", "Brown Rabbit", "Dairy Cow", "Dilophosaurus", "Frost Troll", "Heavy Battle Mech", "Helper Robot", "Ice Dragon", "Lava Giant", "Man Casual", "Minotaur", "Mushroom King", "Parasaurolophus", "Pteranodon", "Robot Dog", "Sand Worm", "Scout Mech", "Spider Robot", "Spinosaurus", "Stegosaurus", "Stone Golem", "Swamp Ogre", "Three Headed Hound", "Triceratops", "Tyrannosaurus Rex", "Velociraptor", "Wild Boar", "Woolly Sheep", "Wyvern"];
REAL.credits=()=>{if(document.getElementById('made'))return;const d=document.createElement('div'),x=document.createElement('button'),el=(t,s,css)=>{const e=document.createElement(t);e.textContent=s;if(css)e.style.cssText=css;d.append(e);return e},link=(s,u)=>{const a=el('a',s,'display:block;color:#ffd24a;direction:ltr;text-align:start');a.href=u;a.target='_blank';a.rel='noopener'};
 d.id='made';d.dir='rtl';d.setAttribute('role','dialog');d.setAttribute('aria-label','من صنع المجسمات');d.style.cssText='position:fixed;inset:0;z-index:98;overflow:auto;padding:24px max(20px,calc(50% - 340px));background:#1d1030;color:#fff;font:500 17px/1.7 Baloo Bhaijaan 2,sans-serif';
 el('h2','من صنع المجسمات','margin:0 0 8px');el('p','المخلوقات من vinish.dev برخصة CC BY 4.0. صغّرنا الملفات وغيّرنا الأحجام.','margin:0');link('vinish.dev/free-3d-models','https://vinish.dev/free-3d-models/');link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/');
 const l=el('p',MADE.map(n=>'"'+n+'" by vinish.dev').join(', '),'direction:ltr;text-align:start;font-size:14px;opacity:.85');l.lang='en';
 el('p','التنين واليدان والقوس والرمح والسيارات والمسدسات والقنابل والدرع والعباءة والأشياء الصغيرة من Sketchfab برخصة CC BY 4.0. صغّرنا الملفات وغيّرنا بعض الألوان.','margin:0');for(const[a,b,u]of[["Royal Navy Shipboy","JanPohl","5dacf3bcbf354273a5d2848cddc42b3c"],["Filibuster","dani1945cska","69b079e7f79e4c52b52c77c87e81eec6"],["Kraken v2","lawtrigg","4691fa1b881b4d43936b706f18dba169"],["Great White Shark","Mehrus","e4f107a6d87b424fb165aba9a53d0665"],["Jellyfish_003","n-","7ef761c3eb2143b6a7178ddfb97e9e88"],["Angler Fish Creature (Pamuya)","rayro","906c853620194693a85f5e3df3f3dbb1"],["Yellow Submarine","LandonWright","0dcb53b8f0734509a83a51e672d27dc4"],["Trident","shooter24994","603aa96860c148ba996f3937cd7463ec"],["Trophy Cup 001","ngohongminh1985","6837514b47324792bcfd9b970f8a7853"],["Treasure Map","yisus35","afc17387276649d98f058caea9c56b01"],['Animated Dragon Three Motion Loops','LasquetiSpice','eca98cf6cd084c1596cecf716e110c29'],['First Person arms','bumstrum','e3c42c05b22944e5839deb8e003f0987'],['Wooden Bow Free','Red_Ilya','a762abcffc27478caf19dfaac086485d'],['Medieval Spear','iedalton','f61070945153418fa11c4abae286b292'],['Arrow','BeerPuls','8a85003c1d604fc5a3b1d298e88a9d2b'],["Ford Explorer Sport","David_Holiday","406e9a796d4e4852a2ab67d4d391a119"],["Mercedes E Class W212", "better_peter", "119c5e10733142b197aa53b86f6aeb04"],["Rolls Royce Ghost", "kurojishi", "1f614e803fc24946b83bdc2dd9926d62"],["Land Rover Defender 110", "meeww", "5773ec04488b46148816b5f7a9f3f44f"],["Fictional supercar - V12 Goblin","ollitei","0a20e49ad5774d778567cb5c3f345786"],["Phoenix 455 '71","Daniel Zhabotinsky","955edc733c6d44fabc0ad7c246a15896"],["Lightbody Lifted '85","Daniel Zhabotinsky","67beae18c3d24be68f9c8f0ec382d8e3"],["Conquer '89 Pickup","Daniel Zhabotinsky","6c48c94be8974dc7a5932f697c0ba68f"],["LCT 3000 '95","Daniel Zhabotinsky","663a0953c038434a918cb85725c88ffa"],["Shvan '92","Daniel Zhabotinsky","09d718c9cf72401b8534d265a06a803f"],["Fairheaven LT '80","Daniel Zhabotinsky","e2678da920cc4be68dbc193727919ffb"],["Bokaroo '67","Daniel Zhabotinsky","22015d1863d6455aa31cfd738b972c50"],["Generic passenger car pack","Comrade1280","20f9af9b8a404d5cb022ac6fe87f21f5"],["Generic civil service vehicles pack","Comrade1280","8ff2a13f30914932a70c7950cfa58465"],["Tractor","le0tard","278fc1e0516c401eba358d3aa2e55635"],["Dune Buggy \"jump\"","XP_Frost","c9838cac69904010923d5024168b0893"],["9mm Pistol","TORI106","43bc09f5aace4346a8a2b6e1580fc03f"],["Submachine Gun","J.J.West","85d319704eba40678af7e64df81ec58d"],["Quad Barrel Shotgun","soidev","a564c7b0d4194577baf49e6c5066635d"],["Sniper","DJMaesen","cdefd833b4b5407ba32c53c9e7f50cae"],["Bazooka/ Rocket Launcher Low Poly","Shaz","bf7d92ee041b4506973841f46b14ce62"],["Round Bomb","Rectus","2148b02dd8c948f797903f75988d8717"],["Dynamite bundle","DJMaesen","6d333be39e454b458d48ad86f8a78df4"],["Gold Nugget","Full Circle CS Inc.","c6e0507e1f5a48abae4b2fff5639fd90"],["Diamond","Karolina Renkiewicz","1ab1e8de5a604b4081c15326eaa5682b"],["Crystal","SebastianSosnowski","dc521f0925fb4f67b969d53e001d5bfe"],["Lowpoly PBR Knight Armour","soidev","7e8485a272784e6cb3b5bda68ff319fa"],["Cape","hate","61e185ae00b640258071c581ab40f749"],["Meat raw Rib  game ready model","KIMMEN_AWIP","7239ceff0bbf4510afe08656553978e0"],["Laptop","Aullwen","7d870e900889481395b4a575b9fa8c3e"],["9mm Parabellum Rounds","creationwasteland","78272e2976aa4997878e738089eca498"],["Chainsaw","badmacpanda","1ca74a176d764078b72a1a936ea3e9c9"],["Dragon Egg","SkinRender","95f90e93a7cc4bce8e813411e0c53483"],["car key","Marie0210","3b219bc0dd93403eb26b60bb396b2316"],["Spyglass","Ozhogi","286a52802a0e4a9e89a5de34eec86851"]])link('"'+a+'" by '+b,'https://sketchfab.com/3d-models/'+u);el('p','الأرض والصخور والنباتات والأثاث والأدوات والأبواب والسماء من Poly Haven برخصة CC0.','margin:0');link('polyhaven.com','https://polyhaven.com');el('p','الأشجار من ez-tree لصاحبه Daniel Greenheck برخصة MIT.','margin:12px 0 0');link('github.com/dgreenheck/ez-tree','https://github.com/dgreenheck/ez-tree');
 x.textContent='رجوع';x.style.cssText='margin-top:18px;padding:10px 28px;font:inherit';x.addEventListener('click',()=>d.remove());d.append(x);document.body.append(d);x.focus()};
addEventListener('webglcontextlost',()=>{if(!REAL.on||document.getElementById('lostgl'))return;const d=document.createElement('div');d.id='lostgl';d.dir='rtl';d.style.cssText='position:fixed;inset:auto 0 0 0;z-index:99;padding:16px;background:#2a1a45;color:#fff;text-align:center;font:600 18px/1.6 Baloo Bhaijaan 2,sans-serif';const b=document.createElement('button');b.textContent='العب بالمكعبات';b.style.cssText='margin-inline-start:12px;padding:8px 18px;font:inherit';b.addEventListener('click',()=>REAL.pick('blocks'));d.append('توقف الرسم الواقعي على هذا الجهاز. ',b);document.body.append(d)},true);
