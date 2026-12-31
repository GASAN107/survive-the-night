'use strict';
// ---------- World data: six-sided cells in odd-row offset coordinates ----------
const W=288,D=288,OFF=64,HT=48,N=W*D,R=.65,H=.75,SX=R*Math.sqrt(3),SZ=R*1.5,SEA=10,SEAY=SEA*H-.16;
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
{n:'عشب',t:.6},{n:'تراب',t:.6},{n:'حجر',t:3.6,k:'pick',need:1},{n:'رمل',t:.5},{n:'جذع',t:1.7,k:'axe'},{n:'ألواح',t:1.3,k:'axe'},
{n:'بتلات وردية',t:.3},{n:'بتلات ذهبية',t:.3},{n:'بتلات بنفسجية',t:.3},{n:'طوب الخلية',t:2.6,k:'pick',need:1},{n:'زجاج',t:.4},{n:'فانوس',t:.4},
{n:'جص أبيض',t:1.8,k:'pick'},{n:'بلاط أزرق',t:2.2,k:'pick'},{n:'بلاط أحمر',t:2.2,k:'pick'},{n:'ثلج',t:.5},
{n:'صخر العنبر',t:4.2,k:'pick',need:1,d:'amber'},{n:'صخر البلّور',t:5.5,k:'pick',need:2,d:'crystal'},
{n:'شجيرة توت',t:.4},{n:'شجيرة',t:.4},{n:'طاولة الصنع',t:1.4,k:'axe'},{n:'موقد',t:1.6,k:'pick'},{n:'سرير',t:.8},{n:'قاع',t:1e9},{n:'رماد',t:.7},{n:'صخر متوهج',t:2.4,k:'pick',need:1},{n:'جليد',t:1.2,k:'pick'},{n:'رخام الرياح',t:2.4,k:'pick',need:1},{n:'صخر أسود',t:3,k:'pick',need:1},{n:'خام الذهب',t:5,k:'pick',need:2,d:'gold'},{n:'خام الألماس',t:7,k:'pick',need:3,d:'diamond'},{n:'خام المعدن الأسطوري',t:16,k:'pick',need:5,d:'star'},...Array.from({length:6},()=>({n:'باب',t:1.3,k:'axe'})),{n:'صندوق',t:1.6,k:'axe'},{n:'زهرة الضوء',t:3,k:'pick'}];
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
const PAL={4:{t:[4,15,4],s:10,r:3,f:[15,13],p:13,c:12,g:[13,15]},5:{t:[25,10,4],s:10,r:29,f:[14,10],p:10,c:26,g:[10,26]},6:{t:[4,14,4],s:13,r:3,f:[14,13],p:14,c:12,g:[14,13]},7:{t:[2,3,4],s:2,r:3,f:[10,2],p:3,c:18,g:[3,2]},8:{t:[1,1,4],s:2,r:3,f:[6,5],p:5,c:12,g:[5,6]}};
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
  arena={x:cx(X,Z),y:ah*H,z:cz(Z),r:AR*.98,kind:['','black','yeti','dragon','pieces','smith','boxer','titan','spool'][wd]};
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
function retop(i){let y=HT-1;while(y>0&&!cells[i+y*N])y--;tops[i]=y+1}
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
