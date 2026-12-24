// Maqueta de Sevilla. X: de norte (0) a sur (20). Y: de oeste/Triana (0) a este (11.5).
window.hacer=async function(op){
const T=[]; // triangulos [x,y,z, nx,ny,nz, r,g,b]
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
let sem=7; const R=()=>(sem=(sem*16807)%2147483647)/2147483647;
const W=(X,Y,h)=>[X-10,h,-(Y-5.75)];
function tri(a,b,c,col){const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);for(const p of [a,b,c])T.push(...p,...n,...col)}
const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
const area=p=>p.reduce((s,q,i)=>{const r=p[(i+1)%p.length];return s+q[0]*r[1]-r[0]*q[1]},0)/2;
function orejas(p){const V=p.map((_,i)=>i),o=[];const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;while(V.length>3&&g++<9000){let ok=0;for(let i=0;i<V.length;i++){const a=p[V[(i+V.length-1)%V.length]],b=p[V[i]],c=p[V[(i+1)%V.length]];if(cr(a,b,c)<=1e-9)continue;if(V.some(k=>{const q=p[k];return q!==a&&q!==b&&q!==c&&cr(a,b,q)>=0&&cr(b,c,q)>=0&&cr(c,a,q)>=0}))continue;o.push([a,b,c]);V.splice(i,1);ok=1;break}if(!ok)break}if(V.length==3)o.push(V.map(k=>p[k]));return o}
// poligono (X,Y) levantado de y0 a y1
function ext(p,y0,y1,c,ct){if(area(p)<0)p=[...p].reverse();c=typeof c=='string'?lin(c):c;ct=ct?lin(ct):c;for(const [a,b,d] of orejas(p))tri(W(...a,y1),W(...b,y1),W(...d,y1),ct);p.forEach((a,i)=>{const b=p[(i+1)%p.length];quad(W(...a,y0),W(...b,y0),W(...b,y1),W(...a,y1),c)})}
const rec=(X,Y,w,d,g=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const x=i*w/2,y=j*d/2;return [X+x*Math.cos(g)-y*Math.sin(g),Y+x*Math.sin(g)+y*Math.cos(g)]});
const caja=(X,Y,w,d,y0,y1,c,ct,g)=>ext(rec(X,Y,w,d,g),y0,y1,c,ct);
const circ=(X,Y,r,n=24,e=1,g=0)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28318;const x=Math.cos(a)*r,y=Math.sin(a)*r*e;return [X+x*Math.cos(g)-y*Math.sin(g),Y+x*Math.sin(g)+y*Math.cos(g)]});
const cil=(X,Y,r,y0,y1,c,ct,n,e)=>ext(circ(X,Y,r,n,e),y0,y1,c,ct);
function punta(p,y0,y1,c,X,Y){if(area(p)<0)p=[...p].reverse();c=lin(c);p.forEach((a,i)=>tri(W(...a,y0),W(...p[(i+1)%p.length],y0),W(X,Y,y1),c))}
function cupula(X,Y,r,y0,h,c,n=18){c=lin(c);const m=6;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const f=(i,j)=>{const a=i/n*6.28318,b=j/m*1.5708;return W(X+Math.cos(a)*Math.cos(b)*r,Y+Math.sin(a)*Math.cos(b)*r,y0+Math.sin(b)*h)};quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),c)}}
function bola(X,Y,r,y,c,e=1){c=lin(c);const n=9,m=6;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const f=(i,j)=>{const a=i/n*6.28318+j*.3,b=(j/m-.5)*3.14159;return W(X+Math.cos(a)*Math.cos(b)*r,Y+Math.sin(a)*Math.cos(b)*r,y+Math.sin(b)*r*e)};quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),c)}}
function tejado(X,Y,w,d,y0,h,c,g=0){const p=rec(X,Y,w,d,g),largo=w>d,s=(largo?w-d:d-w)/2*.9;const k=[[-s,0],[s,0]].map(([a,b])=>{const x=largo?a:b,y=largo?b:a;return [X+x*Math.cos(g)-y*Math.sin(g),Y+x*Math.sin(g)+y*Math.cos(g)]});c=lin(c);const P=p.map(q=>W(...q,y0)),K=k.map(q=>W(...q,y0+h));if(largo){quad(P[0],P[1],K[1],K[0],c);tri(P[1],P[2],K[1],c);quad(P[2],P[3],K[0],K[1],c);tri(P[3],P[0],K[0],c)}else{tri(P[0],P[1],K[0],c);quad(P[1],P[2],K[1],K[0],c);tri(P[2],P[3],K[1],c);quad(P[3],P[0],K[0],K[1],c)}}
function barra(a,b,g,c){ // barra fina entre dos puntos [X,Y,h]
 c=lin(c);const A=W(...a),B=W(...b),d=B.map((v,i)=>v-A[i]),l=Math.hypot(...d),u=d.map(v=>v/l);let s=Math.abs(u[1])>.9?[1,0,0]:[0,1,0];const x=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];let p=x(u,s);const pl=Math.hypot(...p);p=p.map(v=>v/pl*g);const q=x(u,p);const e=(o,i,j)=>o.map((v,k)=>v+p[k]*i+q[k]*j);const C=[[1,1],[-1,1],[-1,-1],[1,-1]];C.forEach(([i,j],k)=>{const [m,n]=C[(k+1)%4];quad(e(A,i,j),e(A,m,n),e(B,m,n),e(B,i,j),c)})}
const arbol=(X,Y,s=1)=>{const v=['#a9c98f','#b8d39b','#9cc088'][R()*3|0];cil(X,Y,.025,0,.12*s,'#b98a5e',0,5);bola(X,Y,.12*s,.2*s,v,1.15)};
const cipres=(X,Y,s=1)=>punta(circ(X,Y,.07*s,7),.02,.5*s,'#8fb583',X,Y);

// ---------- El suelo y el río ----------
const rio=X=>3.05-.5*Math.exp(-((X-6.8)**2)/9)+.28*Math.sin(X*.42)*.5+Math.max(0,X-13)*.07, an=.62;
const TI='#fbe6c8',LA='#efc590',AG='#86c9ea',Q=-.42,FO=-.95, H=11.5,L=20;
const red=(X,Y,r,a0)=>Array.from({length:9},(_,i)=>{const a=a0+i/8*1.5708;return [X+Math.cos(a)*r,Y+Math.sin(a)*r]});
const orilla=(s)=>Array.from({length:61},(_,i)=>[i/60*L,rio(i/60*L)+s*an]);
const O=orilla(-1),E=orilla(1);
ext([...red(.7,.7,.7,3.1416),...red(L-.7,.7,.7,4.7124),...O.slice().reverse()],FO,0,LA,TI);
ext([...E,...red(L-.7,H-.7,.7,0),...red(.7,H-.7,.7,1.5708)],FO,0,LA,TI);
ext([...orilla(-1.02),...orilla(1.02).reverse()],FO,Q,AG,'#9ad4f0');
// paseo de la orilla
for(const s of [-1,1]){const a=orilla(s),b=orilla(s*1.18);for(let i=0;i<60;i++)ext(s<0?[b[i],b[i+1],a[i+1],a[i]]:[a[i],a[i+1],b[i+1],b[i]],0,.03,'#fff3df')}

// ---------- Monumentos ----------
const G1='#f2b56b',G2='#f7c988',G3='#d98f4e',PE='#f0986a',PE2='#f7b48c',BL='#fff6e8',TE='#e8996b',V='#c97f4a';
const libre=[]; const res=(X,Y,r)=>libre.push([X,Y,r]);
{ // Catedral y Giralda
 const X=8.35,Y=5.7; res(X-.1,Y+.05,1.55);
 caja(X,Y,2.1,1.45,0,.5,G2,'#fbd9a4');caja(X,Y,1.75,.8,.5,.82,G2,'#fbd9a4');caja(X+.1,Y,.6,1.3,.5,.95,G2,'#fbd9a4');cil(X+.1,Y,.24,.95,1.1,G1,0,12);cupula(X+.1,Y,.25,1.1,.24,G1);
 for(let i=0;i<8;i++)for(const s of [-1,1]){const x=X-.95+i*.272;caja(x,Y+s*.72,.07,.07,0,.62,G1);punta(rec(x,Y+s*.72,.08,.08),.62,.8,G1,x,Y+s*.72);if(i<7){caja(x+.136,Y-.73,.1,.02,.12,.38,G3)}}
 for(let i=0;i<6;i++)for(const s of [-1,1]){const x=X-.75+i*.3;punta(rec(x,Y+s*.38,.06,.06),.82,1.0,G1,x,Y+s*.38)}
 const gx=X-1.28,gy=Y-.55; caja(gx,gy,.5,.5,0,2.15,G1,G2);
 for(let k=0;k<4;k++)for(const [dx,dy,w,d] of [[0,-.255,.1,.02],[.255,0,.02,.1],[-.255,0,.02,.1]])caja(gx+dx,gy+dy,w,d,.4+k*.43,.62+k*.43,'#fff0d6');
 for(let k=0;k<4;k++)for(const s of [-.16,.16]){caja(gx+s,gy-.254,.06,.015,.36+k*.43,.66+k*.43,G3);caja(gx+.254,gy+s,.015,.06,.36+k*.43,.66+k*.43,G3)}
 caja(gx,gy,.58,.58,2.15,2.22,G2);caja(gx,gy,.46,.46,2.22,2.6,G1);for(const s of [-.13,0,.13]){caja(gx+s,gy-.235,.07,.02,2.27,2.52,'#7d4a2a');caja(gx+.235,gy+s,.02,.07,2.27,2.52,'#7d4a2a')}
 caja(gx,gy,.54,.54,2.6,2.66,G2);for(const a of [-.23,.23])for(const b of [-.23,.23])punta(rec(gx+a,gy+b,.07,.07),2.66,2.84,G3,gx+a,gy+b);
 caja(gx,gy,.32,.32,2.66,2.92,G1,G2);cil(gx,gy,.12,2.92,3.12,G1,G2,12);cupula(gx,gy,.12,3.12,.12,G3);barra([gx,gy,3.2],[gx,gy,3.5],.022,V);bola(gx,gy,.05,3.4,V);
}
{ // Torre del Oro
 const X=10.0,Y=rio(10)+an+.34;res(X,Y,.6);cil(X,Y,.33,0,.85,G2,G2,12);for(let i=0;i<12;i++){const a=(i+.5)/12*6.283;caja(X+Math.cos(a)*.3,Y+Math.sin(a)*.3,.08,.08,.85,.95,G2,0,a)}cil(X,Y,.18,.85,1.25,G1,G1,12);cil(X,Y,.09,1.25,1.42,G2,0,10);cupula(X,Y,.1,1.42,.13,'#f3b22c')}
{ // Maestranza
 const X=8.35,Y=rio(8.3)+an+.92;res(X,Y,.95);const n=28;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,f=(r,t)=>[X+Math.cos(t)*r,Y+Math.sin(t)*r*.86];ext([f(.5,a),f(.72,a),f(.72,b),f(.5,b)],0,.36,BL,TE);ext([f(.36,a),f(.5,a),f(.5,b),f(.36,b)],0,.18,BL,'#fbe0bb')}cil(X,Y,.37,0,.02,'#f3c26b','#f3c26b',24,.86)}
{ // Setas
 const X=4.55,Y=7.3;res(X,Y,1.15);for(const [a,b,r,h] of [[-.62,-.2,.42,.62],[0,.12,.55,.75],[.6,-.12,.45,.66],[.1,-.5,.36,.55]]){cil(X+a,Y+b,.09,0,h,'#f6dfb8',0,10);const n=22;for(let k=0;k<3;k++)cil(X+a,Y+b,r*[.78,1,.86][k],h+k*.055,h+k*.055+.055,['#eccb95','#f4d9a8','#f9e6c2'][k],0,n,.86)}}
{ // Plaza de España, abierta hacia el río
 const X=13.0,Y=6.6,r=1.35;res(X,Y+.4,1.85);cil(X,Y,1.05,0,.02,'#fbd3b0','#fcdcc0',36);const n=26,f=(q,t)=>[X+Math.cos(t)*q,Y+Math.sin(t)*q];
 for(let i=0;i<n;i++){const a=i/n*3.1416,b=(i+1)/n*3.1416;ext([f(r,a),f(r+.3,a),f(r+.3,b),f(r,b)],.0,.5,PE2,TE);ext([f(r-.1,a),f(r,a),f(r,b),f(r-.1,b)],0,.26,PE,'#fbd3b0');ext([f(r-.34,a),f(r-.2,a),f(r-.2,b),f(r-.34,b)],.0,.03,AG,'#8fd0ee');const m=(a+b)/2;ext([f(r-.012,a+.03),f(r+.01,a+.03),f(r+.01,b-.03),f(r-.012,b-.03)],.3,.44,'#c9683f')}
 for(const s of [-1,1]){const x=X+s*(r+.15);caja(x,Y-.12,.36,.36,0,1.35,PE,PE2);caja(x,Y-.12,.42,.42,1.35,1.41,PE2);caja(x,Y-.12,.27,.27,1.41,1.7,PE,PE2);caja(x,Y-.26,.08,.02,1.46,1.64,'#a9532f');cupula(x,Y-.12,.13,1.7,.14,TE,10);punta(circ(x,Y-.12,.05,8),1.82,2.1,'#a9532f',x,Y-.12);caja(x,Y-.31,.1,.02,.3,.55,'#a9532f');caja(x,Y-.31,.1,.02,.8,1.1,'#a9532f')}
 caja(X,Y+r+.14,.75,.5,0,.8,PE,PE2);tejado(X,Y+r+.14,.8,.55,.8,.2,TE);for(const k of [-.22,0,.22])caja(X+k,Y+r-.12,.12,.02,.15,.6,'#a9532f');
 cil(X,Y,.3,0,.08,BL,'#a9dcf3',22);cil(X,Y,.05,.08,.28,BL,0,8);cil(X,Y,.12,.24,.28,BL,'#a9dcf3',14);for(const t of [.6,1.2,1.94,2.54])caja(X+Math.cos(t)*(r-.27),Y+Math.sin(t)*(r-.27),.26,.13,.03,.1,PE,BL,t)}
{ // Torre Sevilla
 const X=5.1,Y=.95;res(X,Y,.85);cil(X,Y,.36,0,2.5,'#c98a63','#e2ab85',24,.75);for(let k=0;k<11;k++)cil(X,Y,.368,.25+k*.205,.3+k*.205,'#f4d3b4',0,24,.75);cil(X,Y,.3,2.5,2.6,'#e2ab85',0,20,.75);caja(X+.1,Y+.2,1.2,.5,0,.2,'#fbe3c6')}
const estadio=(X,Y,a,b,c)=>{res(X,Y,a+.35);const n=32;for(let i=0;i<n;i++){const q=i/n*6.2832,s=(i+1)/n*6.2832,f=(k,t)=>{const p=Math.pow(Math.abs(Math.cos(t)),.55)*Math.sign(Math.cos(t)),z=Math.pow(Math.abs(Math.sin(t)),.55)*Math.sign(Math.sin(t));return [X+p*a*k,Y+z*b*k]};ext([f(.82,q),f(1,q),f(1,s),f(.82,s)],0,.62,BL,c);ext([f(.66,q),f(.82,q),f(.82,s),f(.66,s)],0,.36,c,c)}caja(X,Y,a*1.2,b*1.15,0,.03,'#a5cf86','#a5cf86');caja(X,Y,.015,b*1.1,.03,.035,BL)};
estadio(8.1,10.2,.85,.72,'#eb8f86');estadio(16.6,8.3,.85,.72,'#8fc79a');
// Puente de Triana
function puente(X,w,c,col2){const y=rio(X);caja(X,y,w,an*2.35,-.02,.07,BL,'#fff3df');for(const s of [-1,1])caja(X+s*w/2,y,.03,an*2.3,.07,.15,c);return y}
{const X=6.7,c='#8fb7a4',y=puente(X,.42,c);res(X,y,.9);for(const p of [-.21,.21])caja(X,y+p*1,.46,.09,FO+.3,-.02,'#e9cfa8');for(const o of [-.42,0,.42])for(const s of [-1,1]){let a=null;for(let i=0;i<=10;i++){const t=i/10*3.1416,q=[X+s*.2,y+o+Math.cos(t)*.165,Q+Math.sin(t)*.36];if(a)barra(a,q,.018,c);a=q}}}
{const X=10.9,y=puente(X,.46,'#d9c4a0');res(X,y,.9);for(const p of [-.25,.25])caja(X,y+p,.5,.12,FO+.3,-.02,'#e9cfa8')}
{const X=2.3,y=puente(X,.4,'#d9c4a0');res(X,y,.9);let a=null;for(let i=0;i<=14;i++){const t=i/14*3.1416,q=[X,y+Math.cos(t)*.75,.05+Math.sin(t)*.85];if(a)barra(a,q,.035,'#fffaf0');if(i%2==0&&i>0&&i<14)barra(q,[X,q[1],.06],.01,'#e6d4b8');a=q}}
{ // Puente del Centenario
 const X=18.6,y=puente(X,.5,'#f0b98a');res(X,y,1.1);for(const s of [-1,1]){const Y=y+s*(an+.02);for(const k of [-.27,.27])caja(X+k,Y,.09,.13,Q,1.75,'#ee9a63');caja(X,Y,.6,.12,1.5,1.62,'#ee9a63');caja(X,Y,.6,.12,.85,.93,'#ee9a63');for(let i=1;i<=5;i++)for(const k of [-.27,.27]){barra([X+k,Y,1.7-i*.06],[X+k,Y-s*i*.115,.08],.009,'#fff6e8');barra([X+k,Y,1.7-i*.06],[X+k,Y+s*i*.13,.05],.009,'#fff6e8')}}}
// barcos
for(const [X,o,g] of [[8.6,.1,.1],[13.6,-.12,-.05],[4.4,.05,.2],[15.8,.15,0]]){const y=rio(X)+o,p=[[-.24,-.07],[.16,-.07],[.28,0],[.16,.07],[-.24,.07]].map(([a,b])=>[X+a,y+b]);ext(p,Q,Q+.1,BL,'#fbe3c6');caja(X-.06,y,.22,.09,Q+.1,Q+.18,'#f29d5b','#ffffff')}

// ---------- Descuentos ----------
const P=op.puntos,AZ='#3b41b5',AZ2='#5a61d6';
for(const p of P){res(p.X,p.Y,p.r||.52);const g=p.g||0,w=p.w||.52,d=p.d||.48,h=p.h||.62;
 if(p.k=='acuario'){caja(p.X,p.Y,1.15,.55,0,.34,AZ,AZ2);caja(p.X-.25,p.Y,.5,.7,.34,.5,AZ,AZ2);for(let i=0;i<5;i++)caja(p.X-.45+i*.22,p.Y-.285,.12,.02,.08,.26,'#a9dcf3')}
 else if(p.k=='festi'){caja(p.X,p.Y,.75,.42,0,.09,AZ,AZ2);for(const s of [-.34,.34])for(const q of [-.17,.17])barra([p.X+s,p.Y+q,.09],[p.X+s,p.Y+q,.62],.02,AZ);caja(p.X,p.Y,.82,.5,.62,.7,AZ,AZ2);for(const s of [-.3,.3])caja(p.X+s,p.Y-.12,.1,.1,.09,.36,'#20246f')}
 else{caja(p.X,p.Y,w,d,0,h,AZ,AZ2,g);if(p.t)tejado(p.X,p.Y,w+.05,d+.05,h,.2,AZ2,g);else{caja(p.X,p.Y,w*.4,d*.4,h,h+.08,AZ,AZ2,g)}
  const m=Math.max(1,Math.round(h/.3));for(let k=0;k<m;k++)for(const s of [-.27,0,.27]){const a=[s*w,-d/2-.005],b=[w/2+.005,s*d];for(const [[u,v],ww,dd] of [[a,w*.15,.02],[b,.02,d*.15]])caja(p.X+u*Math.cos(g)-v*Math.sin(g),p.Y+u*Math.sin(g)+v*Math.cos(g),ww,dd,.1+k*.28,.23+k*.28,'#ffd98a',0,g)}}
 p.alto=p.k?.72:h+(p.t?.2:.08)}

// ---------- Parques y casas ----------
const parque=(p,n,ci)=>{ext(p,0,.025,'#d5e2b5');let xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),k=0,g=0;const den=(x,y)=>{let c=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c^=1});return c};while(k<n&&g++<4000){const x=Math.min(...xs)+R()*(Math.max(...xs)-Math.min(...xs)),y=Math.min(...ys)+R()*(Math.max(...ys)-Math.min(...ys));if(!den(x,y)||libre.some(l=>Math.hypot(l[0]-x,l[1]-y)<Math.min(l[2]*.8,1.9)))continue;R()<ci?cipres(x,y,.8+R()*.5):arbol(x,y,.9+R()*.6);k++}};
const zp=[]; const PA=(x0,x1,y0,y1,n,c)=>{const p=[...red(x0+.3,y0+.3,.3,3.1416),...red(x1-.3,y0+.3,.3,4.7124),...red(x1-.3,y1-.3,.3,0),...red(x0+.3,y1-.3,.3,1.5708)];parque(p,n,c);zp.push([x0,x1,y0,y1])};
PA(11.6,14.6,4.25,5.9,46,.2);PA(9.75,11.0,5.3,6.9,16,.4);PA(.5,3.9,.4,2.1,20,.15);PA(12.6,15.6,.5,1.7,20,.1);
const PAL=[['#fff4e2',TE],['#fdebd3','#f6d9b4'],['#fbdcb6','#e7a27a'],['#fff8ec','#f3cda5'],['#f9cfa6',TE],['#fdeeda','#eeb48c']];
const calle=(X,Y)=>(Math.abs(Y-8.05)<.14)||(Math.abs(X-9.35)<.13&&Y>4)||(Math.abs(X-3.35)<.12&&Y>4)||(Math.abs(X-15.3)<.13)||(Math.abs(X-6.05)<.1&&Y>3.4)||(Math.abs(X-11.35)<.11);
for(let i=0;i<34;i++)for(let j=0;j<20;j++){let X=.62+i*.572+(R()-.5)*.1,Y=.55+j*.56+(R()-.5)*.1;if(X>L-.5||Y>H-.45||X<.5||Y<.45||Math.abs(Y-rio(X))<an+.42||calle(X,Y))continue;if(libre.some(l=>Math.hypot(l[0]-X,l[1]-Y)<l[2]+.17)||zp.some(z=>X>z[0]-.22&&X<z[1]+.22&&Y>z[2]-.22&&Y<z[3]+.22))continue;
 const mod=Y>8.1||X>15.3, r=R(); if(r<.07){arbol(X-.1,Y+.1,1.1);arbol(X+.13,Y-.08,.95);arbol(X+.1,Y+.17,.8);continue}
 const [c,t]=PAL[R()*6|0],w=.36+R()*.1,d=.36+R()*.1,g=(R()-.5)*(mod?.06:.22),h=mod?.34+R()*.42:.2+R()*.24;caja(X,Y,w,d,0,h,c,mod?t:t,g);if(!mod&&r<.62)tejado(X,Y,w+.03,d+.03,h,.11,t,g);else if(mod||r>.85)caja(X+.05,Y,.13,.12,h,h+.06,c,'#ffffff',g)}
for(let X=.8;X<19.6;X+=.42)for(const s of [-1,1]){const Y=rio(X)+s*(an+.24);if([6.7,10.9,2.3,18.6].some(b=>Math.abs(b-X)<.45)||(s>0&&Math.abs(X-10)<.5))continue;if(R()<.75)arbol(X+R()*.1,Y,.8+R()*.3)}

// ---------- Dibujarla: luz acumulada desde muchas direcciones ----------
const cv=document.createElement('canvas'),SS=2,w=op.w*SS,h=op.h*SS;cv.width=w;cv.height=h;const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false});if(!gl)return 'sin webgl';gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_float_blend');
const sh=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'n');gl.bindAttribLocation(p,2,'c');gl.linkProgram(p);return p};
const P1=sh('in vec3 p;uniform mat4 L;void main(){gl_Position=L*vec4(p,1.);}','out vec4 o;void main(){o=vec4(1.);}');
const P2=sh('in vec3 p;in vec3 n;in vec3 c;uniform mat4 M,L;uniform vec3 d;out vec3 C;out vec4 s;out float k;invariant gl_Position;void main(){gl_Position=M*vec4(p,1.);C=c;k=max(dot(n,d),0.);s=L*vec4(p+n*.018,1.)*.5+.5;}','in vec3 C;in vec4 s;in float k;uniform sampler2DShadow S;uniform vec3 I;uniform float A;out vec4 o;void main(){float v=k>0.?texture(S,vec3(s.xy,s.z-.0008)):0.;o=vec4(C*(I*k*v+A),A>0.?1.:0.);}');
const P3=sh('in vec3 p;void main(){gl_Position=vec4(p.xy,0.,1.);}','uniform sampler2D T;out vec4 o;void main(){vec4 t=texelFetch(T,ivec2(gl_FragCoord.xy),0);vec3 c=t.rgb;c=c*1.02;c=c/(1.+max(c-.8,0.)*.5);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),t.a);}');
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.STATIC_DRAW);const at=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}},N=T.length/9;
const nor=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)},cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mira=(d,sx,sy,cx,cy,D)=>{const r=nor(cr([0,1,0],d)),u=cr(d,r);return {m:[r[0]/sx,u[0]/sy,-d[0]/D,0,r[1]/sx,u[1]/sy,-d[1]/D,0,r[2]/sx,u[2]/sy,-d[2]/D,0,-cx/sx,-cy/sy,0,1],r,u}};
const a=op.az*Math.PI/180,e=op.el*Math.PI/180,dc=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
let base=mira(dc,1,1,0,0,30),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<T.length;i+=9){const q=[T[i],T[i+1],T[i+2]],x=dt(q,base.r),y=dt(q,base.u);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
const esc=Math.max((x1-x0)/op.w,(y1-y0)/op.h)/2*1.01,cam=mira(dc,esc*op.w,esc*op.h,(x0+x1)/2,(y0+y1)/2,30);
const SM=2048,st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const f1=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f1);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);
const ct=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ct);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);const f2=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f2);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ct,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
at();gl.enable(gl.DEPTH_TEST);const U=(p,n)=>gl.getUniformLocation(p,n),luz=(d,I,A,first)=>{const l=mira(d,12.5,9.5,0,0,16);gl.bindFramebuffer(gl.FRAMEBUFFER,f1);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(P1);gl.uniformMatrix4fv(U(P1,'L'),false,l.m);gl.drawArrays(gl.TRIANGLES,0,N);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f2);gl.viewport(0,0,w,h);gl.bindTexture(gl.TEXTURE_2D,st);gl.useProgram(P2);gl.uniformMatrix4fv(U(P2,'M'),false,cam.m);gl.uniformMatrix4fv(U(P2,'L'),false,l.m);gl.uniform3fv(U(P2,'d'),d);gl.uniform3fv(U(P2,'I'),I);gl.uniform1f(U(P2,'A'),A);
 if(first){gl.colorMask(false,false,false,false);gl.drawArrays(gl.TRIANGLES,0,N);gl.colorMask(true,true,true,true)}gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,N);gl.depthMask(true)};
const NL=op.luces||160,NS=NL/4,sol=nor(op.sol);let k=0;
for(let i=0;i<NS;i++){const j=nor(sol.map(v=>v+(R()-.5)*.09));luz(j,[1.02/NS,.93/NS,.78/NS],k==0?.1:0,k++==0)}
const nd=NL-NS;for(let i=0;i<nd;i++){const z=(i+.5)/nd,f=i*2.39996,s=Math.sqrt(1-z*z);luz(nor([Math.cos(f)*s,z+.02,Math.sin(f)*s]),[1.02/nd,1.1/nd,1.28/nd],0,false);if(i%30==0){gl.finish();await new Promise(r=>setTimeout(r))}}
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.useProgram(P3);gl.bindTexture(gl.TEXTURE_2D,ct);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
const c2=document.createElement('canvas');c2.width=op.w;c2.height=op.h;const g2=c2.getContext('2d');g2.imageSmoothingQuality='high';g2.drawImage(cv,0,0,op.w,op.h);
const pr=q=>{const x=dt(q,cam.r),y=dt(q,cam.u);return [+(50+(x-(x0+x1)/2)/(esc*op.w)*50).toFixed(4),+(50-(y-(y0+y1)/2)/(esc*op.h)*50).toFixed(4)]};
return JSON.stringify({tri:N/3|0,gl:gl.getError(),razon:(x1-x0)/(y1-y0),af:[[0,0,0],[1,0,0],[0,1,0],[0,0,1]].map(v=>pr(W(...v))),pos:P.map(p=>[p.id,...pr(W(p.X,p.Y,p.alto))]),img:c2.toDataURL('image/png')});
};
