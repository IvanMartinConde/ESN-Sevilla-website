/**
 * @file
 * La maqueta de España (images/mapa/espana*.webp). No se usa en la web: solo
 * espana.html, para rehacer la imagen. Usa el motor de ciudad.js y cambia la
 * escena de Sevilla por esta. Los objetos azules son «puntos»: lon y lat dicen
 * dónde van, y «k» cuál es (en F, más abajo).
 */
/* global hacer */
function escena() {
const ES=1.75,LL=(lon,lat)=>[(44.15-lat)*ES,(lon+10.35)*.766*ES],pol=a=>a.map(([a,b])=>LL(a,b));
const AG='#86c9ea',TI='#fbe6c8',LA='#efc590',BL='#fff6e8',TE='#e8996b',G1='#f2b56b',G2='#f7c988',G3='#d98f4e',PE='#f0986a',V='#c97f4a';
const Hs=LL(4.75,0)[1],Ls=LL(0,35.6)[0];
const red=(X,Y,r,a0)=>Array.from({length:9},(_,i)=>{const a=a0+i/8*1.5708;return [X+Math.cos(a)*r,Y+Math.sin(a)*r]});
ext([...red(.7,.7,.7,3.1416),...red(Ls-.7,.7,.7,4.7124),...red(Ls-.7,Hs-.7,.7,0),...red(.7,Hs-.7,.7,1.5708)],-1.15,-.32,AG,'#9ad4f0');
const FR=[[-1.79,43.38],[-1.4,43.05],[-.7,42.9],[0,42.7],[.7,42.85],[1.4,42.6],[1.75,42.5],[2.4,42.35],[3.17,42.43]];
const PT=[[-7.4,37.18],[-7.5,37.55],[-7,38.1],[-7.25,38.6],[-7,39],[-7.4,39.55],[-6.95,39.7],[-6.85,40.3],[-6.8,41],[-6.3,41.5],[-6.6,41.95],[-7.2,41.85],[-8.15,41.85],[-8.87,41.88]];
const COSTA=[[3.32,42.32],[3.1,42.1],[3.2,41.87],[2.8,41.65],[2.2,41.35],[1.5,41.18],[1.05,41.05],[.88,40.7],[.5,40.5],[0,39.95],[-.32,39.45],[-.15,38.95],[.23,38.74],[-.4,38.4],[-.5,38.2],[-.7,37.9],[-.72,37.62],[-1.4,37.55],[-1.85,37.2],[-2.2,36.73],[-2.8,36.7],[-3.6,36.72],[-4.4,36.7],[-5,36.45],[-5.35,36.12],[-5.6,36.01],[-6.05,36.2],[-6.35,36.6],[-6.4,36.85],[-6.9,37.15]];
const GAL=[[-8.85,42.3],[-9,42.6],[-9.27,42.9],[-8.9,43.25],[-8.35,43.4],[-8.2,43.65],[-7.7,43.79],[-7,43.55],[-6.2,43.58],[-5.85,43.66],[-5.2,43.5],[-4.5,43.4],[-3.8,43.49],[-3,43.4],[-2.75,43.45],[-2.2,43.32]];
const SP=pol([...FR,...COSTA,...PT,...GAL]); ext(SP,-.6,0,LA,TI);
const dentro=(p,x,y)=>{let c=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c^=1});return c};
ext(pol([...PT,[-8.65,41.15],[-8.85,40.2],[-9.35,39.4],[-9.5,38.75],[-9.2,38.45],[-8.8,38.4],[-8.8,37.9],[-9,37.02],[-8,37]]),-.6,-.16,'#ead9c2','#f4e8d6');
{const f=pol([...FR.slice().reverse(),[-1.5,43.9]]);f.push([0.01,LL(-1.3,0)[1]],...red(.71,Hs-.71,.7,1.5708).reverse(),LL(4.7,43.4),LL(3.9,43.42),LL(3.1,43.1));ext(f,-.6,-.16,'#ead9c2','#f4e8d6')}
for(const [a,b,r,e] of [[2.95,39.62,.62,.72],[4.05,39.95,.3,.6],[1.43,38.98,.3,.75]]){const [X,Y]=LL(a,b);ext(circ(X,Y,r,11,e,.5),-.6,0,LA,TI)}
{const [x0,y0]=LL(-10.05,36.62),[x1,y1]=LL(-7.15,35.72);for(const [a,b,w,d] of [[x0,(y0+y1)/2,.03,y1-y0],[(x0+x1)/2,y1,x1-x0,.03]])caja(a,b,w,d,-.32,-.3,'#ffffff');for(const [a,b,r,e] of [[-9.8,36.15,.13,.8],[-9.75,35.85,.1,1],[-9.45,36.0,.13,1],[-9.1,36.1,.25,.7],[-8.65,35.95,.2,1],[-8.1,36.12,.27,.55],[-7.75,36.4,.17,.6]]){const [X,Y]=LL(a,b);ext(circ(X,Y,r,9,e,.7),-.5,-.08,LA,TI)}}
// ---------- piezas de perfil: [a lo largo, alto], con grosor ----------
const O2=g=>[Math.cos(g),Math.sin(g)];
function cara(pts,c,out){const u=pts[1].map((v,i)=>v-pts[0][i]),v=pts[2].map((q,i)=>q-pts[0][i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const p=n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0?[...pts].reverse():pts;for(let i=1;i<p.length-1;i++)tri(p[0],p[i],p[i+1],c)}
function perfil(X,Y,g,p,a,c,h0=0,v0=0){c=lin(c);if(area(p)<0)p=[...p].reverse();const [dx,dy]=O2(g),nx=-dy,ny=dx,Q=(u,h,v)=>W(X+dx*u+nx*(v+v0),Y+dy*u+ny*(v+v0),h+h0),vec=(u,h,v)=>{const A=Q(u,h,v),B=Q(0,0,0);return A.map((q,i)=>q-B[i]+(i==1?0:0))};const cero=Q(0,0,-v0);const dir=(u,h,v)=>{const A=W(X+dx*u+nx*v,Y+dy*u+ny*v,h),B=W(X,Y,0);return A.map((q,i)=>q-B[i])};
 for(const t of orejas(p))for(const s of [-1,1])cara(t.map(([u,h])=>Q(u,h,s*a/2)),c,dir(0,0,s));p.forEach((q,i)=>{const r=p[(i+1)%p.length];cara([Q(q[0],q[1],-a/2),Q(r[0],r[1],-a/2),Q(r[0],r[1],a/2),Q(q[0],q[1],a/2)],c,dir(r[1]-q[1],-(r[0]-q[0]),0))})}
const rueda=(X,Y,g,u,v,r)=>{const c=Array.from({length:12},(_,i)=>[u+Math.cos(i/12*6.283)*r,r+Math.sin(i/12*6.283)*r]);perfil(X,Y,g,c,.07,'#2a2c55',0,v);perfil(X,Y,g,c.map(([a,b])=>[u+(a-u)*.45,r+(b-r)*.45]),.085,'#f3f4ff',0,v)};
const rp=(u0,u1,h0,h1)=>[[u0,h0],[u1,h0],[u1,h1],[u0,h1]];
function tronco(X,Y,r0,r1,y0,y1,c,n=20){c=lin(c);const a=circ(X,Y,r0,n),b=circ(X,Y,r1,n);a.forEach((p,i)=>{const j=(i+1)%n;quad(W(...p,y0),W(...a[j],y0),W(...b[j],y1),W(...b[i],y1),c)})}
const AZ='#3b41b5',AZ2='#5a61d6',CL='#c9ecfb',AM='#ffd98a',E=1.5708;
const libre=[],res=(X,Y,r)=>libre.push([X,Y,r]);
// carreteras
const via=(a,an=.2,c='#fffaf0',h=.02)=>{const p=pol(a);for(let i=0;i<p.length-1;i++){const [A,B]=[p[i],p[i+1]],l=Math.hypot(B[0]-A[0],B[1]-A[1]),g=Math.atan2(B[1]-A[1],B[0]-A[0]);ext(rec((A[0]+B[0])/2,(A[1]+B[1])/2,l+an*.8,an,g),0,h,c);for(let k=0;k<=l;k+=.35)libre.push([A[0]+(B[0]-A[0])*k/l,A[1]+(B[1]-A[1])*k/l,.22])}};
const MAD=[-3.7,40.42];
via([MAD,[-4.7,41.6],[-5.6,42.5],[-7.2,42.8],[-8.4,43.2]]);via([MAD,[-3.6,41.6],[-3.6,42.4],[-3,43.2]]);via([MAD,[-3.5,39.2],[-3.8,38.2],[-4.8,37.85],[-5.9,37.4],[-6.2,36.7]]);via([MAD,[-2.2,39.7],[-1.2,39.5],[-.5,39.45]]);via([MAD,[-5.2,39.8],[-6.3,39.0],[-7,38.9]]);via([[-.5,39.45],[-.2,40.1],[.7,40.95],[2,41.5]]);via([[-.7,39.3],[-1.1,38.2],[-2.5,37.4],[-3.6,37.2],[-4.5,36.85]]);
{const r=[[-3.5,40.6],[-1.9,41.3],[-.9,41.65],[.6,41.6],[1.9,41.55]];via(r,.17,'#c9a77e',.03);}
// ---------- Monumentos ----------
const pon=(lon,lat,r,f)=>{const [X,Y]=LL(lon,lat);res(X,Y,r);f(X,Y)};
pon(-5.98,37.5,.6,(X,Y)=>{Y-=.1;caja(X,Y,.26,.26,0,1.05,G1,G2);for(const k of [.25,.5,.75])caja(X+.133,Y,.01,.06,k,k+.14,BL);caja(X,Y,.32,.32,1.05,1.1,G2);caja(X,Y,.2,.2,1.1,1.32,G1,G2);cupula(X,Y,.08,1.32,.12,G3,10);caja(X+.02,Y+.5,.4,.6,0,.3,G2,'#fbd9a4');cupula(X,Y+.5,.13,.3,.15,G1,12)});
pon(2.1,41.62,.6,(X,Y)=>{caja(X,Y,.4,.62,0,.45,'#eebd8a','#f7d3a8');for(const [a,b,h] of [[.18,-.24,1.0],[.18,-.09,1.2],[.18,.09,1.2],[.18,.24,1.0],[-.12,-.15,.95],[-.12,.15,.95],[0,0,1.6]]){cil(X+a,Y+b,.07,0,h*.62,'#e3a870',0,9);punta(circ(X+a,Y+b,.07,9),h*.62,h,'#e3a870',X+a,Y+b);bola(X+a,Y+b,.03,h,AM)}});
pon(-3.7,40.42,.75,(X,Y)=>{for(const [u,h] of [[-.42,.42],[-.22,.55],[0,.55],[.22,.55],[.42,.42]])caja(X,Y+u,.2,.09,0,h,'#f3d6b0');caja(X,Y,.24,1.0,.42,.55,'#f7e0c0','#fbeed8');caja(X,Y,.24,.56,.55,.7,'#f3d6b0','#fbeed8');for(const [a,b,h] of [[-.55,-.35,.8],[-.6,.1,1.15],[-.5,.4,.9]])caja(X+a,Y+b,.2,.2,0,h,BL,PE)});
pon(-4.25,41.05,.55,(X,Y)=>{for(let i=-3;i<=3;i++)caja(X,Y+i*.17,.1,.05,0,.5,'#e6b581');caja(X,Y,.11,1.12,.32,.36,'#e6b581');caja(X,Y,.12,1.14,.5,.58,'#eec493','#f7dcb8')});
for(const [a,b] of [[-3.15,39.15],[-2.75,39.3],[-2.95,38.85]])pon(a,b,.3,(X,Y)=>{tronco(X,Y,.15,.12,0,.42,'#ffffff',12);punta(circ(X,Y,.15,12),.42,.6,'#7f6bb0',X,Y);for(const k of [.6,2.17,3.74,5.31])barra([X+.17,Y,.42],[X+.17,Y+Math.cos(k)*.32,.42+Math.sin(k)*.32],.022,'#b98a5e')});
pon(-3.45,37.32,.5,(X,Y)=>{caja(X,Y,.35,.8,0,.28,PE,'#f7b48c');caja(X,Y-.3,.24,.24,0,.55,'#e58a5c',PE);caja(X,Y+.22,.28,.24,0,.45,'#e58a5c',PE);caja(X-.05,Y+.02,.16,.16,0,.65,'#e58a5c',PE)});
pon(-8.25,43.45,.3,(X,Y)=>{caja(X,Y,.2,.2,0,.6,'#eac79a',BL);cil(X,Y,.07,.6,.76,'#eac79a',0,8)});
pon(-.45,39.32,.45,(X,Y)=>{X+=.12;cupula(X,Y,.3,0,.26,'#ffffff',16);for(let i=0;i<7;i++){const t=i/6*3.1416;barra([X-.42,Y-.35+i*.117,0],[X-.42,Y-.35+i*.117,.22+Math.sin(t)*.14],.018,'#ffffff')}});
// montes
const monte=(lon,lat,r,h,n=1)=>{const [X,Y]=LL(lon,lat);res(X,Y,r*.8);const p=circ(X,Y,r,7,.85,R()*3);punta(p,0,h,'#d9bd97',X,Y);if(n){const k=.36;punta(p.map(([a,b])=>[X+(a-X)*k,Y+(b-Y)*k]),h*(1-k)+.005,h+.012,'#ffffff',X,Y)}};
for(const [a,b,r,h] of [[-.95,42.62,.42,.6],[-.35,42.5,.48,.85],[.25,42.4,.5,.95],[.85,42.42,.45,.75],[1.4,42.2,.38,.55],[-4.85,43.08,.4,.7],[-4.35,42.98,.34,.5],[-5.4,43.05,.34,.55],[-3.05,37.02,.34,.6],[-2.65,37.12,.28,.42],[-5.3,40.3,.34,.5],[-1.6,40.4,.3,.4]])monte(a,b,r,h);
// ---------- Los descuentos, cada uno un objeto ----------
const P=op.puntos,F={
alsa(X,Y,g){perfil(X,Y,g,[[-.72,.12],[.7,.12],[.74,.3],[.66,.66],[.6,.7],[-.72,.7]],.36,AZ);perfil(X,Y,g,rp(-.66,.56,.4,.6),.372,CL);for(const u of [-.4,-.14,.12,.36])perfil(X,Y,g,rp(u-.012,u+.012,.4,.6),.38,AZ);perfil(X,Y,g,rp(-.72,.7,.22,.27),.374,AM);perfil(X,Y,g,rp(.665,.735,.32,.6),.3,CL);for(const u of [-.45,.42])for(const s of [-1,1])rueda(X,Y,g,u,s*.17,.1);return .72},
omio(X,Y,g){for(const [d,n] of [[.52,1],[-.5,0]]){const x=X+Math.cos(g)*d,y=Y+Math.sin(g)*d;perfil(x,y,g,n?[[-.48,.06],[.62,.06],[.66,.14],[.4,.4],[.25,.44],[-.48,.44]]:rp(-.48,.48,.06,.44),.3,AZ);perfil(x,y,g,rp(-.42,n?.2:.42,.26,.36),.312,CL);perfil(x,y,g,rp(-.48,n?.5:.48,.13,.17),.314,AM);if(n)perfil(x,y,g,[[.3,.36],[.42,.3],[.5,.24],[.38,.24],[.28,.3]],.306,CL)}return .5},
coche(X,Y,g){perfil(X,Y,g,[[-.5,.1],[.5,.1],[.53,.24],[.3,.31],[-.48,.33]],.4,AZ);perfil(X,Y,g,[[-.4,.31],[.28,.31],[.1,.52],[-.28,.52]],.34,AZ2);perfil(X,Y,g,[[-.33,.33],[-.04,.33],[-.04,.48],[-.24,.48]],.352,CL);perfil(X,Y,g,[[0,.33],[.2,.33],[.08,.48],[0,.48]],.352,CL);for(const u of [-.3,.31])for(const s of [-1,1])rueda(X,Y,g,u,s*.19,.095);perfil(X,Y,g,rp(.5,.535,.18,.23),.34,AM);return .55},
furgo(X,Y,g){perfil(X,Y,g,[[-.55,.1],[.55,.1],[.57,.3],[.42,.38],[.3,.62],[-.55,.62]],.4,AZ);perfil(X,Y,g,[[.12,.36],[.38,.36],[.27,.56],[.12,.56]],.412,CL);perfil(X,Y,g,rp(-.5,.04,.36,.42),.412,AM);for(const u of [-.33,.34])for(const s of [-1,1])rueda(X,Y,g,u,s*.19,.1);return .64},
dhl(X,Y,g){perfil(X,Y,g,rp(-.78,.28,.16,.82),.44,AZ);perfil(X,Y,g,rp(-.78,.28,.42,.52),.452,AM);perfil(X,Y,g,[[.34,.12],[.76,.12],[.78,.34],[.68,.62],[.34,.62]],.42,AZ2);perfil(X,Y,g,[[.48,.36],[.73,.36],[.66,.56],[.48,.56]],.432,CL);for(const u of [-.55,-.3,.55])for(const s of [-1,1])rueda(X,Y,g,u,s*.2,.11);return .84},
maleta(X,Y,g){perfil(X,Y,g,[[-.34,.1],[.34,.1],[.38,.14],[.38,.84],[.34,.88],[-.34,.88],[-.38,.84],[-.38,.14]],.34,AZ);for(const u of [-.2,0,.2])perfil(X,Y,g,rp(u-.025,u+.025,.18,.8),.36,AZ2);perfil(X,Y,g,rp(.16,.34,.6,.74),.37,AM);for(const u of [-.16,.16])perfil(X,Y,g,rp(u-.02,u+.02,.88,1.12),.05,'#20246f');perfil(X,Y,g,rp(-.18,.18,1.1,1.16),.06,'#20246f');for(const u of [-.27,.27])for(const s of [-1,1])rueda(X,Y,g,u,s*.1,.055);return 1.16},
avion(X,Y,g){const h=1.05;barra([X,Y,-.3],[X,Y,h+.1],.022,'#ffffff');perfil(X,Y,g,[[-.78,.16],[-.5,.04],[.5,.02],[.76,.1],[.82,.18],[.72,.28],[.5,.34],[-.6,.32],[-.86,.62],[-1.0,.62]],.27,AZ,h);perfil(X,Y,g,rp(-.42,.42,.18,.24),.282,CL,h);perfil(X,Y,g,[[.58,.22],[.74,.2],[.7,.27],[.56,.3]],.284,CL,h);const D=(u,v)=>{const [a,b]=O2(g);return [X+a*u-b*v,Y+b*u+a*v]};for(const s of [-1,1]){ext([D(.22,s*.1),D(-.12,s*.1),D(-.42,s*.95),D(-.26,s*.95)],h+.1,h+.15,AZ2);ext([D(-.66,s*.08),D(-.84,s*.08),D(-.98,s*.38),D(-.86,s*.38)],h+.3,h+.34,AZ2)}return h+.62},
movil(X,Y,g){perfil(X,Y,g,[[-.28,.02],[.28,.02],[.32,.06],[.32,1.08],[.28,1.12],[-.28,1.12],[-.32,1.08],[-.32,.06]],.12,AZ);perfil(X,Y,g,rp(-.26,.26,.14,1.02),.134,CL);perfil(X,Y,g,[[-.13,.4],[.13,.4],[.13,.68],[.05,.78],[-.13,.78]],.146,AM);perfil(X,Y,g,rp(-.07,.07,.48,.62),.158,AZ);return 1.12},
tarjeta(X,Y,g){perfil(X,Y,g,[[-.52,.05],[.5,.05],[.55,.1],[.55,.66],[.5,.71],[-.52,.71],[-.57,.66],[-.57,.1]],.09,AZ);perfil(X,Y,g,rp(-.57,.55,.5,.6),.1,'#20246f');perfil(X,Y,g,rp(-.44,-.24,.24,.4),.102,AM);perfil(X,Y,g,rp(.05,.42,.2,.26),.102,CL);return .72},
casa(X,Y,g){caja(X,Y,.62,.7,0,.5,AZ,AZ2);tejado(X,Y,.74,.82,.5,.34,AZ2);caja(X+.31,Y+.14,.02,.16,0,.3,AM);caja(X+.31,Y-.16,.02,.18,.18,.36,CL);caja(X-.08,Y+.2,.11,.11,.6,.95,AZ);return .95},
birrete(X,Y,g){caja(X,Y,.62,.84,0,.15,AZ,AZ2);caja(X+.012,Y,.62,.78,.03,.12,BL);caja(X,Y,.56,.74,.15,.3,'#f3a43a',G2,.12);caja(X+.012,Y,.56,.68,.18,.27,BL,BL,.12);cil(X,Y,.22,.3,.46,'#20246f',0,14);ext(rec(X,Y,.72,.72,.785),.46,.51,AZ,AZ2);barra([X,Y,.52],[X+.36,Y+.12,.51],.014,AM);barra([X+.36,Y+.12,.51],[X+.38,Y+.12,.24],.022,AM);return .54}};
for(const p of P){const [X,Y]=LL(p.lon,p.lat);p.X=X;p.Y=Y;res(X,Y,(p.r||.8)*(op.k>1.2?1.25:1.05));ZO=[X,Y,op.k];p.alto=F[p.k](X,Y,E+(p.g||0))*op.k;ZO=null}
// ---------- Pueblos y árboles ----------
const PAL=[['#fff4e2',TE],['#fdebd3','#f6d9b4'],['#fbdcb6','#e7a27a'],['#fff8ec','#f3cda5']];
const vale=(X,Y,r)=>dentro(SP,X,Y)&&[[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>dentro(SP,X+a*1.6,Y+b*1.6))&&!libre.some(l=>Math.hypot(l[0]-X,l[1]-Y)<l[2]+r);
const pueblo=(lon,lat,n)=>{const [X,Y]=LL(lon,lat);for(let i=0,k=0;k<n&&i<60;i++){const a=R()*6.28,d=R()*.62,x=X+Math.cos(a)*d,y=Y+Math.sin(a)*d;if(!vale(x,y,.13))continue;const [c,t]=PAL[R()*4|0],h=.14+R()*.16;caja(x,y,.2,.22,0,h,c,t);tejado(x,y,.23,.25,h,.09,t);res(x,y,.13);k++}};
for(const [a,b,n] of [[-4.72,41.75,5],[-3.7,42.35,4],[-.88,41.45,5],[-8.55,42.55,5],[-6.95,38.75,4],[-4.78,37.95,4],[-4.42,36.95,4],[-1.13,37.85,4],[-1.65,42.75,4],[-5.7,42.75,4],[-2.95,43.15,4],[-6.1,36.75,3],[-6.4,39.5,4],[2.75,41.95,4],[-.3,38.75,3],[-2.1,40.1,4],[2.8,39.65,4],[.4,41.2,3],[-2.4,41.6,4],[-5.2,41.6,3]])pueblo(a,b,n);
const verdeN=lat=>lat>42.3;for(let i=0,k=0;k<230&&i<6000;i++){const lat=36.2+R()*7.4,lon=-9.2+R()*12.4;if(!verdeN(lat)&&R()<.35)continue;const [X,Y]=LL(lon,lat);if(!vale(X,Y,.09))continue;verdeN(lat)&&R()<.5?punta(circ(X,Y,.1,7),.03,.36+R()*.12,'#8fb583',X,Y):arbol(X,Y,.62+R()*.35);res(X,Y,.12);k++}
for(let i=0;i<5;i++)for(let j=0;j<6;j++){const [X,Y]=LL(-4.35+j*.24,37.62+i*.17);if(vale(X,Y,.05))arbol(X,Y,.55)}
// barcos y oleaje
for(const [a,b] of [[-1.2,36.35],[1.6,40.2],[-9.75,41.6],[-5.6,44.0]]){const [X,Y]=LL(a,b),p=[[-.07,-.24],[-.07,.16],[0,.28],[.07,.16],[.07,-.24]].map(([a,b])=>[X+a,Y+b]);ext(p,-.32,-.2,BL,'#fbe3c6');perfil(X,Y,E,[[-.12,-.18],[.2,-.18],[-.12,.36]],.03,'#ffffff')}
}

window.puntos = [
  {"id": "autobus", "k": "alsa", "lon": -6.35, "lat": 42.5},
  {"id": "tren", "k": "omio", "lon": -0.75, "lat": 41.8, "r": 1.05},
  {"id": "coche", "k": "coche", "lon": -6.0, "lat": 38.65},
  {"id": "furgoneta", "k": "furgo", "lon": -3.6, "lat": 42.15},
  {"id": "camion", "k": "dhl", "lon": -2.05, "lat": 40.05},
  {"id": "maleta", "k": "maleta", "lon": -7.9, "lat": 42.45, "r": 0.6},
  {"id": "avion", "k": "avion", "lon": 1.75, "lat": 40.15},
  {"id": "movil", "k": "movil", "lon": -5.1, "lat": 37.2, "r": 0.5},
  {"id": "tarjeta", "k": "tarjeta", "lon": -2.0, "lat": 37.85, "r": 0.7},
  {"id": "casa", "k": "casa", "lon": -4.3, "lat": 38.7, "r": 0.65},
  {"id": "libros", "k": "birrete", "lon": -5.85, "lat": 40.95, "r": 0.65},
];

window.hacerEspana = (function () {
  const cambiar = (s, a, b) => {
    if (!s.includes(a)) { throw new Error('ciudad.js ha cambiado: ' + a); }
    return s.replace(a, () => b);
  };
  let s = hacer.toString();
  const i = s.indexOf('// ---------- El suelo y el río');
  const j = s.indexOf('// ---------- Dibujarla');
  const e = escena.toString();
  s = s.slice(0, i) + e.slice(e.indexOf('{') + 1, e.lastIndexOf('}')) + s.slice(j);
  // ZO agranda un objeto sin moverlo: en móvil van más grandes.
  s = cambiar(s, 'const W=(X,Y,h)=>[X-10,h,-(Y-5.75)];', 'let ZO=null;const W=(X,Y,h)=>{if(ZO){X=ZO[0]+(X-ZO[0])*ZO[2];Y=ZO[1]+(Y-ZO[1])*ZO[2];h*=ZO[2]}return [X-7.8,h,-(Y-10.1)]};');
  s = cambiar(s, 'mira(d,12.5,9.5,0,0,16)', 'mira(d,13.5,13.5,0,0,17)');
  s = cambiar(s, 'S,vec3(s.xy,s.z-.0008)', 'S,vec3(s.xy,s.z-.0011)');
  return (0, eval)('(' + s + ')');
})();
