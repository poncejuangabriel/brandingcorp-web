const K='#0E0E10',R='#D7263D',G='#E9B949',C='#F3EEE4',D='#1C1C21';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,b)=>cl((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ei=x=>x*x*x;
const bk=x=>{x=cl(x);return x<=0?0:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const L=(a,b,x)=>a+(b-a)*x;
const g=(x,y,s,r,c,o=1)=>s<=0.001||o<=0?'':`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}">${c}</g>`;
const tx=(s,x,y,z,f=C,o='')=>`<text x="${x}" y="${y}" font-family="Bebas" font-size="${z}" fill="${f}" text-anchor="middle" ${o}>${s}</text>`;
const logo=(s=1)=>g(0,0,s,0,`<circle r="50" fill="${G}"/><circle r="42" fill="none" stroke="${K}" stroke-width="4"/>${tx('TU',0,-2,38,K)}${tx('LOGO',0,30,34,K)}`);
const SP='M-60,-140 C-34,-104 34,-104 60,-140 L128,-112 L190,-8 L128,28 L108,-6 L112,158 Q0,170 -112,158 L-108,-6 L-128,28 L-190,-8 L-128,-112 Z';
const shirt=(c,l=0,lab='')=>`<path d="${SP}" fill="${c}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-60,-140 C-34,-104 34,-104 60,-140 M-108,-6 L-104,-50 M108,-6 L104,-50 M-70,150 Q-62,90 -80,50 M74,150 Q66,100 82,64" fill="none" stroke="${K}" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>${l?g(0,5,l,0,logo(1.05)):''}${lab?tx(lab,0,55,110,K,'opacity=".85"'):''}`;
const hood=(l)=>`<path d="M-70,-120 Q0,-190 70,-120 L132,-96 L172,120 L116,132 L108,40 L110,150 L-110,150 L-108,40 L-116,132 L-172,120 L-132,-96Z" fill="#5C6270" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-70,-120 Q0,-60 70,-120 M-60,150 L-44,86 H44 L60,150 M-16,-88 V-40 M16,-88 V-40" fill="none" stroke="${K}" stroke-width="5"/>${g(0,18,l*.85,0,logo())}`;
const mug=(l)=>`<path d="M80,-60 h30 q50,0 50,56 q0,60 -60,60 h-20" fill="none" stroke="${C}" stroke-width="22"/><path d="M-100,-110 H90 V110 Q90,135 65,135 H-75 Q-100,135 -100,110Z" fill="${C}" stroke="${K}" stroke-width="5"/>${g(-5,10,l*1.1,0,logo())}`;
const key=(l)=>`<circle cx="0" cy="-120" r="34" fill="none" stroke="#B9BDC7" stroke-width="12"/><path d="M0,-88 V-60" stroke="#B9BDC7" stroke-width="12"/><circle cx="0" cy="40" r="102" fill="${R}" stroke="${K}" stroke-width="5"/>${g(0,40,l*1.35,0,logo())}`;
// subtítulo: palabras sincronizadas
function cap(i,t){const [a,b,s]=T[i];const w=s.split(' ');const n=s.length;let c=0;const ws=w.map(q=>{const st=a+(b-a)*c/n*.97;c+=q.length+1;return[q,st]});
 // trozos de hasta 2 líneas de ~20 caracteres
 let ch=[],cur=[],len=0;for(const q of ws){if(len+q[0].length>40){ch.push(cur);cur=[];len=0}cur.push(q);len+=q[0].length+1;if(/[.,:]$/.test(q[0])&&len>12){ch.push(cur);cur=[];len=0}}if(cur.length)ch.push(cur);
 let k=0;ch.forEach((q,j)=>{if(t>=q[0][1]-.05)k=j});const q=ch[k];let ls=[[]],l=0;const tot=q.reduce((s,z)=>s+z[0].length+1,0);for(const z of q){if(tot>21&&l>=tot/2-2&&ls.length<2){ls.push([]);l=0}ls[ls.length-1].push(z);l+=z[0].length+1}
 return ls.map((ln,j)=>`<text x="540" y="${330+j*98+(ls.length==1?45:0)}" font-family="Osw" font-size="82" text-anchor="middle" fill="${C}" stroke="${K}" stroke-width="16" paint-order="stroke">${ln.map(z=>`<tspan fill-opacity="${t>=z[1]-.04?1:.22}">${z[0]}</tspan>`).join(' ')}</text>`).join('')}
const grid=(c,o)=>{let s='';for(let i=1;i<9;i++)s+=`<path d="M${i*120},0 V1920" stroke="${c}" stroke-opacity="${o}"/>`;for(let i=1;i<16;i++)s+=`<path d="M0,${i*120} H1080" stroke="${c}" stroke-opacity="${o}"/>`;return s};
const bg=c=>`<rect width="1080" height="1920" fill="${c}"/>`;
// ---- 12 campanadas ----
const O=`stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const over=()=>`<path d="M-62,-140 C-34,-108 34,-108 62,-140 L150,-108 L196,30 L136,56 L128,30 V165 H-128 V30 L-136,56 L-196,30 L-150,-108Z" fill="${K}" stroke="#55555f" stroke-width="5" stroke-linejoin="round"/>${g(0,20,1.35,0,logo())}`;
const kid=()=>g(0,0,.82,0,`<path d="${SP}" fill="${R}" ${O}/>${g(0,0,.95,0,logo())}<text y="125" text-anchor="middle" font-family="Bebas" font-size="62" fill="${C}">PEQUES</text>`);
const sock1=(f)=>`<path d="M-42,-150 H42 V30 Q44,60 74,76 L118,100 Q142,124 118,150 Q100,164 66,152 L-14,118 Q-42,102 -42,60Z" fill="${f}" ${O}/><path d="M-42,-112 H42 M-42,-90 H42" stroke="${R}" stroke-width="12"/>`;
const socks=()=>g(30,-18,.95,8,sock1('#8D93A1'))+g(-70,14,.95,-4,sock1('#F7F7F7')+g(0,-20,.62,0,logo()));
const flip1=()=>`<path d="M0,-160 C66,-160 74,-70 60,0 C52,50 66,90 52,132 C40,166 -40,166 -52,132 C-66,90 -52,50 -60,0 C-74,-70 -66,-160 0,-160Z" fill="${K}" stroke="#55555f" stroke-width="5"/><path d="M-68,-20 Q0,-120 68,-20 L62,50 Q0,-34 -62,50Z" fill="${R}" ${O}/>${g(0,-46,.5,0,logo())}`;
const flips=()=>g(-82,0,1,-7,flip1())+g(82,0,1,7,flip1());
const tote=()=>`<path d="M-70,-60 C-70,-200 70,-200 70,-60" fill="none" stroke="#B9A27A" stroke-width="20"/><path d="M-130,-70 H130 L142,165 H-142Z" fill="#DCCBA6" ${O}/>${g(0,50,1.35,0,logo())}`;
const mugR=()=>`<path d="M85,-60 h28 q50,0 50,56 q0,60 -60,60 h-18" fill="none" stroke="${R}" stroke-width="24"/><path d="M-105,-110 H90 V110 Q90,135 65,135 H-80 Q-105,135 -105,110Z" fill="${R}" ${O}/>${g(-7,10,1.35,0,logo())}`;
const bottle=()=>`<rect x="-34" y="-175" width="68" height="56" rx="10" fill="${K}" stroke="#55555f" stroke-width="5"/><path d="M-46,-122 H46 Q74,-104 74,-66 V140 Q74,168 46,168 H-46 Q-74,168 -74,140 V-66 Q-74,-104 -46,-122Z" fill="#8D93A1" ${O}/><path d="M-50,-60 V130" stroke="#fff" stroke-opacity=".5" stroke-width="12" stroke-linecap="round"/>${g(6,35,1.12,0,logo())}`;
const patches=()=>`<g transform="translate(0 -62) rotate(-4)"><rect x="-170" y="-52" width="340" height="104" rx="12" fill="${K}"/><rect x="-159" y="-41" width="318" height="82" rx="6" fill="none" stroke="${G}" stroke-width="5" stroke-dasharray="14 9"/>${tx('TU NOMBRE',0,28,82,C)}</g>`+g(-82,82,1.35,0,logo())+`<g transform="translate(82 82) rotate(6)"><path d="M-62,-62 H62 V10 Q62,54 0,78 Q-62,54 -62,10Z" fill="${R}" ${O}/>${tx('EQUIPO',0,14,48,C)}</g>`;
// escena de foto genérica: podio con copa
const foto=(w,h,c)=>`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="${c}"/><circle cx="${w*.24}" cy="${-h*.2}" r="${h*.13}" fill="${G}"/><path d="M${-w/2},${h/2} V${h*.18} L${-w*.2},${-h*.12} L${w*.05},${h*.2} L${w*.25},${h*.02} L${w/2},${h*.25} V${h/2}Z" fill="${K}"/>`;
const plate=()=>`<rect x="-172" y="-125" width="344" height="250" rx="16" fill="#B9BDC7" ${O}/>${foto(290,180,R)}<path d="M-172,60 L60,-125 H120 L-172,110Z" fill="#fff" opacity=".28"/>${[[-157,-110],[157,-110],[-157,110],[157,110]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#5C6270"/>`).join('')}`;
const canvas=()=>`<path d="M-40,-128 L0,-172 L40,-128" fill="none" stroke="#5C6270" stroke-width="7"/><rect x="-140" y="-128" width="280" height="300" fill="#B9834C" ${O}/>${g(0,22,1,0,foto(236,256,'#5C6270'))}`;
// [inicio en la voz, nombre, dibujo]
const IT=[[7.04,'OVERSIZE',over()],[7.77,'SUDADERA',hood(1.15)],[8.52,'ROPA DE NIÑO',kid()],[9.34,'CALCETINES',socks()],[10.08,'CHANCLAS',flips()],[10.62,'BOLSA DE TELA',tote()],[11.52,'TAZA',mugR()],[12.05,'BOTELLA',bottle()],[12.52,'LLAVERO',key(1)],[13.19,'PARCHES DE KIMONO',patches()],[14.36,'PLACA DE ALUMINIO',plate()],[14.8,'LIENZO',canvas()]];
const CX=540,CY=980,RS=332,slot=i=>{const a=(i+1)*Math.PI/6;return[CX+Math.sin(a)*RS,CY-Math.cos(a)*RS]};
const outT=i=>i<11?IT[i+1][0]-.1:15.45;
const cell=i=>[540+((i%3)-1)*186,760+Math.floor(i/3)*204];
const stars=(t,c=G)=>{let s='';for(let i=0;i<46;i++){const x=(i*397)%1080,y=(i*733)%1920,o=.25+.35*Math.sin(t*2.2+i*1.7);s+=`<circle cx="${x}" cy="${y}" r="${2+i%4}" fill="${c}" opacity="${Math.max(.06,o)}"/>`}return s};
const confeti=(t,t0,n,x0,y0)=>{let s='';const q=t-t0;if(q<0)return s;for(let i=0;i<n;i++){const a=i*2.399,v=420+((i*137)%700),x=x0+Math.cos(a)*v*(1-Math.exp(-q*2.2)),y=y0+Math.sin(a)*v*(1-Math.exp(-q*2.2))+q*q*170;s+=`<rect x="-11" y="-6" width="22" height="12" transform="translate(${x} ${y}) rotate(${q*260+i*40})" fill="${[G,C,K,R][i%4]}" opacity="${cl(3.6-q)}"/>`}return s};
const grape=`<g transform="translate(0 10) scale(.86)"><path d="M0,-62 V-88" stroke="#7a5a18" stroke-width="8" stroke-linecap="round"/><path d="M2,-74 Q30,-104 56,-84 Q36,-60 2,-74Z" fill="#6E8B3D"/><ellipse rx="52" ry="64" fill="#C3CF62" stroke="#8A9A35" stroke-width="5"/><ellipse cx="10" cy="14" rx="30" ry="38" fill="#DCE58E" opacity=".6"/><ellipse cx="-20" cy="-28" rx="10" ry="16" transform="rotate(20 -20 -28)" fill="#fff" opacity=".85"/></g>`;
const hanger=`<path d="M0,-178 q0,-26 20,-26 q20,0 14,20 q-4,10 -34,18 L-92,-108 M0,-166 L92,-108" fill="none" stroke="#5C6270" stroke-width="8" stroke-linecap="round"/>`;
function s1(t){let s=bg(C)+grid(K,.05);
 const w=Math.sin(t*3.1)*4;
 s+=`<path d="M-20,905 H1100" stroke="${K}" stroke-width="22"/><path d="M130,905 V1700 M950,905 V1700" stroke="${K}" stroke-width="22"/>`;
 for(let i=0;i<7;i++){const x=70+i*157;const st=-.62+i*.2,q=eo(p(t,st,st+.32)),h=t-st-.3;if(t<st)continue;s+=`<g transform="translate(${x+(1-q)*1150} 902) rotate(${w*(1+.12*i)+(h>0?14*Math.exp(-h*5)*Math.cos(h*16):0)})"><g transform="translate(0 200) scale(.98)">${hanger}${shirt(i%2?'#9A9FAA':'#8D93A1',1)}</g></g>`}
 const z=1+.05*Math.exp(-t*6);
 s+=g(540,350,z,0,tx('¿UN SOLO MODELO',0,0,150,K)+tx('DE CAMISETA?',0,184,204,R));
 const k=bk(p(t,1.5,1.85));if(t>1.5)s+=g(540,1330,k*(t<2.7?1:1-p(t,2.68,2.84)),-6,`<rect x="-330" y="-92" width="660" height="164" fill="${K}"/>`+tx('LA DE SIEMPRE',0,28,146,G));
 const b=bk(p(t,2.74,3.12));if(b>0){s+=g(540,1300,b*(1+.04*Math.sin(t*14)),0,`<circle r="236" fill="${R}"/><path d="M-82,-128 H82 V128 L0,58 L-82,128Z" fill="${t>3.15?C:'none'}" stroke="${C}" stroke-width="20" stroke-linejoin="round"/>`)}
 return s}
function dial(t,k){let s='';const cur=IT.findIndex((q,i)=>t>=q[0]&&t<(i<11?IT[i+1][0]:99));const hit=cur>=0?t-IT[cur][0]:9,b=1+.025*Math.exp(-hit*9);
 s+=`<circle r="${452*b}" fill="none" stroke="${G}" stroke-width="${26+16*Math.exp(-hit*7)}"/><circle r="432" fill="${C}"/><circle r="238" fill="none" stroke="${K}" stroke-opacity=".16" stroke-width="4"/>`;
 for(let i=0;i<60;i++)s+=`<path d="M0,-428 V${i%5?-416:-408}" transform="rotate(${i*6})" stroke="${K}" stroke-width="${i%5?3:7}"/>`;
 if(cur>=0&&hit<.6)s+=`<circle r="${452+hit*190}" fill="none" stroke="${G}" stroke-width="6" opacity="${.7*(1-hit/.6)}"/>`;
 // aguja corta por dentro de los huecos
 let a=cur<0?0:L(cur*30,(cur+1)*30,bk(p(hit,0,.25)));s+=`<g transform="rotate(${a})"><path d="M-20,-214 L0,-250 L20,-214Z" fill="${R}"/></g>`;
 return g(CX,CY,k,0,s)}
function s2(t){let s=bg(K)+stars(t);
 const q=io(p(t,15.55,16.15)); // el reloj se va y entra la tienda
 if(q<1)s+=dial(t,bk(p(t,3.85,4.4))*(1-q));
 if(t>15.6){const w=eo(p(t,15.65,16.25));s+=g(540,L(2300,1000,w),1,0,`<rect x="-318" y="-545" width="636" height="1090" rx="72" fill="#2B2B31" stroke="#4A4A52" stroke-width="5"/><rect x="-292" y="-519" width="584" height="1038" rx="50" fill="${C}"/><path d="M-292,-469 q0,-50 50,-50 H242 q50,0 50,50 V-372 H-292Z" fill="${R}"/>${g(-215,-444,.95,0,logo())}<text x="-150" y="-422" font-family="Bebas" font-size="64" fill="${C}">TIENDA DE TU GYM</text>`)}
 // centro mientras no hay producto
 if(t<7.04){const o=1-p(t,6.9,7.02);s+=g(CX,CY+10,bk(p(t,4.3,4.65))*o,0,tx('12',0,95,330,K));
  const z=bk(p(t,5.5,5.8))*o;s+=g(540,1500,z,-1.5,`<rect x="-400" y="-66" width="800" height="126" fill="${R}"/>`+tx('COSAS PARA TU GIMNASIO',0,34,98))}
 const pick={1:17.55,6:17.95,9:18.35};
 IT.forEach((it,i)=>{const[sx,sy]=slot(i),o0=outT(i),e=io(p(t,o0,o0+.28)),[cx,cy]=cell(i),qq=io(p(t,15.65+i*.025,16.15+i*.025));
  if(t>16)s+=`<rect x="${cx-86}" y="${cy-94}" width="172" height="190" rx="18" fill="${pick[i]&&t>pick[i]?G:'#fff'}" opacity="${p(t,16,16.25)}"/>`;
  if(t<it[0]||t<o0+.1)s+=g(sx,sy,bk(p(t,4.5+i*.06,4.8+i*.06))*(1-p(t,o0-.05,o0+.1)),0,grape);
  if(t>=it[0]){const pop=bk(p(t,it[0]-.02,it[0]+.24));const bx=L(CX,sx,e),by=L(CY,sy,e),bs=L(1.12*pop,.4,e);
   s+=g(L(bx,cx,qq),L(by,cy,qq),L(bs,.43,qq),0,it[2])}
  if(pick[i]&&t>pick[i])s+=g(cx+62,cy-70,bk(p(t,pick[i],pick[i]+.25)),0,`<circle r="34" fill="${R}" stroke="${C}" stroke-width="5"/><path d="M-15,1 L-4,13 L17,-11" fill="none" stroke="${C}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`)});
 const c=IT.findIndex((q,i)=>t>=q[0]&&t<(i<11?IT[i+1][0]:15.55));
 if(c>=0){const n=IT[c][1],w=n.length*42+190,z=.9+.1*bk(p(t,IT[c][0],IT[c][0]+.2));s+=g(540,1502,z,0,`<rect x="${-w/2}" y="-66" width="${w}" height="128" fill="${R}"/><rect x="${-w/2}" y="-66" width="118" height="128" fill="${G}"/>${tx(c+1,-w/2+59,36,104,K)}${tx(n,59,36,104)}`)}
 if(t>18.75){s+=g(540,1090,L(2.2,1,eo(p(t,18.75,18.95))),-7,`<rect x="-400" y="-105" width="800" height="200" fill="${K}" stroke="${G}" stroke-width="10"/>`+tx('SIN PEDIDO MÍNIMO',0,40,124,G),p(t,18.75,18.85))}
 const ci=t<6.9?1:t<9.24?2:t<11.42?3:t<13.09?4:t<15.55?5:6;s+=cap(ci,t);return s}
function s3(t){const t0=19.9;let s=bg(R)+stars(t,C)+confeti(t,20.05,70,540,560);const z=i=>bk(p(t,t0+.08+i*.16,t0+.48+i*.16));
 s+=g(540,400,z(0),0,tx('¿TIENES UN GIMNASIO',0,0,136))+g(540,560,z(1),0,tx('O UNA ACADEMIA?',0,0,176,K));
 s+=g(540,830,z(3),0,tx('BRANDINGCORP',0,0,196)+`<rect x="-396" y="34" width="792" height="12" fill="${G}"/><text y="132" text-anchor="middle" font-family="Osw" font-size="66" fill="${C}">@brandingcorp.es</text>`);
 const b=bk(p(t,21.9,22.25));if(b>0)s+=g(540,1180,b*(1+.025*Math.sin((t-22)*7)),0,`<rect x="-330" y="-98" width="660" height="196" rx="98" fill="${G}"/>`+tx('ESCRÍBENOS',0,54,158,K));
 s+=g(540,1420,bk(p(t,22.6,22.95)),0,tx('FELIZ 2027',0,0,110));return s}
function render(t){let s=t<3.85?s1(t):t<19.9?s2(t):s3(t);
 for(const [c,k] of [[3.85,K],[19.9,R]]){const a=io(p(t,c-.16,c));if(a>0&&t<c)s+=`<rect x="0" y="${1920*(1-a)}" width="1080" height="1920" fill="${k}"/>`}
 document.getElementById('s').innerHTML=s}
