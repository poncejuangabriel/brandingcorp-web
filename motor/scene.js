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
 let ch=[],cur=[],len=0;for(const q of ws){if(len+q[0].length>34){ch.push(cur);cur=[];len=0}cur.push(q);len+=q[0].length+1;if(/[.,:]$/.test(q[0])&&len>12){ch.push(cur);cur=[];len=0}}if(cur.length)ch.push(cur);
 let k=0;ch.forEach((q,j)=>{if(t>=q[0][1]-.05)k=j});const q=ch[k];let ls=[[]],l=0;const tot=q.reduce((s,z)=>s+z[0].length+1,0);for(const z of q){if(tot>21&&l>=tot/2-2&&ls.length<2){ls.push([]);l=0}ls[ls.length-1].push(z);l+=z[0].length+1}
 return ls.map((ln,j)=>`<text x="540" y="${330+j*98+(ls.length==1?45:0)}" font-family="Osw" font-size="82" text-anchor="middle" fill="${C}" stroke="${K}" stroke-width="16" paint-order="stroke">${ln.map(z=>`<tspan fill-opacity="${t>=z[1]-.04?1:.22}">${z[0]}</tspan>`).join(' ')}</text>`).join('')}
const grid=(c,o)=>{let s='';for(let i=1;i<9;i++)s+=`<path d="M${i*120},0 V1920" stroke="${c}" stroke-opacity="${o}"/>`;for(let i=1;i<16;i++)s+=`<path d="M0,${i*120} H1080" stroke="${c}" stroke-opacity="${o}"/>`;return s};
const bg=c=>`<rect width="1080" height="1920" fill="${c}"/>`;
const COL=[C,'#8D93A1',G,'#F7F7F7','#5C6270'];
function sA(t){let s=bg(R)+grid(K,.1);
 for(let i=0;i<17;i++){const r=Math.sin(i*91.7)*.5+.5,st=-.75+i*.115,x=130+((i*311)%830),y=1640-Math.floor(i/4.3)*128-r*45;const q=ei(p(t,st,st+.55));const sq=t>st+.55?1-.1*Math.exp(-(t-st-.55)*9)*Math.cos((t-st-.55)*22):1;s+=g(x,L(-300,y,q),1.12*sq,(r-.5)*90+(1-q)*120,shirt(COL[i%5]))}
 const z=1-.07*Math.exp(-t*7);
 s+=g(540,470,z,0,`<rect x="-500" y="-235" width="1000" height="560" fill="${R}" opacity=".0"/>`+tx('NO COMPRES',0,0,262,C,`stroke="${R}" stroke-width="26" paint-order="stroke"`)+tx('CAMISETAS',0,225,280,K,`stroke="${R}" stroke-width="26" paint-order="stroke"`)+`<path d="M-440,132 L${L(-440,440,io(p(t,.95,1.3)))},112" stroke="${C}" stroke-width="30" stroke-linecap="round" opacity="${t>.95?1:0}"/>`);
 s+=g(540,820,bk(p(t,1.45,1.85)),-2,`<rect x="-330" y="-62" width="660" height="116" fill="${K}"/>`+tx('PARA TU GIMNASIO',0,34,104,G));return s}
function box(t){const cx=0;let s='';const q=io(p(t,4.35,4.75));
 s+=`<path d="M-330,-150 L330,-150 L290,-230 L-290,-230Z" fill="#6F4A28"/>`;
 const lab=['XXL','XS','XXL','S','XXL'];for(let i=0;i<5;i++){const st=2.75+i*.3,e=ei(p(t,st,st+.45));if(t>st)s+=g([-150,130,-40,170,20][i],L(-900,-150+[10,0,-25,20,-10][i]+q*150,e),.92,[-14,18,6,-22,-5][i]+(1-e)*70,shirt(COL[i],0,lab[i]))}
 s+=`<path d="M-330,-150 H330 V270 H-330Z" fill="#B9834C" stroke="${K}" stroke-width="6"/><path d="M-330,-150 H330 V-90 H-330Z" fill="${K}" opacity=".12"/>`;
 const f=(d)=>`<path d="M${d*330},-150 L${d*L(520,4,q)},${L(-90,-168,q)-Math.sin(q*3.14)*170} L${d*L(500,4,q)},${L(-20,-150,q)-Math.sin(q*3.14)*170} Z" fill="#CF9A60" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;s+=f(-1)+f(1);
 const k=p(t,4.78,4.95);if(k>0)s+=g(0,70,L(2.4,1,eo(k)),-9,`<rect x="-250" y="-78" width="500" height="150" fill="none" stroke="${R}" stroke-width="14"/>`+tx('SIN VENDER',0,45,138,R),k);return s}
const PX=540,PY=1010;
function phone(t){const l=i=>bk(p(t,7.95+i*.13,8.35+i*.13));const tap=p(t,9.75,9.9)-p(t,10,10.2);
 const cell=(x,y,c,n,s,h)=>`<g transform="translate(${x} ${y})"><rect x="-125" y="-150" width="250" height="300" rx="22" fill="${h?G:'#fff'}"/>${g(0,-28,s,0,c)}${tx(n,0,132,44,K)}</g>`;
 const pop=i=>bk(p(t,6.55+i*.12,6.95+i*.12));const c=(i,x,y,a,n,s,h)=>g(x,y,pop(i),0,cell(0,0,a,n,s,h));
 return `<rect x="-315" y="-560" width="630" height="1120" rx="74" fill="#2B2B31" stroke="#4A4A52" stroke-width="5"/><rect x="-288" y="-533" width="576" height="1066" rx="52" fill="${C}"/><path d="M-288,-481 q0,-52 52,-52 H236 q52,0 52,52 V-350 H-288Z" fill="${K}"/>`
 +(l(0)>0?g(-205,-436,l(0)*1.05,0,logo()):`<circle cx="-205" cy="-436" r="48" fill="none" stroke="#777" stroke-width="4" stroke-dasharray="10 9"/>`)+`<text x="-135" y="-415" font-family="Bebas" font-size="66" fill="${C}">TIENDA DE TU GYM</text>`
 +c(0,-140,-170,shirt('#8D93A1',l(1)),'CAMISETA',.55,t>9.85)+c(1,140,-170,hood(l(2)),'SUDADERA',.55)+c(2,-140,150,mug(l(3)),'TAZA',.6)+c(3,140,150,key(l(4)),'LLAVERO',.6)
 +g(0,415,1-tap*.0,0,`<rect x="-250" y="-62" width="500" height="124" rx="62" fill="${t>9.85?R:'#C9C4BA'}"/>${tx('PEDIR LA MÍA',0,24,72,t>9.85?C:'#8a857c')}`)}
function press(t){const d=io(p(t,11.05,11.35))-io(p(t,11.85,12.1));let s='';
 s+=`<rect x="-330" y="215" width="660" height="70" rx="16" fill="#3A3A42" stroke="${K}" stroke-width="6"/><rect x="-250" y="285" width="500" height="150" rx="14" fill="${R}"/>${tx('BRANDINGCORP',0,385,92)}`;
 return [s,g(0,L(-430,-70,d),1,0,`<rect x="-26" y="-190" width="52" height="190" fill="#6b6b75"/><rect x="-290" y="-70" width="580" height="92" rx="18" fill="#4A4A54" stroke="${K}" stroke-width="6"/><rect x="-270" y="22" width="540" height="24" fill="${G}"/>`),d]}
const gym=()=>`<rect x="-330" y="-300" width="660" height="560" fill="#2F3038" stroke="${K}" stroke-width="6"/><rect x="-370" y="-350" width="740" height="150" rx="12" fill="${G}"/>${tx('TU GIMNASIO',0,-232,136,K)}<rect x="-280" y="-150" width="250" height="260" fill="#7FA6B8"/><rect x="60" y="-150" width="210" height="410" fill="#17171b"/><path d="M-240,60 H-70 M-240,30 V90 M-215,15 V105 M-95,15 V105 M-70,30 V90" stroke="${K}" stroke-width="16"/>`;
function sBCD(t){let s=bg(K)+grid(C,.045);
 const u=io(p(t,5.75,6.55));
 if(t<6.5)s+=g(540,1120,L(1.12,0.15,ei(u)),u*180,box(t),1-p(u,.6,.9));
 s+=`<ellipse cx="540" cy="1665" rx="360" ry="22" fill="#000" opacity=".5"/>`;
 if(t>5.9&&t<11){const w=io(p(t,10.35,10.85));s+=g(L(540,-500,w),PY,bk(p(t,6,6.6)),(1-eo(p(t,5.9,6.6)))*-180-w*14,phone(t))
  const c=eo(p(t,9.2,9.75));if(t>9.2&&t<10.5)s+=g(L(900,400,c),L(1750,900,c),1-.18*(p(t,9.75,9.85)-p(t,9.95,10.1)),0,`<circle r="52" fill="${R}" fill-opacity=".9" stroke="${C}" stroke-width="8"/>`,1-p(t,10.3,10.5));
  if(t>9.85)s+=g(400,900,1+p(t,9.85,10.3)*2,0,`<circle r="55" fill="none" stroke="${R}" stroke-width="8"/>`,1-p(t,9.85,10.3))}
 if(t>10.4&&t<12.75){const w=eo(p(t,10.4,10.95)),o=io(p(t,12.25,12.7));const [a,b,d]=press(t);
  s+=g(L(1500,540,w)-o*1300,1180,1.12,0,a);
  const l=t>11.6?1:0;s+=g(540,L(1010,1210,w)-(o>0?Math.sin(o*3.1)*120:0),L(.5,1.32,w)*(1-o*.45),0,shirt('#8D93A1',l));
  s+=g(L(1500,540,w)-o*1300,1180,1.12,0,b);
  if(t>11.85)for(let i=0;i<6;i++){const q=p(t,11.85+i*.03,12.5);s+=g(290+i*100,1080-q*260,.5+q*1.3,0,`<circle r="38" fill="${C}"/>`,.32*(1-q))}}
 if(t>12.25){const w=eo(p(t,12.3,12.85));s+=g(L(1700,540,w),1230,1.25,0,gym());
  const m=p(t,12.7,13.35);const e=io(m);if(m<1||t<13.4)s+=g(L(540,745,e),L(1210,1330,e)-Math.sin(e*3.14)*190,L(.72,.38,e),e*14,shirt('#8D93A1',1),1-p(t,13.3,13.4));
  if(t>13.35)s+=g(745,1330,bk(p(t,13.35,13.65))*1.5,0,`<circle r="70" fill="${R}" stroke="${C}" stroke-width="8"/><path d="M-32,2 L-8,27 L36,-24" fill="none" stroke="${C}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`)}
 s+=cap(t<5.6?1:t<9.04?2:3,t);return s}
function sE(t){let s=bg(G)+grid(K,.09);const b=t>14.92;const a=b?14.92:13.8;const z=bk(p(t,a,a+.32));
 s+=`<g transform="translate(540 1070) scale(${L(.55,1,z)})">${tx('0',0,250,1050,K)}</g>`;s+=g(540,1470,z,-2,b?`<rect x="-300" y="-125" width="600" height="190" fill="${R}"/>`+tx('STOCK',0,32,210):`<rect x="-420" y="-115" width="840" height="170" fill="${R}"/>`+tx('PEDIDO MÍNIMO',0,28,172));return s}
function sF(t){let s=bg(K)+grid(C,.045);const z=i=>bk(p(t,15.95+i*.16,16.35+i*.16));
 s+=g(540,450,z(0),0,tx('¿TIENES UN',0,0,230))+g(540,680,z(1),0,tx('GIMNASIO?',0,0,280,G));
 const m='Hola, tengo un gimnasio',n=Math.floor(p(t,17.35,18.5)*m.length),snt=t>18.75;
 s+=g(540,900,bk(p(t,17.1,17.5)),0,`<rect x="-430" y="-70" width="860" height="140" rx="70" fill="${snt?R:D}" stroke="${snt?R:'#55555f'}" stroke-width="5"/><text x="-375" y="22" font-family="Osw" font-size="58" fill="${C}">${m.slice(0,n)}${!snt&&Math.floor(t*3)%2?'|':''}</text><g transform="translate(365 0) scale(${snt?1.15:1})"><circle r="48" fill="${snt?C:R}"/><path d="M-20,16 L22,-2 L-20,-20 L-12,-2Z" fill="${snt?R:C}"/></g>`);
 s+=g(540,1195,bk(p(t,16.6,17)),0,tx('BRANDINGCORP',0,0,190,C)+`<rect x="-385" y="28" width="770" height="10" fill="${R}"/><text y="112" text-anchor="middle" font-family="Osw" font-size="56" fill="${G}">@brandingcorp.es</text>`);
 return s}
function render(t){let s;
 if(t<2.6)s=sA(t);else if(t<13.8)s=sBCD(t);else if(t<15.85)s=sE(t);else s=sF(t);
 // barrido entre planos
 for(const [c,k] of [[2.6,K],[13.8,G],[15.85,K]]){const a=io(p(t,c-.16,c));if(a>0&&t<c)s+=`<rect x="0" y="${1920*(1-a)}" width="1080" height="1920" fill="${k}"/>`}
 document.getElementById('s').innerHTML=s}
