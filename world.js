'use strict';
// ---------- World data: six-sided cells in odd-row offset coordinates ----------
// OO: where the 1024 cells wide land of the older versions begins. OFF: where the first big map (288 cells) begins.
const W=1536,D=1536,OO=256,OFF=OO+368,HT=48,N=W*D,R=.65,H=.75,SX=R*Math.sqrt(3),SZ=R*1.5,SEA=10,SEAY=SEA*H-.16;
const cells=new Uint8Array(N*HT),tops=new Uint8Array(N);
const AP=SX/2; // hexagon apothem
const EVEN=[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]],ODD=[[1,0],[1,1],[0,1],[-1,0],[0,-1],[1,-1]];
const nb=(z,i)=>(z&1?ODD:EVEN)[i];
const at=(x,y,z)=>x+z*W+y*N;
const get=(x,y,z)=>y<0?24:y>=HT?0:(x<0||z<0||x>=W||z>=D)?24:cells[x+z*W+y*N];
const cx=(x,z)=>SX*(x+.5*(z&1)),cz=z=>SZ*z;
function toCell(px,pz){
  let q=(Math.sqrt(3)/3*px-pz/3)/R,r=(2/3*pz)/R,s=-q-r,a=Math.round(q),b=Math.round(r),c=Math.round(s);
  const da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c-s);
  if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;
  return [a+((b-(b&1))>>1),b];
}
// ---------- Pieces ----------
// n name, t seconds by hand, k best tool, need minimum tool level, d what you receive
const B=[null,
{n:'عشب',k:'shovel',t:.6},{n:'تراب',k:'shovel',t:.6},{n:'حجر',t:3.6,k:'pick',need:1},{n:'رمل',k:'shovel',t:.5},{n:'جذع',t:1.7,k:'axe'},{n:'ألواح',t:1.3,k:'axe'},
{n:'بتلات وردية',t:.3},{n:'بتلات ذهبية',t:.3},{n:'بتلات بنفسجية',t:.3},{n:'طوب الخلية',t:2.6,k:'pick',need:1},{n:'زجاج',t:.4},{n:'فانوس',t:.4},
{n:'جص أبيض',t:1.8,k:'pick'},{n:'بلاط أزرق',t:2.2,k:'pick'},{n:'بلاط أحمر',t:2.2,k:'pick'},{n:'ثلج',k:'shovel',t:.5},
{n:'صخر العنبر',t:4.2,k:'pick',need:1,d:'amber'},{n:'صخر البلّور',t:5.5,k:'pick',need:2,d:'crystal'},
{n:'شجيرة توت',t:.4},{n:'شجيرة',t:.4},{n:'طاولة الصنع',t:1.4,k:'axe'},{n:'موقد',t:1.6,k:'pick'},{n:'سرير',t:.8},{n:'قاع',t:1e9},{n:'رماد',k:'shovel',t:.7},{n:'صخر متوهج',t:2.4,k:'pick',need:1},{n:'جليد',t:1.2,k:'pick'},{n:'رخام الرياح',t:2.4,k:'pick',need:1},{n:'صخر أسود',t:3,k:'pick',need:1},{n:'خام الذهب',t:5,k:'pick',need:2,d:'gold'},{n:'خام الألماس',t:7,k:'pick',need:3,d:'diamond'},{n:'خام المعدن الأسطوري',t:16,k:'pick',need:5,d:'star'},...Array.from({length:6},()=>({n:'باب',t:1.3,k:'axe'})),{n:'صندوق',t:1.6,k:'axe'},{n:'زهرة الضوء',t:3,k:'pick'}];
// 33-35 a closed door from the floor up, 36-38 the same door open, 39 a chest, 40 the light bloom: drawn as models, not from the painted sheet
const DOOR=33,CHEST=39,FLOWER=40,MODEL=c=>c===23||c>=33,isDoor=c=>c>=33&&c<=38,solid=(x,y,z)=>{const c=get(x,y,z);return c>=36&&c<=38?0:c};
const GLASS=11,GLOW={12:1,22:1,26:1},LAMP={12:1,22:1,40:1};
// ---------- Noise ----------
let seed=1;
const hash=(a,b,c=0)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177)^Math.imul(seed,1442695041);h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296};
const sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
function n2(x,y,k){const a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b);return mix(mix(hash(a,b,k),hash(a+1,b,k),u),mix(hash(a,b+1,k),hash(a+1,b+1,k),u),v)}
function n3(x,y,z,k){const c=Math.floor(y),w=sm(y-c);return mix(n2(x,z,k+c*7),n2(x,z,k+c*7+7),w)}
const fbm=(x,y,k)=>n2(x,y,k)*.55+n2(x*2.1,y*2.1,k+1)*.28+n2(x*4.3,y*4.3,k+2)*.17;
// ---------- Islands ----------
let spawn=[0,0,0],decor=[],seedSpots=[],portals=[],arena=null,starOre=[];const landCol=new Uint8Array(N);
function hexDist(x1,z1,x2,z2){const q1=x1-((z1-(z1&1))>>1),q2=x2-((z2-(z2&1))>>1),dq=q1-q2,dr=z1-z2;return(Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2}
function disc(x,z,r,f){for(let b=z-r;b<=z+r;b++)for(let a=x-r-1;a<=x+r+1;a++){const d=hexDist(x,z,a,b);if(d<=r&&a>0&&b>0&&a<W-1&&b<D-1)f(a,b,d)}}
// The heart of the map is worked out on its own 160 x 160 sheet, always the same for a seed, so old homes stay where they were built.
const HEART=(()=>{const W=160,D=160,N=W*D,cells=new Uint8Array(N*HT),landCol=new Uint8Array(N),at=(x,y,z)=>x+z*W+y*N,get=(x,y,z)=>y<0?24:y>=HT?0:(x<0||z<0||x>=W||z>=D)?24:cells[x+z*W+y*N];
// ---------- Islands ----------
let spawn,decor,seedSpots,portals,arena,starOre;
function hexDist(x1,z1,x2,z2){const q1=x1-((z1-(z1&1))>>1),q2=x2-((z2-(z2&1))>>1),dq=q1-q2,dr=z1-z2;return(Math.abs(dq)+Math.abs(dr)+Math.abs(dq+dr))/2}
function disc(x,z,r,f){for(let b=z-r;b<=z+r;b++)for(let a=x-r-1;a<=x+r+1;a++){const d=hexDist(x,z,a,b);if(d<=r&&a>0&&b>0&&a<W-1&&b<D-1)f(a,b,d)}}
function generate(s,wd=0){
  portals=[];arena=null;if(wd)return generateFar(s,wd);
  seed=s;cells.fill(0);decor=[];seedSpots=[];
  const rnd=(()=>{let i=0;return()=>hash(i++,99,5)})();
  const isl=[{x:80,z:80,r:44,m:1}];
  for(let i=0;i<7;i++){const a=i/7*6.283+rnd()*.5,d=56+rnd()*8;isl.push({x:80+Math.cos(a)*d,z:80+Math.sin(a)*d,r:12+rnd()*9,m:rnd()*.8})}
  const hs=new Int16Array(N);
  for(let z=0;z<D;z++)for(let x=0;x<W;x++){
    const wx=x+(fbm(x/22,z/22,11)-.5)*22,wz=z+(fbm(x/22,z/22,31)-.5)*22;
    let e=-1,m=0;
    for(const o of isl){const f=1-Math.hypot(wx-o.x,wz-o.z)/o.r;if(f>e)e=f;if(f>0)m+=f*o.m}
    const n=fbm(x/17,z/17,51);
    let h=e>0?SEA+Math.min(3,e*9)+n*4*clamp(e*5):SEA+Math.max(-7,e*14);
    if(e>0){const rg=1-Math.abs(n2(x/21,z/21,71)*2-1);h+=Math.pow(clamp(rg*1.25-.35),1.6)*26*clamp(m*1.7)*clamp(e*3-.35)}
    const edge=Math.min(x,z,W-1-x,D-1-z);if(edge<8)h=Math.min(h,3+edge*.6);
    hs[x+z*W]=clamp(Math.round(h),2,HT-12);
  }
  for(let z=0;z<D;z++)for(let x=0;x<W;x++){
    const h=hs[x+z*W];let slope=0;
    for(let i=0;i<6;i++){const o=nb(z,i),a=x+o[0],b=z+o[1];if(a>=0&&b>=0&&a<W&&b<D)slope=Math.max(slope,h-hs[a+b*W])}
    const depth=2+(hash(x,z,8)*2|0);
    for(let y=0;y<h;y++){
      let c=3;
      if(y===0)c=24;
      else if(h<=SEA+1)c=y>=h-3?4:3;
      else if(h>SEA+19&&y>=h-2)c=16;
      else if(h>SEA+13||slope>2)c=3;
      else if(y===h-1)c=1;else if(y>=h-depth)c=2;
      if(c===3&&y>1){
        const o=n3(x/2.6,y/2.2,z/2.6,200),g=n3(x/2.4,y/2,z/2.4,900);
        if(o>.83)c=17;else if(g>(y<SEA?.84:.875))c=18;
        if(y>SEA+1&&y<h-1||slope>2&&y>SEA+1){const p=Math.abs(n3(x/9,y/6,z/9,400)-.5),q=Math.abs(n3(x/9,y/6,z/9,700)-.5);if(p<.075&&q<.09)c=0}
      }
      cells[at(x,y,z)]=c;
    }
  }
  const surf=(x,z)=>{for(let y=HT-1;y>=0;y--)if(cells[at(x,y,z)])return y;return 0};
  // spawn: a flat grassy place near the coast of the big island
  let best=1e9,sx=80,sz=80;
  for(let z=30;z<130;z++)for(let x=30;x<130;x++){const h=hs[x+z*W];if(h<SEA+3||h>SEA+7||cells[at(x,h-1,z)]!==1)continue;let v=0;disc(x,z,5,(a,b)=>v+=Math.abs(hs[a+b*W]-h));v+=Math.abs(hexDist(x,z,80,80)-24)*1.2;if(v<best){best=v;sx=x;sz=z}}
  const sh=hs[sx+sz*W];spawn=[cx(sx,sz),sh*H,cz(sz)];
  // old shelter with a lantern
  let kx=sx,kz=sz,kb=1e9;disc(sx,sz,11,(a,b,d)=>{if(d<8||cells[at(a,hs[a+b*W]-1,b)]!==1)return;let v=0;disc(a,b,3,(p,q)=>v+=Math.abs(hs[p+q*W]-hs[a+b*W])+(hs[p+q*W]<=SEA?9:0));if(v<kb){kb=v;kx=a;kz=b}});
  const kh=hs[kx+kz*W];
  disc(kx,kz,3,(a,b,d)=>{for(let y=kh;y<kh+8;y++)cells[at(a,y,b)]=0;for(let y=kh-3;y<kh;y++)cells[at(a,y,b)]=y===kh-1?(d===3?3:13):3});
  let k=0;disc(kx,kz,2,(a,b,d)=>{if(d===2){if(k%2===0)for(let y=0;y<4;y++)cells[at(a,kh+y,b)]=13;k++}cells[at(a,kh+4,b)]=14;if(d<2)cells[at(a,kh+5,b)]=14});
  cells[at(kx,kh+3,kz)]=12;cells[at(kx,kh+6,kz)]=8;
  // trees, bushes, flowers
  for(let z=5;z<D-5;z++)for(let x=5;x<W-5;x++){
    const y=surf(x,z);if(cells[at(x,y,z)]!==1)continue;
    const ds=hexDist(x,z,sx,sz),dk=hexDist(x,z,kx,kz),r=hash(x,z,21),grove=n2(x/13,z/13,61);
    if(ds>3&&dk>5&&r<(grove>.5?.05:.008)){
      const kind=7+((n2(x/30,z/30,81)*3.6-.3+hash(x,z,4)*.6)|0)%3,t=3+(hash(x,z,22)*3|0),big=hash(x,z,23)>.45?1:0;
      let clear=true;disc(x,z,2,(a,b,d)=>{if(d&&(cells[at(a,y+2,b)]||cells[at(a,y+t,b)]))clear=false});if(!clear)continue;
      for(let i=1;i<=t+1;i++)cells[at(x,y+i,z)]=5;
      const L=big?[2,3,2,1]:[1,2,2,1];
      L.forEach((q,i)=>disc(x,z,q,(a,b,d)=>{const c=at(a,y+t+i,b);if(!cells[c]&&!(d===q&&q>1&&hash(a,b,i+30)<.18))cells[c]=kind}));
    }else if(ds>1&&dk>4&&r>.988&&!cells[at(x,y+1,z)])cells[at(x,y+1,z)]=19;
    else if(r>.6&&!cells[at(x,y+1,z)])decor.push([x,y+1,z,r>.93?1:0]);
  }
  // sky islets
  const sky=[[62,60],[104,92],[70,108]];
  sky.forEach(([x,z],i)=>{const y=33+i*2;disc(x,z,5,(a,b,d)=>{const e=d+hash(a,b,77)*1.4;for(let q=0;q<5-e;q++)cells[at(a,y-q,b)]=q===0?1:q<2?2:3});for(let q=1;q<5;q++)cells[at(x+2,y+q,z)]=5;disc(x+2,z,2,(a,b,d)=>{cells[at(a,y+5,b)]=7+i;if(d<2)cells[at(a,y+6,b)]=7+i});seedSpots.push([cx(x-1,z),(y+1)*H+.8,cz(z)])});
  // light seeds, one on each outer island, plus the main peak
  for(const o of isl.slice(1)){let bx=0,bz=0,bh=0;disc(o.x|0,o.z|0,8,(a,b)=>{const h=hs[a+b*W];if(h>bh&&!cells[at(a,h+1,b)]){bh=h;bx=a;bz=b}});if(bh>SEA)seedSpots.push([cx(bx,bz),(surf(bx,bz)+1)*H+.8,cz(bz)])}
  let ph=0,px=0,pz=0;for(let i=0;i<N;i++)if(hs[i]>ph){ph=hs[i];px=i%W;pz=i/W|0}
  seedSpots.push([cx(px,pz),(surf(px,pz)+1)*H+.8,cz(pz)]);
  // three gates around the start
  const used=[];
  for(let k=1;k<4;k++){let b=1e9,gx=sx,gz=sz;disc(sx,sz,30,(a,c,d)=>{const h=hs[a+c*W];if(d<11||h<=SEA+1||h>SEA+12||hexDist(a,c,kx,kz)<8||used.some(u=>hexDist(a,c,u[0],u[1])<11))return;let v=d*.5;for(let i=0;i<6;i++){const o=nb(c,i);v+=Math.abs(hs[a+o[0]+(c+o[1])*W]-h)*2;v+=Math.abs(hs[a+o[0]*2+(c+o[1]*2)*W]-h)}if(v<b){b=v;gx=a;gz=c}});used.push([gx,gz])}
}
function gate(x,z,h,to,A,F){
  disc(x,z,3,(a,b,d)=>{for(let y=h;y<h+7;y++)cells[at(a,y,b)]=0;for(let y=Math.max(1,h-4);y<h;y++)if(y===h-1||!cells[at(a,y,b)])cells[at(a,y,b)]=y===h-1?F:3});
  for(const s of[-2,2]){for(let y=0;y<4;y++)cells[at(x+s,h+y,z)]=A}for(let i=-2;i<3;i++)cells[at(x+i,h+4,z)]=A;cells[at(x,h+5,z)]=A;
  decor=decor.filter(d=>hexDist(d[0],d[2],x,z)>3);portals.push({x:cx(x,z),y:h*H,z:cz(z),to});
}
// ---------- The far worlds, one for each boss ----------
// top layers, rock, plaza tiles, pillars and their caps; worlds 1-3 have their own rules below
const PAL={4:{t:[4,15,4],s:10,r:3,f:[15,13],p:13,c:12,g:[13,15]},5:{t:[25,10,4],s:10,r:29,f:[14,10],p:10,c:26,g:[10,26]},6:{t:[4,14,4],s:13,r:3,f:[14,13],p:14,c:12,g:[14,13]},7:{t:[2,3,4],s:2,r:3,f:[10,2],p:3,c:18,g:[3,2]},8:{t:[1,1,4],s:2,r:3,f:[6,5],p:5,c:12,g:[5,6]},10:{t:[29,29,4],s:29,r:3,f:[29,18],p:29,c:18,g:[18,29]}};
function generateFar(s,wd){
  seed=s+wd*7919;cells.fill(0);decor=[];seedSpots=[];const PL=PAL[wd],X=80,Z=72,AR=wd>2?17:15,ah=wd===3?28:SEA+4,sz=134;
  const put=(x,y,z,c)=>{if(y>0&&y<HT&&x>1&&z>1&&x<W-2&&z<D-2)cells[at(x,y,z)]=c};
  if(wd!==3){
    for(let z=0;z<D;z++)for(let x=0;x<W;x++){
      const d=hexDist(x,z,X,Z),e=1-Math.hypot(x-80,(z-84)*.95)/72+(fbm(x/20,z/20,3)-.5)*.35,n=fbm(x/14,z/14,9);let h=e>0?SEA+Math.min(3,e*12)+(n-.42)*(wd===1?20:15)*clamp(e*4):SEA+Math.max(-7,e*20);
      if(wd===2)h+=Math.pow(clamp(n2(x/16,z/16,40)*1.5-.75),1.5)*18*clamp(e*3);
      const lane=Math.abs(x-80)+(z<Z?99:0);if(lane<9&&z<sz+4)h=mix(Math.max(h,SEA+2),h,clamp((lane-4)/5)); // a safe way to the arena
      if(d<AR+4)h=mix(ah,h,clamp((d-AR)/4));if(hexDist(x,z,X,sz)<8)h=mix(SEA+3,h,clamp((hexDist(x,z,X,sz)-4)/4));
      const edge=Math.min(x,z,W-1-x,D-1-z);if(edge<6)h=Math.min(h,4);
      h=clamp(Math.round(h),2,34);
      for(let y=0;y<h;y++){let c=y===0?24:PL?(y>=h-1?(h<=SEA+1?4:n>.62?PL.t[1]:PL.t[0]):y>=h-4?PL.s:PL.r):wd===1?(y>=h-2?25:29):(y>=h-2?16:y>=h-5?27:3);const o=n3(x/2.6,y/2.2,z/2.6,200);if(y>1&&y<h-1&&o>.8)c=wd===1?17:18;else if(wd===1&&y&&y>=h-1&&n2(x/3,z/3,66)>.8&&d>AR)c=26;if(d<=AR&&y===h-1)c=PL?((d%5)===4||d===0?PL.f[0]:PL.f[1]):wd===1?((d%4)===3?26:29):((d%4)===3?16:27);cells[at(x,y,z)]=c}
      const r=hash(x,z,21);
      if(d>AR+3&&h>SEA+1&&lane>4&&hexDist(x,z,X,sz)>7){
        if(wd===1&&r>.988){const t=4+(hash(x,z,5)*8|0);disc(x,z,1,(a,b,q)=>{for(let y=h-2;y<h+t-(q?2+hash(a,b,6)*4:0);y++)put(a,y,b,y>h+t-3&&!q?26:29)})}
        if(wd===2&&r>.99){const t=4+(hash(x,z,5)*7|0);disc(x,z,1,(a,b,q)=>{for(let y=h-2;y<h+t-(q?3+hash(a,b,6)*4:0);y++)put(a,y,b,27)})}
        if(wd===8&&r>.955&&h>SEA+2){const t=4+(hash(x,z,5)*4|0),k=7+(hash(x,z,6)*3|0);let ok=true;disc(x,z,2,(a,b,q)=>{if(q&&cells[at(a,h+2,b)])ok=false});if(ok){for(let y=h;y<h+t;y++)put(x,y,z,5);[2,3,2,1].forEach((R0,i)=>disc(x,z,R0,(a,b)=>{if(!cells[at(a,Math.min(HT-1,h+t-1+i),b)])put(a,h+t-1+i,b,k)}))}}
        if(wd===7&&r>.985){const t=2+(hash(x,z,5)*4|0);disc(x,z,1,(a,b,q)=>{for(let y=h-2;y<h+t-(q?1+hash(a,b,6)*3:0);y++)put(a,y,b,hash(a,y,b)>.93?18:10)})}
        if(wd===10&&r>.987){const t=5+(hash(x,z,5)*9|0);disc(x,z,1,(a,b,q)=>{for(let y=h-2;y<h+t-(q?hash(a,b,6)*3:0);y++)put(a,y,b,hash(a,y,b)>.86?18:29)})}
        if(PL&&wd<7&&r>.991){const t=3+(hash(x,z,5)*5|0);for(let y=h;y<h+t;y++)put(x,y,z,y===h+t-1&&r>.996?PL.c:PL.p)}
        if(wd===2&&r<.008){for(let y=h;y<h+5;y++)put(x,y,z,5);[2,3,2,1].forEach((R0,i)=>disc(x,z,R0,(a,b)=>{if(!cells[at(a,h+3+i,b)])put(a,h+3+i,b,i%2?9:16)}))}
      }
    }
  }else{
    const isle=(x,z,r,y)=>disc(x,z,r,(a,b,d)=>{const t=Math.max(1,(r-d)*.7+hash(a,b,7)*2.2);for(let q=0;q<t;q++)put(a,y-1-q,b,q===0?((d%5)===4||d===r?28:1):q<2?2:29)});
    isle(X,Z,AR+3,ah);disc(X,Z,AR,(a,b,d)=>put(a,ah-1,b,(d%4)===3?28:29));isle(X,sz,8,ah);
    for(let z=Z+AR+2;z<sz-7;z++){const y=ah+Math.round(Math.sin((z-Z-AR)/9)*1.4),x=X+Math.round(Math.sin(z/6)*3);for(let i=-1;i<2;i++)put(x+i,y-1,z,28);if(z%7===0)put(x+1,y,z,28),put(x+1,y+1,z,12)}
    for(let i=0;i<13;i++){const a=i*.4833+.2,r=34+hash(i,1,1)*26,x=Math.round(X+Math.cos(a)*r),z=Math.round(Z+Math.sin(a)*r*.95);if(Math.abs(x-X)<12&&z>Z)continue;const y=22+(hash(i,2,2)*14|0),q=3+(hash(i,3,3)*4|0);isle(x,z,q,y);for(let t=0;t<4;t++)put(x,y+t,z,5);[2,2,1].forEach((R0,j)=>disc(x,z,R0,(a,b)=>{if(!cells[at(a,Math.min(HT-1,y+3+j),b)])put(a,y+3+j,b,8+(i&1))}))}
  }
  // ring of pillars around the arena, open toward the start
  disc(X,Z,AR+1,(a,b,d)=>{if(d===AR+1&&!(b>Z&&Math.abs(a-X)<7)&&(a*3+b)%5===0)for(let y=ah-2;y<ah+6;y++)put(a,y,b,y===ah+5?(PL?PL.c:26):PL?PL.p:[0,29,27,28][wd])});
  arena={x:cx(X,Z),y:ah*H,z:cz(Z),r:AR*.98,kind:['','black','yeti','dragon','pieces','smith','boxer','titan','spool','','hacker'][wd]};
  const gh=wd===3?ah:SEA+3;gate(X,sz+3,gh,0,PL?PL.g[0]:[0,26,27,28][wd],PL?PL.g[1]:[0,29,16,28][wd]);spawn=[cx(X,sz-2),gh*H,cz(sz-2)];
}
// veins of precious ore, laid into plain rock so older worlds gain them too
function veins(wd){
  starOre=[];let n=0;const rock=c=>c===3||c===29||(wd===2&&c===27),rn=()=>hash(n++,wd,4040);
  for(let i=0;i<N;i++){let y=HT-1;while(y>0&&!cells[i+y*N])y--;while(y>0&&[5,7,8,9,12,13,14,19].includes(cells[i+y*N]))y--;landCol[i]=y>=SEA?1:0;hidden[i]=y}
  const lay=(id,count,len,ok)=>{for(let k=0,tries=0;k<count&&tries<count*60;tries++){let x=6+(rn()*(W-12)|0),z=6+(rn()*(D-12)|0);const h=hidden[x+z*W];if(!landCol[x+z*W]||h<3)continue;let y=1+(rn()*h|0);if(!rock(cells[at(x,y,z)])||!ok(y,h))continue;if(arena&&Math.hypot(cx(x,z)-arena.x,cz(z)-arena.z)<arena.r+1)continue;
    for(let j=0;j<len;j++){if(x>1&&z>1&&x<W-2&&z<D-2&&y>0&&rock(cells[at(x,y,z)])){cells[at(x,y,z)]=id;if(id===32)starOre.push(at(x,y,z))}const d=rn()*8|0;if(d<6){const o=nb(z,d);x+=o[0];z+=o[1]}else y+=d===6?1:-1}k++}};
  lay(30,wd?150:260,5,()=>true);lay(31,wd?70:85,4,(y,h)=>y<=5||h-y>=6);lay(32,wd?6:4,1,(y,h)=>y<=3||h-y>=9);
}
const hidden=new Uint8Array(N);
return(s,wd)=>{generate(s,wd);veins(wd);return{cells,spawn,decor,seedSpots,portals,arena,starOre,W,N}}})();
// The first big map (288 cells wide) lies in the middle, made exactly as before so older worlds stay the same.
const MID=(()=>{const W=288,D=288,OFF=64,N=W*D,cells=new Uint8Array(N*HT),landCol=new Uint8Array(N),at=(x,y,z)=>x+z*W+y*N;
let spawn,decor,seedSpots,portals,arena,starOre;
function disc(x,z,r,f){for(let b=z-r;b<=z+r;b++)for(let a=x-r-1;a<=x+r+1;a++){const d=hexDist(x,z,a,b);if(d<=r&&a>0&&b>0&&a<W-1&&b<D-1)f(a,b,d)}}
function generate(s,wd=0){
  const g=HEART(s,wd),mx=OFF*SX,mz=OFF*SZ,mv=p=>[p[0]+mx,p[1],p[2]+mz];cells.fill(0);
  if(wd!==3)for(let z=0;z<D;z++)for(let x=0;x<W;x++){cells[at(x,0,z)]=24;cells[at(x,1,z)]=cells[at(x,2,z)]=4}
  for(let y=0;y<HT;y++)for(let z=0;z<g.W;z++){const a=z*g.W+y*g.N;cells.set(g.cells.subarray(a,a+g.W),at(OFF,y,z+OFF))}
  spawn=mv(g.spawn);seedSpots=g.seedSpots.map(mv);decor=g.decor.map(d=>[d[0]+OFF,d[1],d[2]+OFF,d[3]]);portals=g.portals.map(q=>({...q,x:q.x+mx,z:q.z+mz}));arena=g.arena&&{...g.arena,x:g.arena.x+mx,z:g.arena.z+mz};
  starOre=g.starOre.map(i=>{const r=i%g.N;return at(r%g.W+OFF,i/g.N|0,(r/g.W|0)+OFF)});
  if(!wd){seed=s^0x2f6b1d;outerIsles();}
  for(let i=0;i<N;i++){let y=HT-1;while(y>0&&!cells[i+y*N])y--;while(y>0&&[5,7,8,9,12,13,14,19].includes(cells[i+y*N]))y--;landCol[i]=y>=SEA?1:0}
  if(!wd){bridges();seed=s}
}
function gate(x,z,h,to,A,F){
  disc(x,z,3,(a,b,d)=>{for(let y=h;y<h+7;y++)cells[at(a,y,b)]=0;for(let y=Math.max(1,h-4);y<h;y++)if(y===h-1||!cells[at(a,y,b)])cells[at(a,y,b)]=y===h-1?F:3});
  for(const s of[-2,2]){for(let y=0;y<4;y++)cells[at(x+s,h+y,z)]=A}for(let i=-2;i<3;i++)cells[at(x+i,h+4,z)]=A;cells[at(x,h+5,z)]=A;
  decor=decor.filter(d=>hexDist(d[0],d[2],x,z)>3);portals.push({x:cx(x,z),y:h*H,z:cz(z),to});
}
// ---------- The outer ring: eight islands with one boss gate each, and eight green ones between them ----------
const GATES=[[144,31,1],[258,144,2],[144,257,3],[31,144,4],[256,32,5],[32,256,6],[32,32,7],[256,256,8]],SKIN={0:[1,2,3],1:[25,25,29],2:[16,16,27],3:[1,2,29],4:[13,10,3],5:[10,10,29],6:[4,4,3],7:[2,2,3],8:[1,2,3]},ARCH=[0,[26,29],[27,16],[28,29],[13,15],[10,26],[14,13],[3,2],[5,6]];
let isleAt=[];
function outerIsles(){
  isleAt=GATES.map(([x,z,to],i)=>({x,z,to,k:to,r:21+hash(i,1,3)*3}));for(const[i,[x,z]]of[[199,26],[90,27],[262,88],[260,200],[200,262],[88,260],[27,200],[26,88]].entries())isleAt.push({x:x+Math.round(hash(i,2,4)*4-2),z:z+Math.round(hash(i,3,4)*4-2),k:i%3===2?6:0,r:13+hash(i,4,4)*5});
  for(const o of isleAt){const S0=SKIN[o.k],hs=new Map(),q=Math.ceil(o.r+7);
    for(let z=Math.max(3,o.z-q);z<=Math.min(D-4,o.z+q);z++)for(let x=Math.max(3,o.x-q);x<=Math.min(W-4,o.x+q);x++){if(x>=OFF&&x<OFF+160&&z>=OFF&&z<OFF+160)continue;
      const wx=x+(fbm(x/16,z/16,11)-.5)*11,wz=z+(fbm(x/16,z/16,31)-.5)*11,e=1-Math.hypot(wx-o.x,wz-o.z)/o.r,d=hexDist(x,z,o.x,o.z),n=fbm(x/13,z/13,51);let h=e>0?SEA+Math.min(3,e*11)+n*4*clamp(e*5):SEA+Math.max(-7,e*16);
      if(e>0)h+=Math.pow(clamp(n2(x/9,z/9,71)*1.7-.6),1.4)*(o.k===7?17:o.k===2||o.k===3?14:9)*clamp(e*4-.3);if(o.to&&d<9)h=mix(SEA+4,h,clamp((d-4)/5));if(o.to){const l=Math.hypot(144-o.x,144-o.z),ux=(144-o.x)/l,uz=(144-o.z)/l,a=(x-o.x)*ux+(z-o.z)*uz,b=Math.abs((x-o.x)*uz-(z-o.z)*ux);if(a>0&&b<4&&e>.05)h=mix(Math.min(h,SEA+4),h,clamp((b-2)/2))}
      h=clamp(Math.round(h),2,34);if(h<=3)continue;hs.set(x+z*W,h);
      for(let y=1;y<HT;y++){let c=0;if(y<h){c=S0[2];if(h<=SEA+1)c=y>=h-3?4:c;else if(y===h-1)c=o.k===4&&(x+z)%5===0?15:o.k===3&&hash(x,z,8)>.8?28:S0[0];else if(y>=h-3)c=S0[1];
        if((c===3||c===29)&&y>1){const u=hash(x*3+y,z*5-y,200);if(n3(x/2.6,y/2.2,z/2.6,200)>.83)c=17;else if(n3(x/2.4,y/2,z/2.4,900)>.865)c=18;else if(u<.006)c=30;else if(u>.9965&&y<SEA)c=31}}
        cells[at(x,y,z)]=c}}
    const top=(x,z)=>hs.get(x+z*W)||0;
    if(o.to)gate(o.x,o.z,SEA+4,o.to,...ARCH[o.to]);
    for(const[i,h]of hs){const x=i%W,z=i/W|0,d=hexDist(x,z,o.x,o.z),r=hash(x,z,21);if(h<SEA+2||o.to&&d<7||cells[at(x,h,z)])continue;const g=cells[at(x,h-1,z)],put=(a,y,b,c)=>{if(y<HT&&a>1&&b>1&&a<W-2&&b<D-2&&!cells[at(a,y,b)])cells[at(a,y,b)]=c};
      if(g===1&&r<(o.k===8?.07:.035)){const kind=7+(hash(o.x,o.z,4)*3|0),t=3+(hash(x,z,22)*3|0)+(o.k===8?2:0);let ok=true;disc(x,z,2,(a,b,q)=>{if(q&&(cells[at(a,h+1,b)]||cells[at(a,h+t-1,b)]))ok=false});if(!ok)continue;for(let y=0;y<=t;y++)put(x,h+y,z,5);[2,3,2,1].forEach((R0,j)=>disc(x,z,R0,(a,b,q)=>{if(!(q===R0&&q>1&&hash(a,b,j+30)<.18))put(a,h+t-1+j,b,kind)}))}
      else if(o.k===1&&r>.985)disc(x,z,1,(a,b,q)=>{for(let y=top(a,b)||h;y<h+4+hash(x,z,5)*5-(q?2+hash(a,b,6)*3:0);y++)put(a,y,b,!q&&y>h+5?26:29)});
      else if(o.k===2&&r>.985)disc(x,z,1,(a,b,q)=>{for(let y=top(a,b)||h;y<h+4+hash(x,z,5)*5-(q?2+hash(a,b,6)*3:0);y++)put(a,y,b,27)});
      else if((o.k===4||o.k===5||o.k===6)&&r>.99){const t=3+(hash(x,z,5)*4|0);for(let y=0;y<t;y++)put(x,h+y,z,y===t-1?(o.k===5?26:12):ARCH[o.k][0])}
      else if(o.k===7&&r>.975)disc(x,z,1,(a,b,q)=>{for(let y=top(a,b)||h;y<h+3-q;y++)put(a,y,b,hash(a,y,b)>.9?18:3)});
      else if(g===1&&r>.975)cells[at(x,h,z)]=19;else if(g===1&&r>.55)decor.push([x,h,z,r>.93?1:0]);
    }
  }
}
// plank bridges from the home shores to every gate island, with a lantern now and then
function bridges(){
  const top=(x,z)=>{let y=HT-1;while(y>0&&!cells[at(x,y,z)])y--;return y};
  for(const o of isleAt)if(o.to){const l=Math.hypot(144-o.x,144-o.z),ux=(144-o.x)/l,uz=(144-o.z)/l;let sea=0,done=false;for(let t=8;t<l-20&&!done;t+=.5){const wob=Math.sin(t/9)*2.2*clamp((t-14)/10),x=Math.round(o.x+ux*t-uz*wob),z=Math.round(o.z+uz*t+ux*wob),h=landCol[x+z*W]?SEA:0;
      if(!h){sea++;disc(x,z,1,(a,b,d)=>{if(!landCol[a+b*W]&&!cells[at(a,SEA,b)]){cells[at(a,SEA,b)]=6}});if(sea%16===1)for(let y=1;y<SEA;y++)if(!cells[at(x,y,z)])cells[at(x,y,z)]=5;if(sea%36===18){const[a,b]=[x+Math.round(-uz*1.4),z+Math.round(ux*1.4)];for(let y=SEA;y<SEA+3;y++)cells[at(a,y,b)]=5;cells[at(a,SEA+3,b)]=12}}
      else if(l-t<36)done=true}}
}
return(s,wd)=>{generate(s,wd);return{cells,spawn,decor,seedSpots,portals,arena,starOre,isleAt,W,N}}})();
// ---------- The wide world: green plains, forests, deserts, snow, dark lava land and high mountains all round the old map ----------
const biomeOf=new Uint8Array(N),BIO=['المروج','الغابة الكبيرة','الصحراء','أرض الثلج','أرض الحمم','الجبال العالية'];
// kp: squares of 16 cells that hold something a player made before the roads came. No road and no gate touches them.
// mp: 2 = the one open land (worlds made since v29). Worlds without it keep the older map, cell for cell.
let openLand=0;
function generate(s,wd=0,kp=[],mp=0){
  cells.fill(0);biomeOf.fill(0);roadLog=null;openLand=!wd&&mp===2?2:0;if(openLand)return landAll(s);
  if(wd===SPACE)return moon(s);if(wd>=SEAS&&wd<=TRACK)return modeWorld(s,wd);
  if(wd!==3){cells.fill(24,0,N);cells.fill(4,N,N*3)}
  const g=wd?MID(s,wd):OLD(s),o0=(W-g.W)/2,mx=o0*SX,mz=o0*SZ,mv=p=>[p[0]+mx,p[1],p[2]+mz];
  for(let y=0;y<HT;y++)for(let z=0;z<g.W;z++){const a=z*g.W+y*g.N;cells.set(g.cells.subarray(a,a+g.W),at(o0,y,z+o0))}
  spawn=mv(g.spawn);seedSpots=g.seedSpots.map(mv);decor=g.decor.map(d=>[d[0]+o0,d[1],d[2]+o0,d[3]]);portals=g.portals.map(q=>({...q,x:q.x+mx,z:q.z+mz}));arena=g.arena&&{...g.arena,x:g.arena.x+mx,z:g.arena.z+mz};
  starOre=g.starOre.map(i=>{const r=i%g.N;return at(r%g.W+o0,i/g.N|0,(r/g.W|0)+o0)});
  if(!wd){
    for(let z=0;z<g.W;z++)biomeOf.set(g.biomeOf.subarray(z*g.W,z*g.W+g.W),o0+(z+o0)*W);
    places=g.places.map(p=>[p[0]+o0,p[1]+o0,p[2]]);seed=s^0x1d8e47;places.push(...wildLand({W,OFF:OO+RIM,IN:1024-RIM*2,cells,biomeOf,starOre,ring:shore(kp)}).places);
    seed=s^0x36b9f1;highways(kp);
  }
  seed=s;lands();
}
// How far (0 to 20 cells) every column of the older land's outer strip is from dry land or from something a player made there: new land may fill only the open water.
const RIM=46;
function shore(kp){
  const f=new Uint8Array(N).fill(20),a0=OO,a1=OO+1024,b0=OO+RIM,b1=a1-RIM;
  for(let z=a0;z<a1;z++)for(let x=a0;x<a1;x++){const i=x+z*W;if(x>=b0&&x<b1&&z>=b0&&z<b1){f[i]=0;continue}for(let y=SEA;y<HT;y++)if(cells[i+y*N]){f[i]=0;break}}
  for(const k of kp){const x0=k%(W/16)*16,z0=(k/(W/16)|0)*16;for(let z=z0;z<z0+16;z++)for(let x=x0;x<x0+16;x++)f[x+z*W]=0}
  for(let z=a0-20;z<a1+20;z++)for(let x=a0-20;x<a1+20;x++){const i=x+z*W;f[i]=Math.min(f[i],f[i-1]+1,f[i-W]+1)}
  for(let z=a1+20;z>=a0-20;z--)for(let x=a1+20;x>=a0-20;x--){const i=x+z*W;f[i]=Math.min(f[i],f[i+1]+1,f[i+W]+1)}
  return f}
// the land of the older versions, 1024 cells wide: the same for a seed as it always was
function OLD(s){
  const W=1024,D=W,N=W*D,OFF=368,cells=new Uint8Array(N*HT),biomeOf=new Uint8Array(N),at=(x,y,z)=>x+z*W+y*N;
  const g=MID(s,0),mx=OFF*SX,mz=OFF*SZ,mv=p=>[p[0]+mx,p[1],p[2]+mz];cells.fill(24,0,N);cells.fill(4,N,N*3);
  for(let y=0;y<HT;y++)for(let z=0;z<g.W;z++){const a=z*g.W+y*g.N;cells.set(g.cells.subarray(a,a+g.W),at(OFF,y,z+OFF))}
  const starOre=g.starOre.map(i=>{const r=i%g.N;return at(r%g.W+OFF,i/g.N|0,(r/g.W|0)+OFF)}),portals=g.portals.map(q=>({...q,x:q.x+mx,z:q.z+mz}));
  seed=s^0x51ac3b;const places=wildLand({W,OFF,IN:288,cells,biomeOf,starOre,gates:g.isleAt,portals}).places;
  return{cells,biomeOf,spawn:mv(g.spawn),seedSpots:g.seedSpots.map(mv),decor:g.decor.map(d=>[d[0]+OFF,d[1],d[2]+OFF,d[3]]),portals,arena:null,starOre,places,W,N}
}
// highest solid block of every column that is not a plant or a building piece: is it above the sea?
function lands(){landCol.fill(0);for(let y=SEA,i=0;y<HT;y++){const e=(y+1)*N;for(i=y*N;i<e;i++){const c=cells[i];if(c&&!(c===5||c>=7&&c<=9||c>=12&&c<=14||c===19))landCol[i-y*N]=1}}}
// wild land all round an inner square that is already there. ring: the newest land, with its shore closer to the older one
function wildLand({W,OFF,IN,cells,biomeOf,starOre,gates,portals,ring,solo}){
  const D=W,N=W*D,at=(x,y,z)=>x+z*W+y*N,disc=(x,z,r,f)=>{for(let b=z-r;b<=z+r;b++)for(let a=x-r-1;a<=x+r+1;a++){const d=hexDist(x,z,a,b);if(d<=r&&a>0&&b>0&&a<W-1&&b<D-1)f(a,b,d)}},more=ring||solo?W*W/1048576:1;
  const G=4,GW=W/G+2,grid=(f)=>{const o=new Float32Array(GW*GW);for(let z=0;z<GW;z++)for(let x=0;x<GW;x++)o[x+z*GW]=f(x*G,z*G);return o},
    gc=grid((x,z)=>fbm(x/92,z/92,300)),gt=grid((x,z)=>n2(x/150,z/150,320)*.75+n2(x/47,z/47,321)*.25),gm=grid((x,z)=>n2(x/140,z/140,330)*.75+n2(x/43,z/43,331)*.25),gr=grid((x,z)=>1-Math.abs(fbm(x/58,z/58,340)*2-1)),
    lerp=(o,x,z)=>{const a=x>>2,b=z>>2,u=(x&3)/4,v=(z&3)/4,i=a+b*GW;return(o[i]*(1-u)+o[i+1]*u)*(1-v)+(o[i+GW]*(1-u)+o[i+GW+1]*u)*v};
  const hs=new Uint8Array(N),t1=new Uint8Array(N),t2=new Uint8Array(N),t3=new Uint8Array(N),E=OFF+IN;let places=[];
  for(let z=0;z<D;z++)for(let x=0;x<W;x++){
    const i=x+z*W;if(x>=OFF&&x<E&&z>=OFF&&z<E||ring&&!ring[i])continue;const dx=Math.max(OFF-x,x-E+1,0),dz=Math.max(OFF-z,z-E+1,0),d0=Math.hypot(dx,dz),d=d0<70?d0-n2(x/(ring?44:25),z/(ring?44:25),360)*(ring?62:34):d0,e=Math.min(x,z,W-1-x,D-1-z)-n2(x/21,z/21,361)*12;
    const sh=ring?clamp((d-2)/8):clamp((d-7)/16),l=solo?solo.l(x,z):(lerp(gc,x,z)-(ring?.38:.43))*7*sh*clamp((e-5)/14)-(1-sh)*1.5-(1-clamp((e-5)/14))*1.5;
    if(l<(ring&&x>=OFF-RIM&&x<E+RIM&&z>=OFF-RIM&&z<E+RIM?.02:-.9))continue;const te=lerp(gt,x,z),mo=lerp(gm,x,z),rg=lerp(gr,x,z),n=n2(x/11,z/11,350);
    let k=te>.6?mo>.52?4:2:te<.4?3:mo>.55?1:mo<.36?5:0;if(solo)k=solo.k(x,z,k);if(l<=0){if(k===4||k===5)k=0}if(!ring||l>0||!biomeOf[i])biomeOf[i]=k;
    let h=l>0?SEA+Math.min(3,l*6)+n*(k===2?3:4)*clamp(l*3):SEA+Math.max(-7,l*8);
    if(l>.1){const up=clamp((l-.1)*2);h+=Math.pow(clamp(rg*1.7-.85),1.5)*(k===5?26:k===4?20:k===3?15:k===2?4:7)*up;if(k===2)h+=Math.abs(Math.sin(x*.16+n*4+z*.05))*2*up}
    if(ring)h=Math.min(h,SEA+ring[i]*.8);if(solo)h=solo.h(x,z,h,l);h=clamp(Math.round(h),2,40);hs[i]=h;if(h<=3)continue;
    if(h<=SEA+1){t1[i]=t2[i]=4;t3[i]=3}
    else if(k===2){t1[i]=t2[i]=4;t3[i]=h>20?13:3}
    else if(k===3){t1[i]=16;t2[i]=h>24?27:2;t3[i]=3}
    else if(k===4){t1[i]=hash(x,z,8)>.93?26:25;t2[i]=25;t3[i]=29}
    else if(h>30){t1[i]=16;t2[i]=t3[i]=3}else if(h>22||k===5&&h>19){t1[i]=t2[i]=t3[i]=3}
    else{t1[i]=1;t2[i]=2;t3[i]=3}
  }
  if(solo)solo.one(hs,t1,t2,t3);
  for(let y=1;y<41;y++){const o=y*N;for(let i=0;i<N;i++){const h=hs[i];if(y<h&&h>3)cells[o+i]=y===h-1?t1[i]:y>=h-3?t2[i]:t3[i]}}
  if(solo)solo.caves(hs);
  // ore veins
  let q=0;const rn=()=>hash(q++,7,5151),rock=c=>c===3||c===29||c===13;
  const lay=(id,count,len,ok)=>{for(let k=0;k<count*more;k++){let x=6+(rn()*(W-12)|0),z=6+(rn()*(D-12)|0);const h=hs[x+z*W];if(h<6)continue;let y=1+(rn()*(h-1)|0);if(!rock(cells[at(x,y,z)])||!ok(y,h))continue;for(let j=0;j<len;j++){if(x>1&&z>1&&x<W-2&&z<D-2&&y>0&&y<HT&&(!ring||ring[x+z*W])&&rock(cells[at(x,y,z)])){cells[at(x,y,z)]=id;if(id===32)starOre.push(at(x,y,z))}const d=rn()*8|0;if(d<6){const o=nb(z,d);x+=o[0];z+=o[1]}else y+=d===6?1:-1}}};
  lay(17,30000,7,()=>true);lay(18,16000,6,()=>true);lay(30,7000,5,()=>true);lay(31,3500,4,(y,h)=>y<=5||h-y>=6);lay(32,60,1,(y,h)=>y<=3||h-y>=9);
  // trees, bushes and rocks of each land
  const put=(x,y,z,c)=>{if(y>0&&y<HT&&x>1&&z>1&&x<W-2&&z<D-2){const i=at(x,y,z);if(!cells[i])cells[i]=c}};
  const tree=(x,z,h,t,k,big)=>{for(let i=0;i<6;i++){const o=nb(z,i),j=x+o[0]+(z+o[1])*W;if(hs[j]>h+1||cells[j+(h+1)*N])return}for(let y=0;y<=t;y++)put(x,h+y,z,5);(big?[2,3,3,2,1]:[2,3,2,1]).forEach((R0,j)=>disc(x,z,R0,(a,b,q)=>{if(!(q===R0&&q>1&&hash(a,b,j+30)<.18))put(a,h+t-1+j,b,k)}))};
  for(let z=5;z<D-5;z++)for(let x=5;x<W-5;x++){const i=x+z*W,h=hs[i];if(h<SEA+2)continue;const r=hash(x,z,21);if(r>.034&&r<.975||ring&&ring[i]<5||solo&&solo.no(x,z,6))continue;const k=biomeOf[i],g=t1[i];
    if(g===1){if(r<(k===1?.034:k===5?.008:solo&&n2(x/13,z/13,61)>.6?.03:.007))tree(x,z,h,(k===1?5:3)+(hash(x,z,22)*(k===1?4:3)|0),k===1?20:7+(hash(x>>5,z>>5,4)*3|0),k===1);else if(r>.985)cells[at(x,h,z)]=r>.994?19:20}
    else if(k===2&&r>.997){const t=2+(hash(x,z,5)*3|0);for(let y=0;y<t;y++)put(x,h+y,z,20);if(t>3){const o=nb(z,hash(x,z,6)*6|0);put(x+o[0],h+1,z+o[1],20);put(x+o[0],h+2,z+o[1],20)}}
    else if(k===3&&g===16){if(r<.006)tree(x,z,h,4+(hash(x,z,22)*3|0),16);else if(r>.998)disc(x,z,1,(a,b,q)=>{for(let y=Math.min(h,hs[a+b*W]);y<h+3+hash(x,z,5)*5-(q?2:0);y++)put(a,y,b,27)})}
    else if(k===4&&r>.9965)disc(x,z,1,(a,b,q)=>{for(let y=Math.min(h,hs[a+b*W]);y<h+3+hash(x,z,5)*6-(q?2+hash(a,b,6)*3:0);y++)put(a,y,b,!q&&y>h+4?26:29)})
    else if(g===3&&r>.995)disc(x,z,1,(a,b,q)=>{for(let y=Math.min(h,hs[a+b*W]);y<h+2-q;y++)put(a,y,b,3)});
  }
  // places worth finding: huts, look-out towers with ore, desert pyramids
  const flat=(x,z,R0)=>{let lo=99,hi=0;disc(x,z,R0,(a,b)=>{const h=hs[a+b*W];lo=Math.min(lo,h);hi=Math.max(hi,h)});return lo>SEA+1&&hi-lo<4?hi:0},
    set=(x,y,z,c)=>{if(y>0&&y<HT)cells[at(x,y,z)]=c},base=(x,z,R0,h,c)=>disc(x,z,R0,(a,b)=>{for(let y=Math.max(1,hs[a+b*W]-2);y<h;y++)set(a,y,b,c);for(let y=h;y<h+12;y++)set(a,y,b,0)});
  const PN=W/78|0;for(let bz=0;bz<PN;bz++)for(let bx=0;bx<PN;bx++){for(let t=0;t<9;t++){const x=20+bx*78+(hash(bx,bz,60+t)*56|0),z=20+bz*78+(hash(bx,bz,80+t)*56|0);if(x>W-20||z>D-20||x>OFF-14&&x<E+14&&z>OFF-14&&z<E+14||solo&&solo.no(x,z,30))continue;const k=biomeOf[x+z*W],R0=k===2?8:5,h=flat(x,z,R0);if(!h||h>32)continue;
    if(k===2){base(x,z,8,h,4);for(let l=0;l<8;l++)disc(x,z,8-l,(a,b,d)=>{if(l>3||d>2||d===8-l)set(a,h+l,b,d===8-l&&l%3===2?17:4)});disc(x,z,1,(a,b,d)=>{if(!d)set(a,h,b,31);else set(a,h,b,30)});for(let a=x+1;a<x+10;a++)for(let y=0;y<3;y++)if(a>x+2)set(a,h+y,z,0);set(x,h+3,z,12);places.push([x,z,2])}
    else if(k===4||k===5||hash(bx,bz,99)<.4){const w=k===4?29:k===3?27:10;base(x,z,3,h,w);for(let y=0;y<9;y++)disc(x,z,3,(a,b,d)=>{if(d===3&&!(b===z&&a>x&&y<3)&&!(y===5&&hash(a,b,7)<.5))set(a,h+y,b,w)});disc(x,z,3,(a,b,d)=>{set(a,h+8,b,d?w:12);if(d===3&&((a+b)&1))set(a,h+9,b,w)});set(x-1,h,z,30);set(x-1,h+1,z,18);set(x,h,z-1,17);set(x-1,h,z+1,k===5?31:30);set(x,h+3,z,12);places.push([x,z,1])}
    else{for(let v=0;v<3;v++){const a=x+Math.round(Math.cos(v*2.1+hash(x,z,1)*3)*(v?12:0)),c=z+Math.round(Math.sin(v*2.1+hash(x,z,1)*3)*(v?12:0)),y0=v?flat(a,c,4):h;if(!y0)continue;const w=[13,6,10][v],f=[15,14,15][v];base(a,c,4,y0,2);disc(a,c,4,(p,o)=>set(p,y0-1,o,k===3?16:1));for(let y=0;y<4;y++)disc(a,c,3,(p,o,d)=>{if(d===3&&!(o===c&&p>a&&y<3))set(p,y0+y,o,y===1&&hash(p,o,5)<.35?11:w);else if(!y)set(p,y0-1,o,6)});disc(a,c,3,(p,o)=>set(p,y0+4,o,f));disc(a,c,1,(p,o)=>set(p,y0+5,o,f));set(a-1,y0,c-1,v===1?22:21);set(a,y0+3,c,12)}places.push([x,z,0])}
    break}}
  // plank bridges from the eight gate islands out to the wide lands
  if(gates)for(const o of gates)if(o.to){const X=o.x+OFF,Z=o.z+OFF,l=Math.hypot(X-512,Z-512),ux=(X-512)/l,uz=(Z-512)/l;let sea=0;for(let t=10;t<190;t+=.5){const wob=Math.sin(t/9)*2.2*clamp((t-14)/10),x=Math.round(X+ux*t-uz*wob),z=Math.round(Z+uz*t+ux*wob);if(x<8||z<8||x>W-9||z>D-9||hs[x+z*W]>SEA)break;let top=0;for(let y=SEA;y<HT;y++)if(cells[at(x,y,z)]){top=1;break}if(top&&!sea)continue;
      sea++;disc(x,z,1,(a,b)=>{if(hs[a+b*W]<=SEA&&!cells[at(a,SEA,b)])cells[at(a,SEA,b)]=6});if(sea%16===1)for(let y=1;y<SEA;y++)if(!cells[at(x,y,z)])cells[at(x,y,z)]=5;if(sea%36===18){const a=x+Math.round(-uz*1.4),b=z+Math.round(ux*1.4);for(let y=SEA;y<SEA+3;y++)cells[at(a,y,b)]=5;cells[at(a,SEA+3,b)]=12}}}
  if(gates)hackGate();return{places};
// the islet that once held the ninth gate
function hackGate(){const[X,Z,to]=[523,351,10],top=SEA+2;disc(X,Z,11,(a,b,d)=>{const i=a+b*W,h=Math.round(d<8?top:top-(d-7));if(d>7&&hs[i]>=h)return;for(let y=1;y<HT;y++)cells[i+y*N]=y<h?(y===h-1&&hash(a,b,31)>.85?18:29):0;hs[i]=h;biomeOf[i]=4});
  disc(X,Z,3,(a,b)=>{for(let y=SEA-2;y<top+1;y++)cells[at(a,y,b)]=y===top?18:3});for(const s of[-2,2])for(let y=1;y<5;y++)cells[at(X+s,top+y,Z)]=29;for(let i=-2;i<3;i++)cells[at(X+i,top+5,Z)]=29;cells[at(X,top+6,Z)]=12;
  for(const[a,t]of[[-7,7],[6,9],[0,6]]){const x=X+a,z=Z+(a?-4:-7);for(let y=0;y<t;y++)cells[at(x,top+y,z)]=y%3===1?18:29}
  portals.push({x:cx(X,Z),y:(top+1)*H,z:cz(Z),to})}
}
let places=[],roadLog=null;
// ---------- Highways and gates: nine gates far apart, and smooth wide roads from the start to every one of them ----------
// gate colours: posts and lintel, floor. Whole numbers decide the way, so every device builds the same roads.
const GATEWAY={1:[26,29],2:[27,16],3:[28,29],4:[13,15],5:[10,26],6:[14,13],7:[3,2],8:[5,6],10:[29,18]},GATEFAR=[190,255,320,385,440,500,560,615,670],ROAD=29,LINE=13;
// how many pieces high the ground is in a column, without trees, bushes and what floats above
function groundOf(i){let y=HT-1;while(y>0){const c=cells[i+y*N];if(!c||c===5||c>=7&&c<=9||c===19||c===20||c===12){y--;continue}
    if(c===16){let q=y;while(q>0&&cells[i+q*N]===16)q--;const u=cells[i+q*N];if(!u||u===5){y=q;continue}}
    return y+1}return 0}
// own: the squares of the open land to join. There a road never goes over water, so there are no bridges.
function highways(kp,own){
  const G=6,M=W/G,MM=M*M,KW=W/16,keep=new Uint8Array(KW*KW);for(const k of kp)if(k>=0&&k<keep.length)keep[k]=1;
  const kept=(x,z)=>keep[(x>>4)+(z>>4)*KW],mid=W/2,sc=toCell(spawn[0],spawn[2]);
  // the old gates: their places stay, the arches go
  for(const p of portals){const[x,z]=toCell(p.x,p.z);if(kept(x-3,z-3)||kept(x+3,z-3)||kept(x-3,z+3)||kept(x+3,z+3))continue;const y=Math.round(p.y/H);for(let a=-2;a<3;a++)for(let b=0;b<7;b++)if(y+b<HT)cells[at(x+a,y+b,z)]=0}
  portals=[];
  // 1. a coarse sheet: height of the ground, and where a road may not go
  const gh=new Uint8Array(MM),no=new Uint8Array(MM),tight=new Uint8Array(MM);
  for(let b=0;b<M;b++)for(let a=0;a<M;a++){const h=gh[a+b*M]=groundOf(a*G+3+(b*G+3)*W);if(a<3||b<3||a>M-4||b>M-4||h>32)no[a+b*M]=1}
  if(own)for(let b=3;b<M-3;b++)for(let a=3;a<M-3;a++)for(let e=-1;e<2;e++)for(let f=-1;f<2;f++)if(gh[a+e+(b+f)*M]<=SEA+1)no[a+b*M]=1;
  const ban=(x,z,r,no)=>{for(let b=Math.max(0,(z-r)/G|0);b<=Math.min(M-1,(z+r)/G|0);b++)for(let a=Math.max(0,(x-r)/G|0);a<=Math.min(M-1,(x+r)/G|0);a++)no[a+b*M]=1};
  for(let k=0;k<keep.length;k++)if(keep[k]){const x=k%KW*16+8,z=(k/KW|0)*16+8;ban(x,z,21,tight);ban(x,z,11,no)}
  for(const[x,z,k]of places)ban(x,z,k===0?25:k===2?18:13,no);for(const p of seedSpots){const[x,z]=toCell(p[0],p[2]);ban(x,z,9,no)}ban(sc[0],sc[1],15,no);if(own)for(const[x,z,r]of own.ban)ban(x,z,r,no);
  // 2. a place for each gate: every next one a good turn further round and a little further out
  const sites=own?own.sites:[],turn=hash(1,1,70)*6.283;if(!own)GATEFAR.forEach((far,k)=>{const to=k<8?k+1:10;let best=null,bv=1e9;
    for(let t=0;t<90;t++){const a=turn+k*2.399963+(hash(k,t,71)-.5)*1.1,c=Math.cos(a),s=Math.sin(a),r=(far+(hash(k,t,72)-.5)*70)/Math.max(Math.abs(c),Math.abs(s)),x=clamp(Math.round(mid+c*r),40,W-41),z=clamp(Math.round(mid+s*r),40,D-41),i=(x/G|0)+(z/G|0)*M;if(no[i])continue;
      let lo=99,hi=0,v=0;for(let b=-2;b<3;b++)for(let e=-2;e<3;e++){const j=i+e+b*M,h=gh[j];lo=Math.min(lo,h);hi=Math.max(hi,h);if(no[j]||tight[j])v+=60}
      v+=(hi-lo)*3+(lo<=SEA?25:0)+(hi>26?20:0);const bio=biomeOf[x+z*W];if(to===1&&bio===4||to===2&&bio===3||to===8&&bio===1)v-=5;for(const q of sites){const d=Math.max(Math.abs(q.x-x),Math.abs(q.z-z));if(d<230)v+=(230-d)*.6}
      if(v<bv){bv=v;best={x,z,to}}}
    if(!best){let bd=1e9;for(let b=6;b<M-6;b++)for(let a=6;a<M-6;a++){if(no[a+b*M]||tight[a+b*M])continue;const x=a*G+3,z=b*G+3,d=Math.abs(Math.max(Math.abs(x-mid),Math.abs(z-mid))-far)+(gh[a+b*M]<=SEA?40:0)+(sites.some(q=>Math.max(Math.abs(q.x-x),Math.abs(q.z-z))<60)?1000:0);if(d<bd){bd=d;best={x,z,to}}}}
    if(!best)best={x:mid,z:mid-far|0,to};best.h=clamp(groundOf(best.x+best.z*W),SEA+2,28);sites.push(best)});
  // 3. ways between them, the cheapest first: flat land is cheap, water and steep land cost more, an older road costs little
  const cost=new Int32Array(MM),from=new Int32Array(MM),seen=new Uint16Array(MM),net=new Map();let run=0,hk=new Int32Array(1<<16),hv=new Int32Array(1<<16),hn=0;
  const push=(k,v)=>{if(hn===hk.length){const a=new Int32Array(hn*2),b=new Int32Array(hn*2);a.set(hk);b.set(hv);hk=a;hv=b}let i=hn++;while(i){const p=i-1>>1;if(hk[p]<k||hk[p]===k&&hv[p]<=v)break;hk[i]=hk[p];hv[i]=hv[p];i=p}hk[i]=k;hv[i]=v};
  const pop=()=>{const r=hv[0],k=hk[--hn],v=hv[hn];let i=0;for(;;){let c=i*2+1;if(c>=hn)break;if(c+1<hn&&(hk[c+1]<hk[c]||hk[c+1]===hk[c]&&hv[c+1]<hv[c]))c++;if(hk[c]>k||hk[c]===k&&hv[c]>=v)break;hk[i]=hk[c];hv[i]=hv[c];i=c}hk[i]=k;hv[i]=v;return r};
  const STEP=[[1,0,68],[-1,0,68],[0,1,59],[0,-1,59],[1,1,90],[1,-1,90],[-1,1,90],[-1,-1,90]];
  // est: a low guess of the way still to go. goal(i) ends the search.
  const way=(start,goal,est,old=2)=>{run++;hn=0;cost[start]=0;seen[start]=run;from[start]=-1;const shut=new Set();push(0,start);while(hn){const i=pop();if(shut.has(i))continue;shut.add(i);if(goal&&goal(i)){const l=[];for(let j=i;j>=0;j=from[j])l.push(j);return l.reverse()}
      const a=i%M,b=i/M|0;for(const[dx,dz,w]of STEP){const x=a+dx,z=b+dz;if(x<0||z<0||x>=M||z>=M)continue;const j=x+z*M;if(no[j]&&!net.has(j))continue;const h=Math.max(gh[j],SEA+1),e=Math.abs(h-Math.max(gh[i],SEA+1));let c=w+e*e*9+(h>20?(h-20)*12:0)+(gh[j]<=SEA?w*3/2|0:0)+(tight[j]?170:0);if(net.has(j))c=w*old/5|0;c+=cost[i];if(seen[j]===run&&cost[j]<=c)continue;seen[j]=run;cost[j]=c;from[j]=i;push(c+(est?est(x,z):0),j)}}return null};
  const node=q=>(q.x/G|0)+((q.z+5)/G|0)*M;for(const q of sites){for(let b=0;b<M;b++)for(let a=0;a<M;a++){const x=a*G+3-q.x,z=b*G+3-q.z;if(x>-10&&x<10&&z>-13&&z<2)no[a+b*M]=1}no[node(q)]=0;no[node(q)+M]=0}
  const near=q=>{const a=node(q)%M,b=node(q)/M|0;return(x,z)=>{const u=Math.abs(x-a),v=Math.abs(z-b);return(Math.max(u,v)*59+Math.min(u,v)*20)*4/5|0}};
  const dist=new Uint8Array(N).fill(255),high=new Uint8Array(N),mark=new Uint8Array(N),touched=[],lamps=[];roadLog={sites,ways:[],len:0};
  const stamp=(px,pz,h,r,R1,line,soft)=>{const[x,z]=toCell(px,pz),q=Math.ceil(R1)+1;for(let b=Math.max(3,z-q);b<=Math.min(D-4,z+q);b++)for(let a=Math.max(3,x-q);a<=Math.min(W-4,x+q);a++){const dx=cx(a,b)-px,dz=cz(b)-pz,d=Math.max(0,Math.sqrt(dx*dx+dz*dz)-soft);if(d>R1)continue;const i=a+b*W,v=d*20|0;if(line&&d<.56&&!mark[i])mark[i]=1;if(v<dist[i]){if(dist[i]===255)touched.push(i);dist[i]=v;high[i]=h}}};
  const lay=(nodes,a,b)=>{ // a, b: [x, z, height] in metres, where the road begins and ends
    let p=nodes.map(i=>[cx(i%M*G+3,0),cz((i/M|0)*G+3)]);p[0]=[a[0],a[1]];p[p.length-1]=[b[0],b[1]];if(p.length<2)return;
    const even=()=>{const o=[p[0]];let left=1;for(let i=1;i<p.length;i++){let[x,z]=p[i-1];const[u,v]=p[i];let dx=u-x,dz=v-z,l=Math.sqrt(dx*dx+dz*dz),t=0;if(l<1e-6)continue;while(l-t>=left){t+=left;o.push([x+dx*t/l,z+dz*t/l]);left=1}left-=l-t}const e=p[p.length-1],q=o[o.length-1];if((e[0]-q[0])**2+(e[1]-q[1])**2>.04)o.push(e);p=o};
    even();for(let n=0;n<3;n++){const s=[[0,0]];for(const q of p){const l=s[s.length-1];s.push([l[0]+q[0],l[1]+q[1]])}p=p.map((q,i)=>{const r=Math.min(i,p.length-1-i,9),k=2*r+1;return[(s[i+r+1][0]-s[i-r][0])/k,(s[i+r+1][1]-s[i-r][1])/k]})}even();
    const n=p.length;let h=p.map(([x,z])=>{const[u,v]=toCell(x,z);return clamp(groundOf(u+v*W),SEA+1,30)});h[0]=a[2];h[n-1]=b[2];
    for(let t=0;t<2;t++){const s=[0];for(const v of h)s.push(s[s.length-1]+v);h=h.map((v,i)=>{const r=Math.min(i,n-1-i,16);return(s[i+r+1]-s[i-r])/(2*r+1)})}
    const g=.15;for(let i=1;i<n;i++)h[i]=Math.min(h[i],h[i-1]+g);for(let i=n-2;i>=0;i--)h[i]=Math.min(h[i],h[i+1]+g);for(let i=0;i<n;i++)h[i]=Math.max(h[i],a[2]-i*g,b[2]-(n-1-i)*g,SEA+1);
    let c=Math.round(h[0]);h=h.map(v=>{if(Math.abs(v-c)>.7)c=Math.round(v);return c});h[n-1]=b[2];
    for(let i=0;i<n;i++){stamp(p[i][0],p[i][1],h[i],3.4,10,i%9<4&&i>5&&i<n-6,0);const k=(p[i][0]/SX/G|0)+(p[i][1]/SZ/G|0)*M;if(!net.has(k))net.set(k,[p[i][0],p[i][1],h[i]]);
      if(i%46===23&&i<n-12){const q=p[i+1],dx=q[0]-p[i][0],dz=q[1]-p[i][1],l=Math.sqrt(dx*dx+dz*dz)||1,s=(i/46|0)&1?1:-1;lamps.push([p[i][0]-dz/l*4.9*s,p[i][1]+dx/l*4.9*s])}}
    for(const i of nodes)if(!net.has(i)){let m=null,bd=1e9;const x=cx(i%M*G+3,0),z=cz((i/M|0)*G+3);for(let j=0;j<n;j+=2){const d=(p[j][0]-x)**2+(p[j][1]-z)**2;if(d<bd){bd=d;m=j}}net.set(i,[p[m][0],p[m][1],h[m]])}
    roadLog.ways.push(p.map((q,i)=>[q[0],q[1],h[i]]));roadLog.len+=n};
  // a way may run along older roads for a while: only its new parts are laid
  const join=(nodes,a,b)=>{let i=0;while(i<nodes.length-1){while(i<nodes.length-1&&net.has(nodes[i])&&net.has(nodes[i+1]))i++;if(i>=nodes.length-1)break;let j=i+1;while(j<nodes.length-1&&!net.has(nodes[j]))j++;const s=net.get(nodes[i])||a,e=net.get(nodes[j])||b;lay(nodes.slice(i,j+1),s,e);i=j}};
  const end=q=>[cx(q.x,q.z),cz(q.z+5),q.h];
  // the first road goes from the first gate to the nearest free ground by the start
  const q0=sites[0];way(node(q0),null,null);let hub=-1,hb=1e9;for(let i=0;i<MM;i++)if(seen[i]===run&&gh[i]>SEA){const d=Math.max(Math.abs(i%M*G+3-sc[0]),Math.abs((i/M|0)*G+3-sc[1]));if(d<hb){hb=d;hub=i}}
  if(hub>=0&&hub!==node(q0)){const l=[];for(let j=hub;j>=0;j=from[j])l.push(j);join(l,[cx(hub%M*G+3,0),cz((hub/M|0)*G+3),clamp(gh[hub],SEA+1,30)],end(q0))}
  for(const q of sites.slice(1)){const l=way(node(q),i=>net.has(i),null);if(l)join(l,end(q),null)}
  // and a long ring that joins neighbour gates, so nobody has to drive back the same way
  const round=sites.map(q=>[Math.atan2(q.z-mid,q.x-mid),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);for(let i=0;i<round.length;i++){const a=round[i],b=round[(i+1)%round.length],t=node(b),l=way(node(a),j=>j===t,near(b),4);if(l)join(l,end(a),end(b))}
  for(const q of sites){stamp(cx(q.x,q.z),cz(q.z),q.h,0,10,false,6.5)}
  // where two roads meet, and at the gates, the heights must fit: never more than one step between neighbours
  const fit=()=>{const lv=Array.from({length:HT+1},()=>[]);for(const i of touched)if(dist[i]<=90)lv[high[i]].push(i);for(let h=1;h<HT;h++)for(const i of lv[h]){if(high[i]!==h)continue;const x=i%W,z=i/W|0;for(let e=0;e<6;e++){const o=nb(z,e),j=x+o[0]+(z+o[1])*W;if(dist[j]<=90&&high[j]>h+1){high[j]=h+1;lv[h+1].push(j)}}}};
  fit();for(let n=0;n<3;n++){for(const q of sites){let m=99;disc(q.x,q.z,6,(a,b)=>{m=Math.min(m,high[a+b*W]||99)});q.h=Math.min(q.h,m);disc(q.x,q.z,6,(a,b)=>{high[a+b*W]=q.h})}fit()}
  // 4. shape the land: road, soft sides, trees out of the way
  const old=touched.map(groundOf),T=[];touched.forEach((i,n)=>{const x=i%W,z=i/W|0;if(kept(x,z)){T.push(-1);return}const d=dist[i]/20,g=old[n],h=high[i];T.push(d<=4.3?h:g<=SEA?(d<5.4?h-1:-1):Math.round(mix(h,Math.max(g,SEA),sm(clamp((d-4.3)/5.7)))))});
  const leaf=c=>c>=7&&c<=9||c===20||c===16;
  touched.forEach((i,n)=>{const t=T[n],g=old[n];if(t<0||dist[i]>110&&t===g)return;const x=i%W,z=i/W|0;if(cells[i+g*N]===5){let y=g;while(y<HT&&cells[i+y*N]===5)y++;if(y-g>1)disc(x,z,3,(a,b)=>{if(kept(a,b))return;const j=a+b*W;for(let e=Math.max(g+1,y-4);e<Math.min(HT,y+5);e++)if(leaf(cells[j+e*N]))cells[j+e*N]=0})}});
  touched.forEach((i,n)=>{const t=T[n],g=old[n];if(t<0)return;const d=dist[i]/20,top=g>0?cells[i+(g-1)*N]:4;if(d>5.5&&t===g)return;
    for(let y=t;y<HT;y++)if(y<t+15)cells[i+y*N]=0;for(let y=Math.max(1,Math.min(g,t)-2);y<t;y++){const c=cells[i+y*N];if(!c||y>=g||c===5)cells[i+y*N]=3}
    cells[i+(t-1)*N]=d<=3.5?ROAD:d<=4.3?3:g<=SEA?3:top===24||top===5?3:top;if(d<=3.5&&mark[i])cells[i+(t-1)*N]=LINE});
  // 5. the gates and the lamps
  for(const q of sites){const{x,z,h,to}=q,[A,F]=own?[14,13]:GATEWAY[to];disc(x,z,6,(a,b,d)=>{if(kept(a,b))return;cells[at(a,h-1,b)]=d<4?F:d===6?A:F;for(let y=h;y<Math.min(HT,h+14);y++)cells[at(a,y,b)]=0});
    if(own){if(!q.main){for(let y=0;y<5;y++)cells[at(x,h+y,z)]=14;for(let i=0;i<6;i++){const o=nb(z,i);cells[at(x+o[0],h+4,z+o[1])]=13}cells[at(x,h+5,z)]=12;for(const[a,b]of[[-5,-3],[5,-3]]){for(let y=0;y<3;y++)cells[at(x+a,h+y,z+b)]=13;cells[at(x+a,h+3,z+b)]=12}}continue}
    if(kept(x-5,z-5)||kept(x+5,z-5)||kept(x-5,z+5)||kept(x+5,z+5)){portals.push({x:cx(x,z),y:h*H,z:cz(z),to});continue}
    for(const s of[-2,2])for(let y=0;y<4;y++)cells[at(x+s,h+y,z)]=A;for(let i=-2;i<3;i++)cells[at(x+i,h+4,z)]=A;cells[at(x,h+5,z)]=A;
    for(const[a,b]of[[-5,-3],[5,-3],[-6,0],[6,0]]){for(let y=0;y<3;y++)cells[at(x+a,h+y,z+b)]=A;cells[at(x+a,h+3,z+b)]=12}
    portals.push({x:cx(x,z),y:h*H,z:cz(z),to})}
  for(const[px,pz]of lamps){const[x,z]=toCell(px,pz),i=x+z*W;if(kept(x,z)||dist[i]<76||sites.some(q=>hexDist(q.x,q.z,x,z)<9))continue;const g=groundOf(i);if(g<=SEA||g>HT-6)continue;for(let y=g;y<g+4;y++)cells[i+y*N]=y===g+3?12:5}
  // grass drawn from the old list must not stand on a road
  const gone=new Set(touched);decor=decor.filter(d=>{const i=d[0]+d[2]*W;return!gone.has(i)||cells[i+(d[1]-1)*N]===1&&!cells[i+d[1]*N]});
}

// ---------- The open land (v29): one land from end to end with lakes in it, no islands, no bridges, and all nine gates on one square ----------
let deepSea=()=>false,seaBeach=null;const ISLEZ=230*SZ; // ISLEZ: north of this line is the island's side of the sea
const SQUARE=30; // how far the square of the gates reaches from its middle, in cells
// The square of the gates and the ring of the island's owner lie on one island far out in the northern sea. A road leads to the beach across from it; only a boat goes over (deepSea).
function landAll(s){
  seed=s^0x5c21a7;decor=[];seedSpots=[];portals=[];arena=null;starOre=[];places=[];cells.fill(24,0,N);cells.fill(4,N,N*3);
  const mid=W/2,len=(x,z)=>Math.sqrt(x*x+z*z),low=(R0,k,a)=>{const G=8,n=W/G+2,o=new Float32Array(n*n);for(let z=0;z<n;z++)for(let x=0;x<n;x++)o[x+z*n]=(fbm(x*G/R0,z*G/R0,k)-.5)*a;return(x,z)=>{const p=x>>3,q=z>>3,u=(x&7)/8,v=(z&7)/8,i=p+q*n;return(o[i]*(1-u)+o[i+1]*u)*(1-v)+(o[i+n]*(1-u)+o[i+n+1]*u)*v}};
  const big=low(150,401,.5),small=low(46,411,.16);
  // the start lies near the middle of the map, the gates a short walk north of it, a rocky hill with caves at its side
  const hx=mid+Math.round((hash(1,2,420)-.5)*80),hz=mid+70+Math.round((hash(2,2,420)-.5)*40);
  const ix=clamp(hx+Math.round((hash(3,4,420)-.5)*300),240,W-240),gx=ix-46,ax=ix+50,gz=112,side=hash(5,6,420)<.5?-1:1,rx=hx+side*92,rz=hz-30,PH=SEA+5,far=(x,z,a,b)=>len((x-a)*SX,(z-b)*SZ),shore=x=>318+(n2(x/64,3.5,440)-.5)*56+(n2(x/17,9.5,441)-.5)*12;
  // l: above 0 is land. Land everywhere, except for round lakes that nobody has to cross
  const lakes=[[hx+Math.round((hash(4,4,420)-.5)*30),hz+52,22]];for(let k=0;k<60&&lakes.length<20;k++){const r=20+hash(k,3,412)*34,x=90+hash(k,1,412)*(W-180),z=90+hash(k,2,412)*(D-180);if(z<430||len(x-hx,z-hz+50)<190+r||lakes.some(q=>len(q[0]-x,q[1]-z)<q[2]+r+70))continue;lakes.push([x,z,r])}
  const l=(x,z)=>{let v=3;for(const q of lakes){const dx=x-q[0],dz=z-q[1];if(dx>70||dx<-70||dz>70||dz<-70)continue;v=Math.min(v,(len(dx,dz)/q[2]-1+big(x,z)*1.5+small(x,z)*2.2)*q[2]/5)}const c=shore(x)-z;if(c>-30)v=Math.min(v,Math.max(-c/9,(1-len((x-ix)/1.72,z-gz)/66+big(x,z)*.5+small(x,z))*8));return v},rim=(x,z)=>z<380?clamp((44+small(x,z)*190-Math.min(x,W-1-x))/34)*clamp((z-shore(x)-8)/40):clamp((44+small(x,z)*190-Math.min(x,z,W-1-x,D-1-z))/34);
  const flat=(x,z)=>Math.max(1-clamp((far(x,z,hx,hz)-9)/16),1-clamp((far(x,z,gx,gz)-36)/18),1-clamp((far(x,z,ax,gz)-24)/14),x>gx&&x<ax?1-clamp((Math.abs(z-gz)*SZ-5)/10):0,1-clamp((len((x-gx)*SX,Math.max(0,Math.abs(z-gz-26)-22)*SZ)-10)/14));
  const no=(x,z,m)=>far(x,z,hx,hz)<5+m||far(x,z,ax,gz)<23+m||x>gx&&x<ax&&Math.abs(z-gz)<5+m||far(x,z,gx,gz)<36+m||Math.abs(x-gx)<7+m&&z>gz&&z<gz+48+m||far(x,z,hx+9,hz-8)<4+m;
  const solo={l,no,
    k:(x,z,k)=>z<250?0:far(x,z,rx,rz)<46||rim(x,z)>.15?5:far(x,z,hx,hz-50)+big(x,z)*60<150?(k===1?1:0):k,
    h(x,z,h,l){if(l<=0)return h;const c=rim(x,z);if(c>0)h=mix(h,33+n2(x/9,z/9,430)*8,sm(c)); // high mountains close the end of the map
      const r=clamp(1-far(x,z,rx,rz)/46);if(r>0)h+=Math.min(r*1.7,1)*17*clamp(.3+n2(x/10,z/10,431));const f=flat(x,z);if(f>0)h=mix(h,PH,sm(f));const e=z-shore(x),b=Math.min(1-clamp((Math.abs(x-ix)*SX-13)/18),1-clamp((e-30)/18));return b>0&&z>200?mix(h,SEA+1.2+clamp(e/12)*2,sm(b)):h},
    // whatever is not joined to the start goes under water, so there are no islands
    one(hs,t1,t2,t3){const on=new Uint8Array(N),q=new Int32Array(N);let n=2;on[q[0]=hx+hz*W]=on[q[1]=gx+gz*W]=1;while(n){const i=q[--n];for(const j of[i-1,i+1,i-W,i+W])if(!on[j]&&hs[j]>SEA){on[j]=1;q[n++]=j}}for(let i=0;i<N;i++)if(!on[i]&&hs[i]>SEA-1){hs[i]=SEA-1;t1[i]=t2[i]=4;t3[i]=3}},
    caves(hs){for(let z=8;z<D-8;z++)for(let x=8;x<W-8;x++){const h=hs[x+z*W];if(h<SEA+8||no(x,z,4))continue;for(let y=SEA+2;y<h;y++){if(Math.abs(n3(x/9,y/6,z/9,400)-.5)<.07&&Math.abs(n3(x/9,y/6,z/9,700)-.5)<.085){const o=nb(z,x%6),a=hs[x+o[0]+(z+o[1])*W];if(y<h-1||a<h-1)cells[at(x,y,z)]=0}}}}};
  places=wildLand({W,OFF:W,IN:0,cells,biomeOf,starOre,solo}).places;
  spawn=[cx(hx,hz),groundOf(hx+hz*W)*H,cz(hz)];
  // old shelter with a lantern
  {const kx=hx+9,kz=hz-8,kh=groundOf(kx+kz*W);disc(kx,kz,3,(a,b,d)=>{for(let y=kh;y<kh+8;y++)cells[at(a,y,b)]=0;for(let y=kh-3;y<kh;y++)cells[at(a,y,b)]=y===kh-1?(d===3?3:13):3});let k=0;disc(kx,kz,2,(a,b,d)=>{if(d===2){if(k%2===0)for(let y=0;y<4;y++)cells[at(a,kh+y,b)]=13;k++}cells[at(a,kh+4,b)]=14;if(d<2)cells[at(a,kh+5,b)]=14});cells[at(kx,kh+3,kz)]=12;cells[at(kx,kh+6,kz)]=8}
  // the light seeds: on the highest spot near eleven points that wind away from the start
  {const turn=hash(7,7,421)*6.283;for(let k=0;k<11;k++)for(let t=0;t<40;t++){const a=turn+k*2.399963+t*.37,r=52+k*30+(t>20?-20:0),x=Math.round(hx+Math.cos(a)*r),z=Math.round(hz-40+Math.sin(a)*r);if(x<40||z<40||x>W-40||z>D-40||no(x,z,12)||seedSpots.some(p=>far(x,z,...toCell(p[0],p[2]))<40))continue;let bh=0,b0=0,b1=0;disc(x,z,9,(a,b)=>{const g=groundOf(a+b*W),i=a+b*W;if(g>bh&&!cells[i+g*N]&&!cells[i+(g+1)*N]){bh=g;b0=a;b1=b}});if(bh<SEA+3||places.some(p=>hexDist(p[0],p[1],b0,b1)<14))continue;seedSpots.push([cx(b0,b1),bh*H+.8,cz(b1)]);break}}
  // eight small squares far round the start, in the different lands, and one road that joins them all with the gates
  const gate={x:gx,z:gz+SQUARE+6,h:PH,main:1},sites=[gate];
  {let z=400;const x=ix;while(z>200&&groundOf(x+z*W)>SEA+1)z--;sites[0]={x,z:z+24,h:SEA+3};seaBeach=[cx(x,z+4),0,cz(z+4)]} // the small square by the beach, straight across from the island
  for(let k=1;k<9;k++){let best=null,bv=1e9;for(let t=0;t<70;t++){const a=1.5708+(k-.5)*.7854+(hash(k,t,441)-.5)*.5,r=.52+hash(k,t,442)*.3,x=Math.round(mid+Math.cos(a)*r*W*.44),z=Math.round(mid+Math.sin(a)*r*D*.44);if(no(x,z,40)||z<400||len(x-sites[0].x,z-sites[0].z)<90||x<60||z<60||x>W-60||z>D-60)continue;let lo=99,hi=0;for(let b=-18;b<19;b+=6)for(let e=-18;e<19;e+=6){const g=groundOf(x+e+(z+b)*W);lo=Math.min(lo,g);hi=Math.max(hi,g)}
      const v=(hi-lo)*3+(lo<=SEA+1?300:0)+(hi>25?25:0)+(places.some(p=>hexDist(p[0],p[1],x,z)<42)?60:0)+(seedSpots.some(p=>far(x,z,...toCell(p[0],p[2]))<26)?60:0);if(v<bv){bv=v;best={x,z}}}
    if(best&&bv<200){best.h=clamp(groundOf(best.x+best.z*W),SEA+2,28);sites.push(best)}}
  highways([],{sites,ban:[[hx+9,hz-8,9]]});
  square(gx,gz,PH,gate);ownersRing(ax,gz,PH,gx+SQUARE);seed=s;lands();
  seaBeach[1]=groundOf(ix+Math.round(seaBeach[2]/SZ)*W)*H+.1;
  deepSea=(px,pz)=>{const[a,b]=toCell(px,pz);return b<shore(a)-15&&len((a-ix)/1.72,b-gz)>66*1.36};
}
// The ring where the owner of the island waits, and a way to it from the square
function ownersRing(X,Z,h,x0){
  const pave=(a,b,c)=>{for(let y=h;y<Math.min(HT,h+20);y++)cells[at(a,y,b)]=0;for(let y=h-4;y<h-1;y++)if(!cells[at(a,y,b)])cells[at(a,y,b)]=3;cells[at(a,h-1,b)]=c};
  for(let a=x0;a<X-16;a++)for(let b=-2;b<3;b++)pave(a,Z+b,b===0?14:13);
  disc(X,Z,19,(a,b,d)=>pave(a,b,d>17?10:d%6===5?15:d===0?28:25));
  for(let k=0;k<12;k++){if(k===6)continue;const a=k*Math.PI/6,x=X+Math.round(Math.cos(a)*16.5),z=Z+Math.round(Math.sin(a)*19);for(let y=0;y<5;y++)cells[at(x,h+y,z)]=10;cells[at(x,h+5,z)]=12}
  arena={x:cx(X,Z),y:h*H,z:cz(Z),r:16.6,kind:'owner'};
}
// The square of the gates: nine gates in a half circle that opens to the south, the first one on the right
function square(X,Z,h,door){
  const pave=(a,b,c)=>{for(let y=h;y<Math.min(HT,h+20);y++)cells[at(a,y,b)]=0;for(let y=h-4;y<h-1;y++)if(!cells[at(a,y,b)])cells[at(a,y,b)]=3;cells[at(a,h-1,b)]=c},post=(a,b,t,c)=>{for(let y=0;y<t;y++)cells[at(a,h+y,b)]=c;cells[at(a,h+t,b)]=12};
  disc(X,Z,SQUARE,(a,b,d)=>pave(a,b,d===SQUARE||d===5?14:d%8===0?28:13));
  for(let b=Z+6;b<=door.z+6;b++)for(let a=-3;a<4;a++)if(b>Z+SQUARE-1||a>-3&&a<3)pave(X+a,b,a===0&&b%7<3?LINE:ROAD);
  for(const a of[-5,5])for(const b of[12,20,28])post(X+a,Z+b,3,14);
  disc(X,Z,2,(a,b,d)=>{for(let y=0;y<(d===2?1:d?3:8);y++)cells[at(a,h+y,b)]=d===2?28:13});cells[at(X,h+8,Z)]=12;
  [1,2,3,4,5,6,7,8,10].forEach((to,k)=>{const a=k*Math.PI/8,x=X+Math.round(Math.cos(a)*25),z=Z+4-Math.round(Math.sin(a)*25),[A,F]=GATEWAY[to];
    disc(x,z,3,(p,q,d)=>{cells[at(p,h-1,q)]=d===3?A:F});for(const e of[-2,2])for(let y=0;y<4;y++)cells[at(x+e,h+y,z)]=A;for(let i=-2;i<3;i++)cells[at(x+i,h+4,z)]=A;cells[at(x,h+5,z)]=A;portals.push({x:cx(x,z),y:h*H,z:cz(z),to})});
  for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/8,x=X+Math.round(Math.cos(a)*25),z=Z+4-Math.round(Math.sin(a)*25);post(x,z,2,13)}
}

// ---------- Space (a mod): a grey land of craters under a black sky ----------
const SPACE=9;
function moon(s){
  seed=s^0x77aa1;cells.fill(24,0,N);decor=[];seedSpots=[];portals=[];arena=null;starOre=[];places=[];const B=1024,M=B/2,hs=new Uint8Array(N),cr=[];let q=0;const rn=()=>hash(q++,3,9191);
  for(let k=0;k<620;k++)cr.push([rn()*B,rn()*B,4+Math.pow(rn(),3)*26]);for(let k=0;k<900;k++){const c=[hash(k,1,811)*W-OO,hash(k,2,811)*W-OO,4+Math.pow(hash(k,3,811),3)*26],e=c[2]*1.5+2;if(c[0]<-e||c[1]<-e||c[0]>B+e||c[1]>B+e)cr.push(c)}const f=new Float32Array(N);
  for(const[x,z,R0]of cr){const e=Math.ceil(R0*1.5);if(Math.hypot(x-M,z-M)<R0*1.5+14)continue;for(let b=Math.max(-OO,Math.floor(z-e));b<Math.min(D-OO,z+e);b++)for(let a=Math.max(-OO,Math.floor(x-e));a<Math.min(W-OO,x+e);a++){const d=Math.hypot(a-x,b-z)/R0;if(d<1.5)f[a+OO+(b+OO)*W]+=(d<1?-(1-d*d)*Math.min(8,R0*.42)+d*d*2:2*(1.5-d)*2)}}
  for(let z=-OO;z<D-OO;z++)for(let x=-OO;x<W-OO;x++){const i=x+OO+(z+OO)*W,h=16+n2(x/34,z/34,1)*8+n2(x/9,z/9,2)*2.4+f[i]+Math.pow(clamp(n2(x/70,z/70,3)*2-1),1.4)*22;hs[i]=clamp(Math.round(Math.hypot(x-M,z-M)<9?mix(20,h,clamp((Math.hypot(x-M,z-M)-5)/4)):h),5,42)}
  for(let y=1;y<43;y++){const o=y*N;for(let i=0;i<N;i++)if(y<hs[i])cells[o+i]=y>=hs[i]-2?28:y>=hs[i]-5?25:29}
  // the middle first, with the same numbers as ever, then the new land round it
  for(const[o,w,k,ring]of[[OO,B,1,0],[0,W,2.25,1]]){const inn=(x,z)=>ring&&x>=OO-2&&z>=OO-2&&x<OO+B+2&&z<OO+B+2,rn=ring?()=>hash(q++,5,9292):()=>hash(q++,3,9191);
    const lay=(id,count,len)=>{for(let n=0;n<count*k;n++){let x=6+(rn()*(w-12)|0),z=6+(rn()*(w-12)|0),y=1+(rn()*(hs[x+o+(z+o)*W]+1)|0);for(let j=0;j<len;j++){if(x>1&&z>1&&x<w-2&&z<w-2&&y>0&&!inn(x,z)){const i=at(x+o,y,z+o);if(cells[i]&&cells[i]!==24){cells[i]=id;if(id===32)starOre.push(i)}}const d=rn()*8|0;if(d<6){const e=nb(z,d);x+=e[0];z+=e[1]}else y+=d===6?1:-1}}};
    lay(18,20000,6);lay(30,12000,5);lay(31,9000,5);lay(32,260,2);
    for(let n=0;n<900*k;n++){const x=o+8+(rn()*(w-16)|0),z=o+8+(rn()*(w-16)|0),t=2+rn()*6;if(Math.hypot(x-W/2,z-W/2)<16||inn(x,z))continue;disc(x,z,1,(a,b,d)=>{for(let y=Math.min(hs[a+b*W],hs[x+z*W]);y<hs[x+z*W]+t-(d?2+hash(a-OO,b-OO,6)*2:0)&&y<HT;y++)cells[at(a,y,b)]=n%3?27:26})}}
  spawn=[cx(W/2,W/2),20*H,cz(W/2)];seed=s;lands();
}

// ---------- Worlds of the newer mods: the pirate sea, the deep sea, the race island ----------
const SEAS=11,DEEP=12,TRACK=13;let modeInfo={};
// the race road, in metres round the middle of the map
const RACE={n:3,half:5.4,x:SX*(W/2),z:SZ*(D/2),r:a=>112+16*Math.sin(2*a+1)+10*Math.sin(3*a+.6)+6*Math.sin(5*a+2),d:a=>32*Math.cos(2*a+1)+30*Math.cos(3*a+.6)+30*Math.cos(5*a+2),
  at(a,lat=0){const r=RACE.r(a),[tx,tz]=RACE.dir(a);return[RACE.x+Math.cos(a)*r+tz*lat,RACE.z+Math.sin(a)*r-tx*lat]},
  dir(a){const r=RACE.r(a),d=RACE.d(a),x=d*Math.cos(a)-r*Math.sin(a),z=d*Math.sin(a)+r*Math.cos(a),l=Math.hypot(x,z);return[x/l,z/l]},
  off(x,z){const a=Math.atan2(z-RACE.z,x-RACE.x),r=RACE.r(a);return(Math.hypot(x-RACE.x,z-RACE.z)-r)/Math.hypot(1,RACE.d(a)/r)}};
function modeWorld(s,wd){
  seed=s^(wd*0x51ed3);cells.fill(24,0,N);decor=[];seedSpots=[];portals=[];arena=null;starOre=[];places=[];modeInfo={};
  const M=W/2,hs=new Uint8Array(N),top=new Uint8Array(N),set=(x,y,z,c)=>{if(y>0&&y<HT&&x>1&&z>1&&x<W-2&&z<D-2)cells[at(x,y,z)]=c},
   tree=(x,z,c,n=5)=>{const y=hs[x+z*W];for(let i=0;i<n;i++)set(x,y+i,z,5);for(const[dy,r]of[[n-2,2],[n-1,2],[n,1],[n+1,0]])disc(x,z,r,(a,b,d)=>{if((d<r||hash(a,b,dy)<.75)&&!get(a,y+dy,b))set(a,y+dy,b,c)})},
   post=(x,z,n,c,t)=>{const y=hs[x+z*W];for(let i=0;i<n;i++)set(x,y+i,z,c);set(x,y+n,z,t)},
   // rough land: k seed, pk how high the hills are
   isle=(X,Z,R0,k,pk,o={})=>{const e=Math.ceil(R0*1.5)+4;for(let b=Math.max(3,Z-e);b<Math.min(D-3,Z+e);b++)for(let a=Math.max(3,X-e);a<Math.min(W-3,X+e);a++){const d0=Math.hypot(a-X,(b-Z)*.87),f=1-d0/R0+(fbm(a/9,b/9,k)-.5)*.6;let h=f>0?SEA+1+Math.min(1.6,f*7)+(fbm(a/12,b/12,k+3)*pk+2)*clamp(f*2.4-.35):SEA-1+Math.max(-6,f*16);
      if(o.flat&&d0<o.flat+5)h=mix(o.h,h,sm(clamp((d0-o.flat)/5)));const i=a+b*W,v=clamp(Math.round(h),3,40);if(v>hs[i]){hs[i]=v;top[i]=v>SEA+2&&!(o.sand&&d0<o.flat)?1:4}}},
   fill=()=>{for(let y=1;y<42;y++){const o=y*N;for(let i=0;i<N;i++){const h=hs[i];if(y<h){const t=top[i];cells[o+i]=y===h-1?t:y>=h-3?t===1?2:t===4?4:3:3}}}};
  const q0=i=>hash(i,7,515);
  if(wd===SEAS){
    hs.fill(4);top.fill(4);
    isle(M,M,19,11,3,{flat:8,h:SEA+2});const xs=[],fa=q0(1)*6.283,fx=Math.round(M+Math.cos(fa)*235),fz=Math.round(M+Math.sin(fa)*250);
    for(let i=0;i<5;i++){const a=fa+.75+i*1.02+(q0(i+10)-.5)*.3,d=115+i%3*38+q0(i+20)*22,X=Math.round(M+Math.cos(a)*d),Z=Math.round(M+Math.sin(a)*d*1.1);isle(X,Z,17+Math.round(q0(i+30)*9),100+i*9,i%2?9:4,{flat:4,h:SEA+2+(i%3),sand:1});xs.push([X,Z,SEA+2+(i%3)])}
    isle(fx,fz,34,300,2,{flat:20,h:SEA+3,sand:1});
    for(let i=0;i<34;i++){const a=q0(i+50)*6.283,d=70+q0(i+90)*300,X=Math.round(M+Math.cos(a)*d),Z=Math.round(M+Math.sin(a)*d);if([...xs,[fx,fz]].every(q=>Math.hypot(q[0]-X,q[1]-Z)>48))isle(X,Z,3+Math.round(q0(i+130)*6),400+i*7,i%4?1:12)}
    fill();
    for(const[X,Z,n,ok]of[[M,M,9,8],...xs.map(q=>[q[0],q[1],12,6])])for(let i=0,t=0;i<60&&t<n;i++){const a=q0(i+X)*6.283,d=ok+2+q0(i+Z+7)*16,x=Math.round(X+Math.cos(a)*d),z=Math.round(Z+Math.sin(a)*d);if(hs[x+z*W]>SEA+1){tree(x,z,i%3?8:7,4+(i%3));t++}}
    // the red cross over every treasure
    modeInfo.x=xs;for(const[X,Z,h]of xs)for(const k of[1,2,4,5]){let x=X,z=Z;set(X,h-1,Z,15);for(let j=0;j<2;j++){const o=nb(z,k);x+=o[0];z+=o[1];set(x,h-1,z,15)}}
    // a wooden pier on the home isle, and the gate back
    modeInfo.home=[M,M];for(let z=M+6;z<M+34;z++)for(let x=M-1;x<=M+1;x++){for(let y=SEA+1;y<SEA+8;y++)set(x,y,z,0);set(x,SEA,z,6);if(z%7===0&&x!==M)for(let y=1;y<SEA;y++)set(x,y,z,5)}for(const z of[M+12,M+22,M+33])for(const x of[M-1,M+1]){set(x,SEA+1,z,6);if(x>M)set(x,SEA+2,z,12)}
    const gz=M-5,h=SEA+2;for(const d of[-2,2])for(let y=0;y<4;y++)set(M+d,h+y,gz,5);for(let i=-2;i<3;i++)set(M+i,h+4,gz,6);set(M,h+5,gz,12);portals.push({x:cx(M,gz),y:h*H,z:cz(gz),to:0});
    // the captain's fort: a wall with an open gate, towers and lamps
    {const y0=SEA+3;disc(fx,fz,20,(a,b,d)=>{set(a,y0-1,b,d<15?6:3);for(let y=y0;y<y0+9;y++)set(a,y,b,0);if(d===19||d===18){const an=Math.atan2(b-fz,a-fx),g=Math.atan2(M-fz,M-fx),of=Math.abs(Math.atan2(Math.sin(an-g),Math.cos(an-g)));if(of<.22)return;for(let y=y0;y<y0+(d===19?4:2);y++)set(a,y,b,3);if(d===19&&(a+b)%2)set(a,y0+4,b,3)}});
      for(let i=0;i<6;i++){const a=i*1.047+Math.atan2(M-fz,M-fx)+.52,x=Math.round(fx+Math.cos(a)*18.5),z=Math.round(fz+Math.sin(a)*20);disc(x,z,2,(p,q,d)=>{for(let y=y0-1;y<y0+(d<2?6:7);y++)set(p,y,q,d<2&&y===y0+5?6:10)});set(x,y0+6,z,12)}
      arena={x:cx(fx,fz),y:y0*H,z:cz(fz),r:13,kind:'captain'};modeInfo.fort=[fx,fz]}
    spawn=[cx(M,M+2),(SEA+2)*H,cz(M+2)];
  }else if(wd===DEEP){
    const ax=M,az=M-112;
    for(let z=0;z<D;z++)for(let x=0;x<W;x++){const i=x+z*W,d=Math.hypot(x-M,(z-M)*.87),a=Math.hypot(x-ax,(z-az)*.87);let h=7+fbm(x/24,z/24,5)*7+Math.pow(clamp(n2(x/30,z/30,9)*2-1),1.5)*20;h=mix(7,h,sm(clamp((d-44)/26)));h=mix(6,h,sm(clamp((a-25)/9)));if(d>215)h+=(d-215)*.9;hs[i]=clamp(Math.round(h),4,44);top[i]=h>17?3:4}
    fill();
    const city=(x,z)=>Math.hypot(x-M,(z-M)*.87)<46,g0=7;
    // the long street from the middle to the guardian
    for(let z=az+18;z<M+40;z++)for(let x=M-4;x<=M+4;x++){const h=hs[x+z*W];set(x,h-1,z,Math.abs(x-M)>3?29:28)}
    for(let z=az+24;z<M+40;z+=11)for(const x of[M-6,M+6]){const n=3+(hash(x,z,3)*4|0),h=hs[x+z*W];for(let y=0;y<n;y++)set(x,h+y,z,28);if(n>4)set(x,h+n,z,26)}
    const homes=[];for(let i=0;i<160&&homes.length<20;i++){const x=Math.round(M+(q0(i+300)-.5)*84),z=Math.round(M+(q0(i+500)-.5)*92),w=3+(q0(i+700)*3|0);if(!city(x,z)||Math.abs(x-M)<w+6||homes.some(q=>Math.hypot(q[0]-x,q[1]-z)<w+q[2]+3))continue;homes.push([x,z,w]);
      const k=homes.length,t=4+(q0(i+900)*6|0),c=[13,28,14,10][k%4];disc(x,z,w,(a,b,d)=>{set(a,g0-1,b,28);if(d<w)return;const an=Math.atan2(b-z,a-x);for(let y=0;y<t;y++)if(hash(a*3,b*3,y+k)>.1+y*.055&&!(y<3&&Math.abs(an-(x<M?0:3.1))<.5)&&!(y===2&&(a+b)%3===0))set(a,g0+y,b,c)});
      if(k%3===0)for(let r=w;r>=0;r--)disc(x,z,r,(a,b,d)=>{if(d===r&&hash(a,b,k)>.16)set(a,g0+t+Math.round(Math.sqrt(Math.max(0,w*w-r*r))*.9),b,11)});else if(k%3===1)disc(x,z,w,(a,b)=>{if(hash(a,b,k+2)>.4)set(a,g0+t,b,c)});set(x,g0,z,k%2?12:26)}
    // the great dome in the middle of the city
    disc(M,M+18,9,(a,b,d)=>{set(a,g0-1,b,(d&1)?14:28);if(d===9&&(a+b)%3)for(let y=0;y<4;y++)set(a,g0+y,b,28);const y=Math.round(Math.sqrt(81-d*d)*.8);if(d>2&&hash(a,b,77)>.2)set(a,g0+4+y,b,11)});
    // corals and seaweed
    for(let i=0;i<2600;i++){const a=q0(i+2000)*6.283,d=Math.sqrt(q0(i+5000))*205,x=Math.round(M+Math.cos(a)*d),z=Math.round(M+Math.sin(a)*d),p=x+z*W,h=hs[p];if(Math.abs(x-M)<9&&z<M+42||Math.hypot(x-ax,z-az)<28||get(x,h,z)||h>30)continue;
      if(i%3===0){const c=[7,8,9,26][i%4];for(let y=0;y<1+i%4;y++)set(x,h+y,z,c);if(i%2)for(const k of[0,2,4]){const o=nb(z,k);set(x+o[0],h+1+i%2,z+o[1],c)}}else if(i%3===1)for(let y=0;y<2+i%7;y++)set(x,h+y,z,20);else if(i%5===0)disc(x,z,1+(i%2),(a2,b2,d2)=>{for(let y=0;y<2-d2+(i%3);y++)set(a2,h+y,b2,i%4?3:29)})}
    // eight pearls of light
    modeInfo.p=[];for(let i=0;i<8;i++){const a=i*.785+.3,d=i%2?30+q0(i+40)*12:78+q0(i+60)*60;let x=Math.round(M+Math.cos(a)*d),z=Math.round(M+Math.sin(a)*d*1.1);let t=HT-2;while(t>1&&!get(x,t-1,z))t--;modeInfo.p.push([cx(x,z),Math.min(t*H+1.2,27),cz(z)])}
    disc(ax,az,22,(a,b,d)=>{set(a,5,b,d%5===0?29:d<4?26:28);if(d===21&&(a+b)%4===0)for(let y=6;y<11+(a%4);y++)set(a,y,b,28)});
    arena={x:cx(ax,az),y:6*H,z:cz(az),r:19,kind:'squid'};spawn=[cx(M,M+34),13,cz(M+34)];
  }else{
    for(let z=0;z<D;z++)for(let x=0;x<W;x++){const i=x+z*W,X=cx(x,z),Z=cz(z),d=Math.hypot(X-RACE.x,Z-RACE.z);if(d>210){hs[i]=3;top[i]=4;continue}
      const a=Math.atan2(Z-RACE.z,X-RACE.x),rr=RACE.r(a),of=RACE.off(X,Z),ao=Math.abs(of),e=(rr+34+10*(fbm(x/11,z/11,3)-.5)-d)/8,rh=SEA+4+Math.round(1.6+1.6*Math.sin(a*2+.8));
      let h=e>0?SEA+1+Math.min(2,e*2)+fbm(x/16,z/16,21)*3*clamp(e-.6)+(of<-14?Math.pow(clamp((-of-14)/50),.8)*fbm(x/20,z/20,31)*20:0):SEA-1+Math.max(-6,e*3);h=mix(rh,h,sm(clamp((ao-8)/9)));hs[i]=clamp(Math.round(h),3,36);top[i]=ao<16||h>SEA+2?1:4}
    fill();
    for(let z=560;z<976;z++)for(let x=560;x<976;x++){const X=cx(x,z),Z=cz(z),of=RACE.off(X,Z),ao=Math.abs(of);if(ao>7)continue;const a=Math.atan2(Z-RACE.z,X-RACE.x),i=x+z*W,h=hs[i]-1,s=a*RACE.r(a);let c=ao<RACE.half?29:ao<6.5?((s/2.6|0)&1)?15:13:0;
      if(c===29&&Math.abs(s)<1.9)c=((Math.floor(of/1.3)+Math.floor(s/1.3))&1)?28:29;else if(c===29&&ao<.55&&((s/3|0)&1))c=28;
      // glowing pads push the car
      if(c===29)for(const p of[.9,2.1,-2.5,-1.1])if(Math.abs(a-p)*RACE.r(a)<2.4&&Math.abs(of-(p>0?2.2:-2.2))<1.9)c=26;if(c)set(x,h,z,c)}
    for(const l of[-7.4,7.4]){const[X,Z]=RACE.at(0,l),[x,z]=toCell(X,Z);for(let y=0;y<7;y++)set(x,hs[x+z*W]+y,z,15);set(x,hs[x+z*W]+7,z,12)}
    {const[A,B2]=[RACE.at(0,-7.4),RACE.at(0,7.4)],h=hs[toCell(...RACE.at(0))[0]+toCell(...RACE.at(0))[1]*W]+6;for(let i=0;i<=40;i++){const[x,z]=toCell(mix(A[0],B2[0],i/40),mix(A[1],B2[1],i/40));set(x,h,z,(i/3|0)&1?13:15);set(x,h+1,z,(i/3|0)&1?15:13)}}
    for(let i=0;i<46;i++){const a=i/46*6.283,l=(i&1?1:-1)*8.2,[X,Z]=RACE.at(a,l),[x,z]=toCell(X,Z);post(x,z,3,10,12)}
    for(let i=0,t=0;i<900&&t<230;i++){const a=q0(i+60)*6.283,d=q0(i+1700)*140,X=RACE.x+Math.cos(a)*d,Z=RACE.z+Math.sin(a)*d,[x,z]=toCell(X,Z);if(Math.abs(RACE.off(X,Z))<12||hs[x+z*W]<SEA+3)continue;tree(x,z,7+i%3,4+i%3);t++}
    for(let i=0;i<700;i++){const a=q0(i+80)*6.283,d=q0(i+2700)*140,X=RACE.x+Math.cos(a)*d,Z=RACE.z+Math.sin(a)*d,[x,z]=toCell(X,Z),h=hs[x+z*W];if(Math.abs(RACE.off(X,Z))>8.5&&get(x,h-1,z)===1&&!get(x,h,z))decor.push([x,h,z,i%3?0:1])}
    const[X,Z]=RACE.at(-.06,10),[x,z]=toCell(X,Z);spawn=[cx(x,z),hs[x+z*W]*H,cz(z)];
    {const[X,Z]=RACE.at(-.16,13),[x,z]=toCell(X,Z),h=hs[x+z*W];disc(x,z,3,(a,b)=>{for(let y=Math.min(h,hs[a+b*W]);y<h;y++)set(a,y,b,28);for(let y=h;y<h+9;y++)set(a,y,b,0);set(a,h-1,b,28)});for(const d of[-2,2])for(let y=0;y<4;y++)set(x+d,h+y,z,28);for(let i=-2;i<3;i++)set(x+i,h+4,z,28);set(x,h+5,z,12);portals.push({x:cx(x,z),y:h*H,z:cz(z),to:0})}
  }
  seed=s;lands();
}
function retop(i){let y=HT-1;while(y>0&&!cells[i+y*N])y--;tops[i]=y+1}
function allTops(){tops.fill(1);for(let y=1;y<HT;y++){const o=y*N;for(let i=0;i<N;i++)if(cells[o+i])tops[i]=y+1}}
// ---------- Painted surfaces ----------
const T=256,AT=8,atlas=document.createElement('canvas');atlas.width=atlas.height=T*AT;
function paint(){
  const g=atlas.getContext('2d');let s0=1;
  const rr=()=>{s0=(s0*16807)%2147483647;return s0/2147483647};
  const hex=(x,y,R,o=0)=>{g.beginPath();for(let i=0;i<6;i++){const a=(60*i-30+o)*Math.PI/180;g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}g.closePath()};
  const fill=c=>{g.fillStyle=c;g.fillRect(0,0,T,T)};
  const dabs=(n,cs,w,h,a=.5)=>{for(let i=0;i<n;i++){g.globalAlpha=a*(.5+rr()*.5);g.fillStyle=cs[rr()*cs.length|0];g.beginPath();g.ellipse(rr()*T,rr()*T,w*(.5+rr()),h*(.5+rr()),rr()*3,0,7);g.fill()}g.globalAlpha=1};
  const facets=(cs,n)=>{for(let i=0;i<n;i++){const x=rr()*T,y=rr()*T,k=18+rr()*34;g.globalAlpha=.55;g.fillStyle=cs[rr()*cs.length|0];g.beginPath();for(let j=0;j<5;j++)g.lineTo(x+Math.cos(j*1.257+rr()*.7)*k,y+Math.sin(j*1.257+rr()*.7)*k*.7);g.fill()}g.globalAlpha=1};
  const comb=(c,l,k)=>{fill(l);let row=0;for(let y=-k;y<T+k*2;y+=k*1.5,row++)for(let x=-k;x<T+k*2;x+=k*1.732){g.globalAlpha=.8+rr()*.2;g.fillStyle=c[rr()*c.length|0];hex(x+(row&1)*k*.866,y,k*.86);g.fill()}g.globalAlpha=1};
  const petals=cs=>{fill(cs[0]);for(let i=0;i<170;i++){const x=rr()*T,y=rr()*T,k=13+rr()*13;g.save();g.translate(x,y);g.rotate(rr()*6.3);g.fillStyle=cs[1+(rr()*(cs.length-1)|0)];g.beginPath();g.moveTo(0,k);g.bezierCurveTo(-k,0,-k*.6,-k,0,-k*.7);g.bezierCurveTo(k*.6,-k,k,0,0,k);g.fill();g.restore()}};
  const soil=()=>{fill('#8a5570');dabs(90,['#7a4863','#9c6680','#6d3f59'],16,10);dabs(26,['#c08fa0'],5,4,.8)};
  const stone=()=>{fill('#7f86b8');facets(['#8e96c8','#727aad','#9aa3d2','#6a71a3'],46)};
  const rim=(l='#ffffff',a=.22)=>{g.globalAlpha=a;g.strokeStyle=l;g.lineWidth=9;hex(128,128,100);g.stroke();g.globalAlpha=1};
  const edge=(a=.25)=>{g.globalAlpha=a;g.fillStyle='#fff';g.fillRect(0,28,T,9);g.fillStyle='#2b1640';g.globalAlpha=a*.7;g.fillRect(0,219,T,9);g.fillRect(24,0,7,T);g.fillRect(225,0,7,T);g.globalAlpha=1};
  const planks=()=>{fill('#e2a566');for(let i=0;i<5;i++){g.fillStyle=['#e8b076','#d99a5a','#e4a868'][i%3];g.fillRect(0,i*52,T,49);g.fillStyle='#b87742';g.fillRect(0,i*52+49,T,3);dabs(5,['#c98a4e'],30,2,.4)}};
  const bush=b=>{petals(['#1f8f7d','#2aa58d','#38b89a','#1c7f74']);if(b)for(let i=0;i<13;i++){const x=20+rr()*216,y=20+rr()*216;g.fillStyle='#c81e5a';g.beginPath();g.arc(x,y,13,0,7);g.fill();g.fillStyle='#ff7ea5';g.beginPath();g.arc(x-4,y-4,4,0,7);g.fill()}};
  const P={
    1:[()=>{fill('#4fbf93');dabs(210,['#63d0a3','#41ad84','#7bdcae','#3a9f7d'],5,17,.7);rim('#d8ffe0',.28)},()=>{soil();g.fillStyle='#4fbf93';g.fillRect(0,0,T,56);for(let i=0;i<9;i++){g.beginPath();g.ellipse(i*32,56,18,16+rr()*22,0,0,7);g.fill()}g.fillStyle='#7bdcae';g.fillRect(0,28,T,10)}],
    2:[()=>{soil();rim()},()=>{soil();edge(.15)}],
    3:[()=>{stone();rim()},()=>{stone();edge()}],
    4:[()=>{fill('#ffd9a0');for(let i=0;i<11;i++){g.strokeStyle=i%2?'#ffe6bd':'#f3c587';g.lineWidth=6;g.beginPath();for(let x=0;x<=T;x+=16)g.lineTo(x,i*26+Math.sin(x/28+i)*8);g.stroke()}rim('#fff',.3)},()=>{fill('#f7cd93');dabs(80,['#ffe0b0','#ecbc7e'],26,5);edge(.18)}],
    5:[()=>{fill('#9a5b52');for(let i=0;i<6;i++){g.fillStyle=i%2?'#f0c39a':'#e3a97f';hex(128,128,96-i*16);g.fill()}},()=>{fill('#8e4f50');for(let i=0;i<22;i++){g.fillStyle=['#a5605b','#7b4247','#b87067'][i%3];g.fillRect(i*12+rr()*4,0,4+rr()*4,T)}dabs(3,['#6b373e'],8,18,.9)}],
    6:[()=>{planks();rim()},()=>{planks();edge(.18)}],
    7:[()=>petals(['#e8577f','#ff86a4','#ff9db4','#f56c90','#ffb9c6']),0],
    8:[()=>petals(['#ee9a22','#ffc04a','#ffd36e','#f9ad33','#ffe292']),0],
    9:[()=>petals(['#7b55c7','#a17be6','#b793f2','#8f68d8','#cbb0fa']),0],
    10:[()=>{comb(['#f0875c','#e87850','#f69a70'],'#fbd9b4',30);rim()},()=>{comb(['#f0875c','#e87850','#f69a70'],'#fbd9b4',30);edge(.15)}],
    11:[()=>{g.fillStyle='rgba(170,240,245,.22)';g.fillRect(0,0,T,T);g.strokeStyle='rgba(240,255,255,.9)';g.lineWidth=14;hex(128,128,97);g.stroke()},()=>{g.fillStyle='rgba(170,240,245,.2)';g.fillRect(0,0,T,T);g.strokeStyle='rgba(240,255,255,.85)';g.lineWidth=12;g.strokeRect(32,32,192,192);g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(70,190);g.lineTo(150,60);g.lineTo(175,60);g.lineTo(95,190);g.fill()}],
    12:[()=>{fill('#ffcf5a');g.fillStyle='#fff3bf';hex(128,128,60);g.fill();g.strokeStyle='#b0503c';g.lineWidth=22;hex(128,128,98);g.stroke()},()=>{const l=g.createRadialGradient(128,128,10,128,128,140);l.addColorStop(0,'#fffbe0');l.addColorStop(1,'#ffb52e');g.fillStyle=l;g.fillRect(0,0,T,T);g.fillStyle='#b0503c';g.fillRect(0,0,T,50);g.fillRect(0,206,T,50);g.fillRect(24,0,14,T);g.fillRect(218,0,14,T)}],
    13:[()=>{fill('#fff1e4');dabs(50,['#ffffff','#f3dfd2'],26,14);rim('#d9b8b0',.35)},()=>{fill('#fbeadc');dabs(50,['#ffffff','#f0d9cc'],26,14);edge(.12)}],
    14:[()=>{comb(['#2b8fd0','#3aa2de','#2380c0'],'#bfeaf5',38)},()=>{comb(['#2b8fd0','#3aa2de','#2380c0'],'#bfeaf5',38);edge(.12)}],
    15:[()=>{comb(['#d8414f','#e85562','#c93645'],'#ffd0c0',38)},()=>{comb(['#d8414f','#e85562','#c93645'],'#ffd0c0',38);edge(.12)}],
    16:[()=>{fill('#fbf8ff');dabs(50,['#ffffff','#e6e0fa'],22,14);rim('#cfc6f0',.4)},()=>{fill('#efeafc');dabs(40,['#ffffff','#dcd4f5'],24,12)}],
    17:[()=>{stone();for(let i=0;i<8;i++){const x=40+rr()*176,y=40+rr()*176;g.fillStyle='#c9650f';hex(x,y,20,15);g.fill();g.fillStyle='#ffab2e';hex(x-2,y-3,14,15);g.fill();g.fillStyle='#ffe59a';hex(x-5,y-6,5);g.fill()}},0],
    18:[()=>{stone();for(let i=0;i<8;i++){const x=40+rr()*176,y=40+rr()*170,k=18+rr()*12;g.fillStyle='#0fa3b8';g.beginPath();g.moveTo(x,y-k*1.4);g.lineTo(x+k*.7,y);g.lineTo(x,y+k);g.lineTo(x-k*.7,y);g.fill();g.fillStyle='#9ff5f2';g.beginPath();g.moveTo(x,y-k*1.4);g.lineTo(x,y+k);g.lineTo(x-k*.7,y);g.fill()}},0],
    19:[()=>bush(1),0],20:[()=>bush(0),0],
    21:[()=>{planks();g.fillStyle='#17a398';hex(128,128,84);g.fill();g.strokeStyle='#fff4e6';g.lineWidth=8;hex(128,128,60);g.stroke();g.fillStyle='#fff4e6';g.fillRect(90,120,76,14);g.fillRect(150,104,22,46)},()=>{planks();g.fillStyle='#17a398';g.fillRect(0,0,T,66);g.fillStyle='#8e4f50';g.fillRect(24,66,26,190);g.fillRect(206,66,26,190)}],
    22:[()=>{stone();g.fillStyle='#4a1f33';hex(128,128,78);g.fill();for(let i=0;i<9;i++){g.fillStyle=['#ff7a2f','#ffc93c','#fff0a8'][i%3];g.beginPath();g.arc(85+rr()*86,85+rr()*86,16-i,0,7);g.fill()}},()=>{stone();g.fillStyle='#4a1f33';g.beginPath();g.moveTo(66,228);g.lineTo(66,140);g.arc(128,140,62,Math.PI,0);g.lineTo(190,228);g.fill();[['#ff7a2f',48],['#ffc93c',32],['#fff0a8',16]].forEach(([c,k])=>{g.fillStyle=c;g.beginPath();g.moveTo(128,226-k*2.4);g.quadraticCurveTo(128+k*1.5,226-k*.5,128,226);g.quadraticCurveTo(128-k*1.5,226-k*.5,128,226-k*2.4);g.fill()})}],
    23:[()=>{petals(['#ff86a4','#ffb9c6','#ffd3da','#ff9db4']);g.fillStyle='#fff4e6';hex(128,128,52);g.fill();g.strokeStyle='#c98a4e';g.lineWidth=22;hex(128,128,96);g.stroke()},()=>{fill('#c98a4e');for(let i=0;i<34;i++){g.strokeStyle=['#e2a566','#a96d38','#d99a5a'][i%3];g.lineWidth=7;g.beginPath();g.moveTo(-10,i*9);g.quadraticCurveTo(128,i*9+rr()*50-25,266,i*9+rr()*20-10);g.stroke()}}],
    24:[()=>{fill('#4b4470');facets(['#574f80','#3f3961'],40)},0],
    25:[()=>{fill('#8c4a4a');dabs(90,['#9d5750','#7a3d44','#b0685a'],20,11);rim('#ffb08a',.25)},()=>{fill('#75383f');dabs(60,['#8c4a4a','#632d38'],24,9);edge(.12)}],
    26:[()=>{fill('#5a2130');for(let i=0;i<26;i++){g.fillStyle=['#ff7a2f','#ffb03c','#ff5a2a'][i%3];hex(rr()*T,rr()*T,14+rr()*16,rr()*60);g.fill()}for(let i=0;i<14;i++){g.fillStyle='#ffe08a';hex(rr()*T,rr()*T,7,rr()*60);g.fill()}},0],
    27:[()=>{fill('#a9e0fb');facets(['#c4ecff','#8fd0f4','#dff6ff'],30);rim('#ffffff',.5)},()=>{fill('#94d2f5');facets(['#b5e5fd','#7cc2ec','#d5f2ff'],30);edge(.3)}],
    28:[()=>{fill('#efe2ff');dabs(30,['#e0ccfa','#fff6ff'],40,8);g.strokeStyle='#ffc94a';g.lineWidth=12;hex(128,128,98);g.stroke();g.lineWidth=6;hex(128,128,44);g.stroke()},()=>{fill('#e2d2f8');dabs(30,['#d2bcf2','#f6ecff'],40,8);g.fillStyle='#ffc94a';g.fillRect(0,34,T,14);g.fillRect(0,206,T,10);edge(.1)}],
    30:[()=>{stone();for(let i=0;i<9;i++){const x=40+rr()*176,y=44+rr()*168;for(let j=0;j<4;j++){g.fillStyle=['#a86a10','#e0a01c','#ffd34d','#fff0a0'][j];g.beginPath();g.ellipse(x-j*2,y-j*2.5,22-j*5,14-j*3.4,rr()*.6-.3,0,7);g.fill()}}},0],
    31:[()=>{stone();for(let i=0;i<7;i++){const x=46+rr()*164,y=46+rr()*164,k=17+rr()*9;const f=(c,p)=>{g.fillStyle=c;g.beginPath();for(const q of p)g.lineTo(x+q[0]*k,y+q[1]*k);g.fill()};f('#3f7fd8',[[-1,-.35],[-.5,-.9],[.5,-.9],[1,-.35],[0,1.1]]);f('#a9d8ff',[[-1,-.35],[-.5,-.9],[0,-.35],[0,1.1]]);f('#ffffff',[[-.5,-.9],[.5,-.9],[0,-.35]])}},0],
    32:[()=>{fill('#1d1430');facets(['#2a1d44','#140d24','#352554'],44);for(let i=0;i<5;i++){const x=52+rr()*152,y=52+rr()*152,k=30+rr()*14;const l=g.createRadialGradient(x,y,1,x,y,k*1.3);l.addColorStop(0,'rgba(125,255,203,.75)');l.addColorStop(1,'rgba(255,122,224,0)');g.fillStyle=l;g.fillRect(x-k*1.4,y-k*1.4,k*2.8,k*2.8);for(const [c,m] of[['#ff7ae0',1],['#7dffcb',.72],['#ffffff',.38]]){g.fillStyle=c;g.beginPath();for(let j=0;j<12;j++){const a=j*Math.PI/6+i,q=k*m*(j%2?.32:1);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}}},0],
    29:[()=>{fill('#3d2f5c');facets(['#4a3a6e','#32264c','#56447e'],44);rim('#b48cff',.25)},()=>{fill('#3a2c57');facets(['#4a3a6e','#2e2347','#56447e'],44);edge(.14)}]
  };
  for(const id in P)for(let s=0;s<2;s++){const n=id*2+s-2,x=n%AT*T,y=(n/AT|0)*T;s0=id*7919+s*31+5;g.save();g.beginPath();g.rect(x,y,T,T);g.clip();g.translate(x,y);(P[id][s]||P[id][0])();g.restore()}
}
// fine grain so surfaces look like real material up close
function grain(){const g=atlas.getContext('2d'),n=T*AT,d=g.getImageData(0,0,n,n),a=d.data;let q=12345;const big=new Float32Array(64*64);for(let i=0;i<4096;i++){q=(q*16807)%2147483647;big[i]=q/2147483647-.5}
  for(let y=0,i=0;y<n;y++){const by=(y>>3&63)*64,sy=(y>>5&63)*64;for(let x=0;x<n;x++,i+=4){if(a[i+3]<255)continue;q=(q*16807)%2147483647;const f=1+(q/2147483647-.5)*.17+big[by+(x>>3&63)]*.07+big[sy+(x>>5&63)]*.09;a[i]*=f;a[i+1]*=f;a[i+2]*=f}}g.putImageData(d,0,0)}
// ---------- The same sheet painted with natural materials (the "real life" mod). Made once, when it is first needed ----------
let sheets=null;
function realSheet(on){
  const g=atlas.getContext('2d'),n=T*AT;if(!sheets){if(!on)return;const keep=document.createElement('canvas');keep.width=keep.height=n;keep.getContext('2d').drawImage(atlas,0,0);sheets={keep,real:null}}
  if(on&&!sheets.real){const c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d');q.drawImage(sheets.keep,0,0);paintReal(q);sheets.real=c}
  g.clearRect(0,0,n,n);g.drawImage(on?sheets.real:sheets.keep,0,0);
}
function paintReal(g){
  let q0=77;const rr=()=>{q0=(q0*16807)%2147483647;return q0/2147483647};
  // noise that repeats at the edge of a tile
  const NS=64,tab=new Float32Array(NS*NS);for(let i=0;i<tab.length;i++)tab[i]=rr();
  const vn=(x,y,k)=>{const a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b),h=(i,j)=>tab[((j%k+k)%k)*NS+((i%k+k)%k)];return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v)};
  const fb=(x,y,k)=>vn(x/T*k,y/T*k,k)*.5+vn(x/T*k*2,y/T*k*2,Math.min(NS,k*2))*.3+vn(x/T*k*4%NS,y/T*k*4%NS,NS)*.2;
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const px=f=>{const d=g.createImageData(T,T),a=d.data;for(let y=0,i=0;y<T;y++)for(let x=0;x<T;x++,i+=4){const c=f(x,y),e=(rr()-.5)*16;a[i]=c[0]+e;a[i+1]=c[1]+e;a[i+2]=c[2]+e;a[i+3]=255}return d};
  const ramp=(l,h,f)=>{const a=rgb(l),b=rgb(h);return(x,y)=>{const t=clamp(f(x,y));return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}};
  let X=0,Y=0;const put=d=>g.putImageData(d,X,Y);
  const ell=(c,x,y,a,b,r=0,al=1)=>{g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill();g.globalAlpha=1};
  const soil=()=>{put(px(ramp('#3f2d1e','#8a6a48',(x,y)=>fb(x,y,8)*1.25-.12)));for(let i=0;i<46;i++){const x=rr()*T,y=rr()*T,k=2+rr()*5;ell('#2c1f14',x+1,y+2,k,k*.7,0,.6);ell(['#8f8372','#7a6a55','#a39682'][i%3],x,y,k,k*.7,rr()*3)}};
  const rock=(l='#4f4e4c',h='#aaa7a0')=>{put(px(ramp(l,h,(x,y)=>{const f=fb(x,y,4),r=Math.abs(fb(x+90,y+40,6)-.5);return f*1.1-.05-(r<.018?.3:0)+(fb(x,y,24)-.5)*.35})))};
  const blades=(n,y0,y1,cs)=>{g.lineCap='round';for(let i=0;i<n;i++){const x=rr()*T,y=y0+rr()*(y1-y0),l=7+rr()*13,a=(rr()-.5)*1.7-Math.PI/2;g.strokeStyle=cs[rr()*cs.length|0];g.globalAlpha=.45+rr()*.5;g.lineWidth=1.2+rr()*1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}g.globalAlpha=1};
  const GR=['#3a5024','#4a642e','#5d7a3a','#748b4a','#8b9a5a','#324620'];
  const leaves=(d,cs)=>()=>{put(px(ramp(d,cs[0],(x,y)=>fb(x,y,10)*.9)));for(let i=0;i<620;i++){const x=rr()*T,y=rr()*T,k=5+rr()*7,r=rr()*6.3,u=i/620;g.save();g.translate(x,y);g.rotate(r);g.globalAlpha=.9;g.fillStyle=cs[Math.min(cs.length-1,(u*cs.length*.8+rr()*1.4)|0)];g.beginPath();g.moveTo(-k,0);g.quadraticCurveTo(0,-k*.75,k,0);g.quadraticCurveTo(0,k*.75,-k,0);g.fill();g.globalAlpha=.35;g.strokeStyle='#1c2b10';g.lineWidth=.8;g.beginPath();g.moveTo(-k,0);g.lineTo(k,0);g.stroke();g.restore()}g.globalAlpha=1};
  const wood=()=>{put(px((x,y)=>{const b=Math.floor(y/51.2),e=y%51.2,v=fb(x*.35+b*70,y*3,8),t=clamp(.25+v*.6+(b%3)*.07),k=e<2.5?.42:1;return[mix(112,190,t)*k,mix(76,142,t)*k,mix(44,92,t)*k]}));for(let i=0;i<5;i++)ell('#4a2f1a',rr()*T,26+i*51,7,4,0,.55)};
  const ore=(cs,shine)=>()=>{rock();for(let i=0;i<15;i++){const x=24+rr()*208,y=24+rr()*208,k=7+rr()*11;g.fillStyle='rgba(20,18,16,.5)';g.beginPath();for(let j=0;j<7;j++)g.lineTo(x+1+Math.cos(j*.9)*k*(1.1+rr()*.3),y+2+Math.sin(j*.9)*k*(.9+rr()*.3));g.fill();for(let j=0;j<5;j++){g.fillStyle=cs[j%cs.length];g.beginPath();const a=x+(rr()-.5)*k,b=y+(rr()-.5)*k,m=k*(.35+rr()*.35);for(let q=0;q<5;q++)g.lineTo(a+Math.cos(q*1.26+j)*m*(.7+rr()*.5),b+Math.sin(q*1.26+j)*m*(.7+rr()*.5));g.fill()}if(shine)ell('#ffffff',x-k*.2,y-k*.3,1.8,1.8,0,.95)}};
  const berries=()=>{for(let i=0;i<14;i++){const x=20+rr()*216,y=20+rr()*216;ell('#3d0a18',x+1,y+3,9,9,0,.6);ell('#a5162f',x,y,8.500,8.500);ell('#e88a94',x-3,y-3,2.4,2)}};
  const brick=()=>{put(px(ramp('#8d877c','#b9b2a4',(x,y)=>fb(x,y,16))));for(let r=0;r<8;r++)for(let c=-1;c<4;c++){const x=c*64+(r&1)*32+2,y=r*32+2,t=rr();g.fillStyle=['#8c4230','#9d4c37','#7c3728','#a85a42'][t*4|0];g.fillRect(x,y,60,28);for(let i=0;i<26;i++){g.globalAlpha=.22;g.fillStyle=rr()<.5?'#3d1a10':'#d08a6c';g.fillRect(x+rr()*56,y+rr()*25,2+rr()*4,1.5+rr()*2)}g.globalAlpha=1}};
  const GL=['#2f4d1c','#3f6424','#527a2e','#6a913b','#86a94e'],GD=['#243f18','#31551f','#426b29','#578036'],GY=['#5a6a20','#74832a','#92993a','#a9ab4c'];
  const R1={
    1:[()=>{put(px(ramp('#36481f','#6d7f46',(x,y)=>fb(x,y,7)*1.15-.05)));blades(2600,0,T+12,GR)},()=>{soil();const d=g.createLinearGradient(0,20,0,74);d.addColorStop(0,'#4b6b2a');d.addColorStop(1,'rgba(62,72,34,0)');g.fillStyle=d;g.fillRect(0,0,T,74);blades(1100,18,72,GR)}],
    2:[soil,soil],3:[()=>rock(),()=>rock()],
    4:[()=>{put(px(ramp('#b89a6a','#e6d2a4',(x,y)=>fb(x,y,5)*.7+(Math.sin(y/9+fb(x,y,4)*9)*.5+.5)*.25)))},()=>put(px(ramp('#ad8f60','#dcc597',(x,y)=>fb(x*.4,y*2,8))))],
    5:[()=>put(px((x,y)=>{const r=Math.hypot(x-128,y-128),t=clamp(.5+Math.sin(r/3.6+fb(x,y,6)*5)*.3+(fb(x,y,16)-.5)*.5),k=r>98?.5:1;return[mix(120,196,t)*k,mix(84,152,t)*k,mix(50,102,t)*k]})),()=>put(px((x,y)=>{const v=fb(x*1.0,y*.22,16),r=Math.abs(Math.sin((x+fb(x,y*.4,5)*46)/T*Math.PI*9)),t=clamp(v*.75+r*.42-.12);return[mix(34,122,t),mix(24,94,t),mix(17,70,t)]}))],
    6:[wood,wood],7:[leaves('#1b2c10',GL),0],8:[leaves('#3a3f12',GY),0],9:[leaves('#15260d',GD),0],
    10:[brick,brick],13:[()=>put(px(ramp('#cfc9bd','#f1ede4',(x,y)=>fb(x,y,9)))),0],
    16:[()=>put(px(ramp('#cdd8e6','#ffffff',(x,y)=>fb(x,y,5)*.8+.35))),0],
    17:[ore(['#8a4a0c','#c9771a','#e9a03c','#6b3808']),0],18:[ore(['#1f7f8c','#6fc9d2','#c4f0f2','#2f9aa8'],1),0],19:[()=>{leaves('#172a0e',GL)();berries()},0],20:[leaves('#172a0e',GL),0],
    24:[()=>rock('#1e1d1f','#4b494c'),0],25:[()=>put(px(ramp('#2b2726','#6b625d',(x,y)=>fb(x,y,10)))),0],27:[()=>put(px((x,y)=>{const t=fb(x,y,4),c=Math.abs(fb(x+50,y+9,5)-.5)<.012?40:0;return[mix(128,205,t)+c,mix(176,228,t)+c,mix(208,246,t)+c]})),0],
    28:[()=>put(px((x,y)=>{const v=Math.abs(Math.sin((x+y*.6)/60+fb(x,y,4)*7)),k=v<.09?-46:0,t=fb(x,y,6);return[mix(214,246,t)+k,mix(211,243,t)+k,mix(206,238,t)+k]})),0],29:[()=>rock('#1a1a1c','#55534f'),0],
    30:[ore(['#7d5a12','#d2a22c','#f3cf62','#a87c1c'],1),0],31:[ore(['#7fb3d8','#d8ecf8','#ffffff','#a9cfe8'],1),0]
  };
  for(const id in R1)for(let k=0;k<2;k++){const i=id*2+k-2;X=i%AT*T;Y=(i/AT|0)*T;q0=id*7919+k*31+5;g.save();g.beginPath();g.rect(X,Y,T,T);g.clip();const f=R1[id][k]||R1[id][0];g.translate(X,Y);f();g.restore()}
}
// ---------- Meshing ----------
const CS=16,CO=[];for(let i=0;i<6;i++){const a=(60*i-30)*Math.PI/180;CO.push([Math.cos(a)*R,Math.sin(a)*R,Math.cos(a)*.4,Math.sin(a)*.4])}
const NX=[],NZ=[];for(let i=0;i<6;i++){NX.push(Math.cos(i*Math.PI/3));NZ.push(Math.sin(i*Math.PI/3))}
const isOpen=(n,c)=>!n||MODEL(n)||(n===GLASS&&c!==GLASS);
function pushCell(o,c,px,py,pz,tint,open,ao){ // open(i): 0-5 sides, 6 top, 7 bottom
  const tile=s=>{const n=c*2+s-2;return[(n%AT)/AT,1-((n/AT|0)+1)/AT]};
  const {p,n,u,k,ix}=o;
  if(open(6)){const b=p.length/3,[tu,tv]=tile(0);for(let i=0;i<6;i++){p.push(px+CO[i][0],py+H,pz+CO[i][1]);n.push(0,1,0);u.push(tu+(.5+CO[i][2])/AT,tv+(.5-CO[i][3])/AT);const a=tint*ao(i);k.push(a,a,a)}for(let i=1;i<5;i++)ix.push(b,b+i+1,b+i)}
  if(open(7)){const b=p.length/3,[tu,tv]=tile(1);for(let i=0;i<6;i++){p.push(px+CO[i][0],py,pz+CO[i][1]);n.push(0,-1,0);u.push(tu+(.5+CO[i][2])/AT,tv+(.5-CO[i][3])/AT);const a=tint*.8;k.push(a,a,a)}for(let i=1;i<5;i++)ix.push(b,b+i,b+i+1)}
  for(let i=0;i<6;i++)if(open(i)){
    const b=p.length/3,j=(i+1)%6,[tu,tv]=tile(1),A=CO[i],C=CO[j],lo=tint*ao(6+i);
    p.push(px+A[0],py,pz+A[1],px+C[0],py,pz+C[1],px+C[0],py+H,pz+C[1],px+A[0],py+H,pz+A[1]);
    for(let q=0;q<4;q++)n.push(NX[i],0,NZ[i]);
    u.push(tu+.89/AT,tv+.11/AT,tu+.11/AT,tv+.11/AT,tu+.11/AT,tv+.89/AT,tu+.89/AT,tv+.89/AT);
    k.push(lo,lo,lo,lo,lo,lo,tint,tint,tint,tint,tint,tint);ix.push(b,b+2,b+1,b,b+3,b+2);
  }
}
const blank=()=>({p:[],n:[],u:[],k:[],ix:[]});
function toGeo(o){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(o.k,3));g.setIndex(o.p.length/3>65535?new THREE.Uint32BufferAttribute(o.ix,1):new THREE.Uint16BufferAttribute(o.ix,1));g.computeBoundingSphere();return g}
function meshChunk(qx,qz){
  const out=[blank(),blank(),blank()];
  for(let z=qz*CS;z<qz*CS+CS;z++)for(let x=qx*CS;x<qx*CS+CS;x++){
    const h=tops[x+z*W],ns=z&1?ODD:EVEN;
    for(let y=1;y<h;y++){
      const c=cells[x+z*W+y*N];if(!c||MODEL(c))continue;
      let any=0,f=0;
      for(let i=0;i<6;i++)if(isOpen(get(x+ns[i][0],y,z+ns[i][1]),c)){f|=1<<i;any=1}
      if(isOpen(get(x,y+1,z),c)){f|=64;any=1}if(isOpen(get(x,y-1,z),c)){f|=128;any=1}
      if(!any)continue;
      const glow=GLOW[c],tint=glow?1:.9+hash(x,z,y)*.1;
      pushCell(out[c===GLASS?1:glow?2:0],c,cx(x,z),y*H,cz(z),tint,i=>f>>i&1,i=>{
        if(glow)return 1;
        if(i<6){const a=ns[(i+5)%6],b=ns[i],s=(get(x+a[0],y+1,z+a[1])?1:0)+(get(x+b[0],y+1,z+b[1])?1:0);return s===2?.6:s?.77:1}
        const a=ns[i-6];return get(x+a[0],y-1,z+a[1])?.7:.92});
    }
  }
  return out;
}
