// PANTALLA: estado, carga de libros, tres niveles (pasaje, oración, palabra), taller del verbo y preguntas.
{
const $=i=>document.getElementById(i),quieto=matchMedia('(prefers-reduced-motion:reduce)');
const LN=Object.fromEntries('MAT Mateo;MRK Marcos;LUK Lucas;JHN Juan;ACT Hechos;ROM Romanos;1CO 1 Corintios;2CO 2 Corintios;GAL Gálatas;EPH Efesios;PHP Filipenses;COL Colosenses;1TH 1 Tesalonicenses;2TH 2 Tesalonicenses;1TI 1 Timoteo;2TI 2 Timoteo;TIT Tito;PHM Filemón;HEB Hebreos;JAS Santiago;1PE 1 Pedro;2PE 2 Pedro;1JN 1 Juan;2JN 2 Juan;3JN 3 Juan;JUD Judas;REV Apocalipsis'.split(';').map(x=>[x.slice(0,3),x.slice(4)]));
let IDX,LEX,PORLEMA={},LIBROS={},Vs=null,T=[],SE=[];
const pide=async f=>{const r=await fetch('t/'+f+'.json');if(!r.ok)throw Error(r.status);return r.json()};
const versos=(b,c)=>{const n=IDX[b][c-1];return Array.isArray(n)?n:Array.from({length:n},(_,i)=>i+1)};
const orden=(c,v)=>c*1000+v,varios=()=>!!E.fin;
const rango=(b,c,v,f)=>LN[b]+' '+c+':'+v+(f?'–'+(f[0]!=c?f[0]+':':'')+f[1]:'');
const cita=()=>rango(E.lib,E.cap,E.ver,E.fin);
const lista=(b,c,v,f)=>{const o=[];for(let k=c;k<=(f?f[0]:c);k++)for(const x of versos(b,k))if(orden(k,x)>=orden(c,v)&&orden(k,x)<=(f?orden(...f):orden(c,v)))o.push([k,x]);return o};
function unVerso(D,c,ver){
 const id=`${E.lib}.${c}.${ver}`,[O,u,t,trad]=D.c[c][ver];
 const v={id,c,n:ver,trad:TRADUCCION[id]||trad,propia:!!TRADUCCION[id],filas:O.map((o,i)=>({r:D.s[o[0]],n:o[1],u:o[2],vs:id,cab:i?null:[c,ver]}))};
 v.U=u.map(a=>{const m=a[3].split(' ').at(-1).split('-');return{w:a[0],p:a[1],f:a[2],m:a[3],vi:a[4],k:(m.length>2||/^[NATDRXIFSKQCP]$/.test(m[0]))?((a[4]<0?m[1]:m[2])||'').replace(/\d/g,'')[0]:'',...(a[4]<0?{g:[a[5],a[6]]}:{gv:a[5],ge:a[6]})}});
 const par={};                                           // ἰδού: partícula, se coloca de una vez; no se analiza como verbo
 v.U.forEach((x,q)=>{if(x.vi<0)return;const li=D.v[x.vi][0];if(LEX[li][0]!='ἰδού'){x.vb=leeVerbo(D,LEX,x);return}par[q]=li;x.vi=-1;x.k='';x.f='par';x.g=[x.gv[0],x.ge[0]]});
 v.T=t.map(x=>({x:x[0]=='V'&&x[2][0] in par?['I',x[1],x[2],-1,par[x[2][0]]]:x[0]=='0'&&x[3] in par?['X',x[1],[]]:x}));armaPreguntas(v,LEX,PORLEMA);v.T=v.T.filter(t=>t.x[0]!='X');v.se=sentido(v);for(const t of[...v.T,...v.se])t.vs=id;return v;
}
async function carga(){
 LIBROS[E.lib]??=pide(E.lib).catch(e=>{delete LIBROS[E.lib];throw e});
 const D=await LIBROS[E.lib],V={filas:[],U:[],T:[],de:[],versos:[]},se=[];
 for(const [c,n] of lista(E.lib,E.cap,E.ver,E.fin)){            // une los versículos corriendo los índices
  const v=unVerso(D,c,n),u0=V.U.length,f0=V.filas.length;
  v.filas.forEach(f=>f.u=f.u.map(q=>q+u0));v.T.forEach(t=>{t.u=t.u.map(q=>q+u0);if(t.v>=0)t.v+=u0;if(t.nuc>=0)t.nuc+=u0;t.fila+=f0});
  V.filas.push(...v.filas);V.U.push(...v.U);V.T.push(...v.T);V.versos.push({u0,u1:u0+v.U.length,id:v.id,c,n,trad:v.trad,propia:v.propia});se.push(...(E.fin?v.se.slice(0,1):v.se));
 }
 V.T.forEach(t=>t.u.forEach((q,j)=>V.de[q]=[t,j]));Vs=V;SE=se;T=[...V.T,...SE];
}
// ---- estado
const TODO={V:1,S:1,M:1,P:1,D:1,K:1,Z:0,x:1,t:1,v:1,m:1,p:1,c:1};
const ENF={'Todo':TODO,'Solo verbos':{...TODO,S:0,M:0,P:0,D:0,K:0},'Solo preposiciones':{...TODO,V:0,S:0,M:0,D:0,K:0},'Solo estructura':{...TODO,V:0}};
const nuevo=()=>({lib:'JHN',cap:3,ver:16,fin:null,modo:'q',on:{...TODO},S:{},foco:null,niv:null,glo:'dos',fun:true,esp:true,hoja:false,lec:false,vis:{},pis:false,R:{},P:{},M:{},son:true,pun:true});
let E=nuevo(),his=[],espera=null,mal=new Set(),nu=null,reloj=0,previo=null;
const est=t=>E.S[t.id]||{i:0,sk:{},f:0},sobre=(t,k)=>est(t).f||E.on[k];
const eff=t=>{let i=est(t).i;while(i<t.pasos.length&&(t.pasos[i].auto||!sobre(t,t.pasos[i].k)))i++;return i};
const hecha=t=>eff(t)>=t.pasos.length,activa=t=>est(t).f||E.on[t.L],gris=(t,i)=>!t.pasos[i].auto&&(est(t).sk[i]||!sobre(t,t.pasos[i].k));
const actual=()=>{const f=T.find(t=>t.id==E.foco);if(f&&activa(f)&&!hecha(f))return f;return T.find(t=>activa(t)&&!hecha(t))};
const enCurso=()=>espera?T.find(x=>x.id==espera.id):actual();
const guardar=()=>{try{localStorage.setItem('raiz-griego-2',JSON.stringify(E))}catch{}};
// ---- lectura: la traducción de cada palabra queda oculta y se abre o se cierra al tocarla
const abierta=q=>!E.lec||!!E.vis[q],glosa=(t,q)=>{const u=Vs.U[q];return t.vb?(k=>[t.vb.g[k],t.vb.ge[k]])(activa(t)?eff(t):t.vb.g.length-1):u.g};
const idioma=()=>E.lec&&E.glo=='no'?'dos':E.glo;
const foto=()=>{his.push(JSON.stringify({...E,M:undefined}));if(his.length>200)his.shift()};
const nivel=()=>{const t=enCurso();if(!t)return 'pasaje';if(E.niv=='palabra'&&!t.vb)return 'oracion';return E.niv||(t.vb?'palabra':t.L=='Z'?'pasaje':'oracion')};

// Letras vivas -> casillas finales. Las que luego caen o se funden (ἐσ- en ἦν) no tienen casilla propia: ocupan la libre más cercana o comparten.
function reparte(L,F){
 const A={},pro=new Set(F.map(z=>z.q)),mios=L.filter(x=>pro.has(x.q));for(const x of mios)A[x.q]={...x};
 let ult=-1;                                             // última casilla usada, de izquierda a derecha
 for(const x of L){if(pro.has(x.q)){ult=F.findIndex(z=>z.q==x.q);continue}
  const sig=mios.find(m=>m.q>x.q),tope=sig?F.findIndex(z=>z.q==sig.q):F.length,lib=[];for(let i=ult+1;i<tope;i++)lib.push(i);
  const i=lib.find(i=>F[i].q>x.q)??lib[0];
  if(i!=null){A[F[i].q]={...x};ult=i}
  else if(sig){const y=A[sig.q],k=y.pre||0;y.v=y.v.slice(0,k)+x.v+y.v.slice(k);y.pre=k+x.v.length}
  else if(ult>=0){const y=A[F[ult].q];y.v+=x.v}}
 return A;
}
// ---- letras de una unidad: [{ch,c,g}] o null = espacio
function letras(q){
 const un=Vs.U[q],[t,j]=Vs.de[q],fin=[...un.w],pl=[...pelar(un.w)],n=eff(t),k0=un.f;
 const todo=g=>fin.map(ch=>ch==' '?null:{ch,c:k0,g});
 if(!activa(t)&&est(t).i<t.pasos.length)return todo(true);
 if(t.vb){
  const b=t.vb,ult=2*b.pasos.length,lista=hecha(t),F=vivas(b,ult),A=reparte(vivas(b,2*n),F);
  const r=F.map((z,i)=>{const x=A[z.q];if(!x)return{ch:''};const g=x.k!='r'&&gris(t,b.ks.indexOf(x.k));return{ch:lista?fin[i]:x.v,c:lista&&espera?.id!=t.id?k0:x.k,c2:lista&&espera?.id!=t.id?null:x.ant,g}});
  for(let i=r.length;i<fin.length;i++)r.push(lista?{ch:fin[i],c:k0}:{ch:''});return r;
 }
 const prep=t.x[0]=='P',ini=prep&&j==1?1:0;
 if(n<=ini)return fin.map(ch=>ch==' '?null:{ch:''});
 const cs=t.pasos.findIndex(p=>p.k=='c'),conCaso=cs>=0&&!(prep&&j==0);
 if(!conCaso||n>cs)return todo(!!(gris(t,ini)&&(!conCaso||gris(t,cs))));
 const voc=[...t.pasos[ini].o.find(o=>o.ok).t],lem=voc.map(pelar),d=pl.indexOf(' ')+1;
 return pl.map((ch,i)=>ch==' '?null:{ch:i>=d&&lem.slice(0,i-d+1).join('')==pl.slice(d,i+1).join('')?(i==d&&fin[i]!=fin[i].toLowerCase()?voc[0].toUpperCase():voc[i-d]):'',c:k0,g:gris(t,ini)});
}
const nombra=q=>{const u=Vs.U[q],[t]=Vs.de[q];return hecha(t)||!activa(t)?u.w:E.lec&&u.vb?u.vb.lem:`«${(u.vb?u.vb.g.at(-1):u.g[0]).split(', ')[0]}»`};
const pon=(s,t)=>s.replace('{v}',t.v>=0?nombra(t.v):'esto').replace('{n}',t.nuc>=0?nombra(t.nuc):'esto');
const todas=()=>Vs.U.map((_,q)=>letras(q).map(x=>x?x.ch||'·':' '));

// ---- página: las oraciones
const gloHTML=g=>!g||idioma()=='no'?'':idioma()=='dos'?`<b>${g[0]}</b><em>${g[1]}</em>`:`<b>${g[idioma()=='es'?0:1]}</b>`;
const filaDe=t=>t.L=='Z'?null:t.fila;
function pagina(){
 const a=enCurso(),z=nivel(),oa=a?filaDe(a):null;
 const gl=g=>gloHTML(g);
 $('pag').className=z+(E.esp?'':' noesp');
 const va=a&&a.vs;
 $('pag').innerHTML=Vs.filas.map((o,c)=>{if(z!='pasaje'&&o.vs!=va)return '';const on=c===oa,det=z=='pasaje'||on&&z=='oracion',us=o.u;
  const ve=us.map(q=>{const [t,j]=Vs.de[q];return !!(t.vb||!activa(t)||eff(t)>(t.x[0]=='P'?j:0))}),fu=us.map(q=>Vs.U[q].f=='neg'?'adj':Vs.U[q].f);
  const tramo=u=>{let a=u,b=u;while(a>0&&ve[a-1]&&fu[a-1]==fu[u]&&fu[u]!='con')a--;while(b<us.length-1&&ve[b+1]&&fu[b+1]==fu[u]&&fu[u]!='con')b++;return[a,b]};
  return `<div class="ora${o.n?' sub':''}${on?' on':''}" style="--n:${o.n};--nc:${us.reduce((s,q)=>s+[...Vs.U[q].w].length+1,-1)}">${det||o.cab&&varios()?`<small>${o.cab&&varios()?`<b class="nv">${o.cab[1]==1||c==0?o.cab.join(':'):o.cab[1]}</b> `:''}${det?o.r:''}</small>`:''}<div class="li">`+us.map((q,u)=>{
   const un=Vs.U[q],[t,j]=Vs.de[q],ls=letras(q),n=eff(t),act=a===t,ult=u==us.length-1,vista=ve[u];
   const lleno=ls.every(x=>!x||x.ch)&&(hecha(t)||!activa(t)||t.x[0]=='P'&&j==0&&n>0);
   const g=t.vb?(k=>[t.vb.g[k],t.vb.ge[k]])(activa(t)?n:t.vb.g.length-1):un.g,s=t.vb&&T.find(x=>x.x[0]=='0'&&x.v==q),el=s&&activa(s)&&hecha(s)?`<small class="tac">sujeto: ${s.sin}</small>`:'';
   const antes=nu&&[...nu[q]];
   const ch=ls.map((x,p)=>!x?'<span class="cel esp"><i></i></span>':`<span class="cel${x.ch?' v':''}${[...x.ch].length>1?' jun':''}${x.g?' gris':x.c2?' dos':''}${antes&&x.ch&&antes[p]!=x.ch?' nu':''}" style="--c:var(--${x.ch?x.c||un.f:'line'});--c2:var(--${x.c2||'line'})"><i>${x.ch}${un.p&&p==ls.length-1&&lleno?`<u>${un.p}</u>`:''}</i></span>`).join('')+(ult?'':'<span class="cel esp"><i></i></span>');
   let fn='';if(E.fun&&det&&vista&&abierta(q)){const [x,y]=E.lec?[u,u]:tramo(u),m=x+Math.floor((y-x)/2);fn=`<span class="co${u==x?' a':''}${u==y?' z':''}${u==m?'':' sin'}" style="--cf:var(--${un.f})"><span>${FUN[un.f]}</span></span>${el}`}
   return `<button class="un${act?' act':''}" data-u="${q}" style="--ca:var(--${colT(t)})" aria-label="${lleno?un.w:'Palabra por construir'}${vista&&g?abierta(q)?': '+g[0]:': toca para ver la traducción':''}"><span class="fila">${ch}</span><span class="gl" style="margin-inline-end:${ult?0:'var(--c0)'}"${det||z=='palabra'?'':' hidden'}>${!vista?'':abierta(q)?gl(g)+fn:'<span class="pun">·&nbsp; ·&nbsp; ·</span>'}</span></button>`}).join('')+'</div></div>'}).join('')+(a?'':aparato());
}
// color de la tarea, como las etiquetas del PDF
const colT=(t,i=eff(t))=>t.vb?(t.pasos[i]||t.pasos.at(-1)).k:t.u.length?({M:'com',P:'adj',D:'adj',K:'con'})[t.L]||Vs.U[t.u[0]].f:t.L=='Z'?'v':'suj';
function aparato(){
 const l=SE.filter(x=>est(x).el!=null).map(x=>`<p>${x.pasos[0].q} <b>${x.pasos[0].o[est(x).el].t}</b></p>`).join('');
 const t=Vs.versos.filter(v=>v.trad),rv=t.some(v=>!v.propia),pr=t.some(v=>v.propia);
 if(E.lec&&t.length&&!E.vis.tr)return `<div id="apa"><button data-tr="1" aria-expanded="false">Ver la traducción del ${t.length>1?'pasaje':'versículo'}</button>${l?`<p><b>Tu lectura</b></p>${l}`:''}</div>`;
 return `<div id="apa">${E.lec&&t.length?'<button data-tr="1" aria-expanded="true">Ocultar la traducción</button>':''}${t.map(v=>`<p><span class="num">${v.c}:${v.n}</span>${v.trad}</p>`).join('')}${rv?'<p class="nl">Reina-Valera 1909, como apoyo. Traduce otro texto griego: puede diferir del SBLGNT.</p>':''}${pr?`<p class="nl">${rv?'Juan 3:16-17: t':'T'}raducción de trabajo, para revisar.</p>`:''}${l?`<p><b>Tu lectura</b></p>${l}`:''}</div>`;
}

// ---- página: solo el texto griego, que se llena palabra por palabra
function hoja(){
 const h=$('hoja');h.hidden=!E.hoja;$('b-hoja').setAttribute('aria-pressed',!!E.hoja);if(!E.hoja){h.innerHTML='';return}
 const a=enCurso(),pos=h.scrollTop;
 const pal=q=>{const un=Vs.U[q],[t,j]=Vs.de[q],ls=letras(q),act=t===a;
  const lista=ls.every(x=>!x||x.ch)&&(hecha(t)||!activa(t)||t.x[0]=='P'&&j==0&&eff(t)>0);
  const sal=lista&&ls.some(x=>x&&x.g),bien=lista&&!sal;   // lo saltado queda en blanco: solo se ve lo construido
  const nw=nu&&bien&&nu[q].join('')!=ls.map(x=>x?x.ch||'·':' ').join(''),cl=[bien?'':'fa',act?'act':'',sal?'g':'',nw?'nw':''].join(' ').trim();
  const tx=bien?un.w+un.p:[...un.w].map((ch,i)=>ls[i]?.ch&&!ls[i].g?`<i class="y">${ls[i].ch}</i>`:`<i>${ch}</i>`).join('')+`<i>${un.p}</i>`;
  const ab=E.lec&&bien&&E.vis[q],un2=Vs.U[q];
  return `<button class="${cl}${ab?' ab':''}" data-u="${q}"${E.lec&&bien?` aria-expanded="${!!ab}"`:''}${act?` style="--ca:var(--${colT(t)})"`:''} aria-label="${bien?un.w:sal?'Palabra saltada':'Palabra por construir'}">${ab?`<span>${tx}</span><span class="gv" lang="es">${gloHTML(glosa(t,q))}${E.fun?`<small style="color:var(--${un2.f})">${FUN[un2.f]}</small>`:''}</span>`:tx}</button>`};
 let ca=0;
 h.innerHTML=`<p class="ci">${cita()}</p><p class="tx" lang="grc">`+Vs.versos.map(v=>{const pri=v.c!=ca;ca=v.c;let o='<span class="jt">'+(pri?`<span class="cp">${v.c}</span>`:'');if(!pri||v.n!=1)o+=`<sup>${v.n}</sup>`;for(let q=v.u0;q<v.u1;q++)o+=(q>v.u0?' ':'')+pal(q)+(q==v.u0?'</span>':'');return o}).join(' ')+'</p>';
 const e=h.querySelector('.act'),dk=$('dock').offsetHeight,ancho=innerWidth>=1000;
 h.style.maxHeight=ancho&&a?Math.max(260,innerHeight-dk-(h.parentNode.getBoundingClientRect().top+scrollY)-24)+'px':'';h.scrollTop=pos;
 if(e&&!ancho){const y=e.getBoundingClientRect();if(y.top<50||y.bottom>innerHeight-dk-16)scrollBy(0,y.top-Math.max(50,(innerHeight-dk)*.4))}
 if(e&&h.scrollHeight>h.clientHeight+2){const y=e.getBoundingClientRect(),b=h.getBoundingClientRect();if(y.top<b.top+40||y.bottom>b.bottom-60)h.scrollTop+=y.top-b.top-b.height*.4}
}
// ---- taller del verbo
const NOM={r:'raíz',x:'prefijo',t:'tiempo',v:'voz',m:'modo',p:'persona'};
const nomPz=(k,l,b)=>{const fin=l.some(x=>x.k=='p');if(k=='p')return b.M=='P'?'forma':NOM.p;if(k=='m'){const m={I:'aumento',P:'participio',N:'infinitivo',O:'optativo'}[b.M]||'modo';return fin?(b.M=='P'?'participio y forma':m+' y persona'):m}return NOM[k]};
let mesa={};                                             // casilla -> elemento, para mover cada letra desde donde estaba
function dibuja(t,tm,mover){
 const pie=$('pie'),b=t.vb,L=vivas(b,tm),antes={};
 for(const q in mesa){const e=mesa[q].e;if(e.isConnected)antes[q]={v:mesa[q].v,r:e.getBoundingClientRect()}}
 const sk=k=>{const i=b.ks.indexOf(k);return i>=0&&i<eff(t)&&gris(t,i)};
 const pz=[];for(const x of L){if(pz.length&&pz.at(-1).k==x.nace)pz.at(-1).l.push(x);else pz.push({k:x.nace,l:[x]})}
 pie.innerHTML=pz.map(p=>`<div class="pz${sk(p.k)?' gris':''}" style="--c:var(--${p.k})"><span>${p.l.map(x=>`<b data-q="${x.q}"${x.k!=p.k?` class="dos" style="--c:var(--${x.k});--c2:var(--${p.k})"`:''}>${x.v}</b>`).join('')}</span><small lang="es">${nomPz(p.k,p.l,b)}</small></div>`).join('');
 mesa={};pie.querySelectorAll('b').forEach(e=>mesa[e.dataset.q]={e,v:e.textContent});
 if(!mover||quieto.matches)return;
 const base=pie.getBoundingClientRect(),cae=o=>{const e=document.createElement('span');e.className='fan';e.textContent=o.v;e.style.cssText=`left:${o.r.left-base.left}px;top:${o.r.top-base.top}px`;pie.append(e);
  e.animate([{transform:'none',opacity:1},{transform:`translateY(${o.r.height*.75}px) rotate(9deg)`,opacity:0}],{duration:700,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).onfinish=()=>e.remove()};
 const caen=Object.keys(antes).filter(q=>!mesa[q]||pelar(mesa[q].v)!=pelar(antes[q].v));caen.forEach(q=>cae(antes[q]));
 for(const q in mesa){const {e,v}=mesa[q],o=antes[q];
  if(o&&pelar(o.v)==pelar(v)){const dx=o.r.left-e.getBoundingClientRect().left;if(Math.abs(dx)>1)e.animate([{transform:`translateX(${dx}px)`},{transform:'none'}],{duration:560,easing:'cubic-bezier(.3,.7,.2,1)'});
   if(o.v!=v){e.classList.add('ace');e.animate([{fontSize:'calc(var(--L)*.66)'},{fontSize:'calc(var(--L)*.86)',offset:.4},{fontSize:'calc(var(--L)*.66)'}],{duration:900,delay:300})}}
  else{e.classList.add('nv');e.animate([{transform:'translateY(-28%)',opacity:0},{transform:'none',opacity:1}],{duration:560,delay:caen.length?480:0,fill:'backwards',easing:'cubic-bezier(.2,.8,.3,1)'})}}
}
const cambia=(b,n)=>n&&(b.fr[2*n]!=b.fr[2*n-2]);
function mueve(t,n){                                   // repite el paso n: del cuadro anterior al final
 clearTimeout(reloj);const b=t.vb,f=[2*n-1,2*n].filter(x=>b.fr[x]!=null);dibuja(t,2*n-2);
 const sig=k=>{if(k>=f.length)return;dibuja(t,f[k],true);reloj=setTimeout(()=>sig(k+1),1150)};reloj=setTimeout(()=>sig(0),quieto.matches?0:260);
}
function taller(anima){
 const t=enCurso(),ver=t&&t.vb&&nivel()=='palabra';$('tal').hidden=!ver;if(!ver){clearTimeout(reloj);previo=null;return}
 const b=t.vb,n=espera?espera.i+1:eff(t),i=espera?espera.i:n,clave=t.id+n+JSON.stringify(est(t).sk);
 $('pie').style.setProperty('--k',Math.max(5,...Object.keys(b.fr).map(x=>[...b.fr[x]].length)));
 $('tin').innerHTML=`<b lang="grc">${b.lem}</b><span>${!abierta(t.u[0])?'·&nbsp; ·&nbsp; ·':E.glo=='en'?b.ge[n]:b.g[n]}</span>${espera&&cambia(b,n)?'<button id="otra">Ver el cambio otra vez</button>':''}`;
 if(anima&&cambia(b,n))mueve(t,n);else if(previo!=clave){clearTimeout(reloj);dibuja(t,2*n)}
 previo=clave;
 $('eq').innerHTML=(espera?(b.eq[n]?`<span lang="grc">${b.eq[n]}</span>`:pelar(b.fr[2*n])!=pelar(b.fr[2*n-2])?'':'<span class="nl">Este paso no añade letras.</span>')+(b.ac[n]?`<span class="nl">${b.ac[n]}</span>`:''):'')+(b.duda?'<span class="nl">Forma dudosa: las reglas no la dividen con seguridad.</span>':'');
 const et=k=>k<0?'Raíz':t.pasos[k].caso?'Forma':nomPaso(t.pasos[k].k);
 $('his').innerHTML=[-1,...t.pasos.keys()].map(k=>{const ya=k<n,c=k<0?'r':t.pasos[k].k,w=ya?b.fr[2*k+2]:'';
  return ya?`<li><button data-h="${k+1}" style="--c:${k>=0&&gris(t,k)?'var(--soft)':`var(--${c})`}"${k<0?' title="Empezar desde la raíz"':''}><small>${et(k)}</small><em lang="grc">${w}</em><span class="reg">${b.reg[k+1]}</span></button></li>`:`<li><span class="s${k==i?' ah':''}" style="--c:var(--${c})"><small>${et(k)}</small><em>…</em></span></li>`}).join('');
}

// ---- pregunta
// lectura en la tarjeta: la traducción de las opciones y de los mensajes queda tapada; se ve al tocar los puntos
const PUN='·&nbsp; ·&nbsp; ·',vistas=new Set(),tapado=g=>`<button class="tap" data-tap="${g}" aria-label="Ver la traducción">«${PUN}»</button>`;
const tapa=(s,todo)=>!E.lec?s:s.replace(todo?/()«([^»]+)»/g:/(, |En el texto: |con |: (?=«¡))«([^»]+)»/g,(_,a,g)=>a+tapado(g));
const conPis=()=>E.pis&&!E.lec;
const opcion=(o,cl)=>{const k=o.k,b=`<button data-o="${k}"${cl}><span${o.g?' class="gr" lang="grc"':''}>${o.t}</span>`;if(!E.lec||!o.g||!o.s||o.gr)return b+(o.s?`<small${o.gr?' lang="grc"':''}>${o.s}</small>`:'')+'</button>';
 const c=enCurso().id+':'+eff(enCurso())+':'+k,v=vistas.has(c);return `<span class="opl">${b}</button><button class="tap" data-ver="${c}" data-s="${o.s}" aria-expanded="${v}" aria-label="Traducción de ${o.t}">${v?o.s:PUN}</button></span>`};
$('dock').addEventListener('click',e=>{const b=e.target.closest('.tap');if(!b)return;e.stopPropagation();
 if(b.dataset.ver){const c=b.dataset.ver,v=!vistas.has(c);v?vistas.add(c):vistas.delete(c);b.innerHTML=v?b.dataset.s:PUN;b.setAttribute('aria-expanded',v)}
 else{const v=b.classList.toggle('ab');b.innerHTML=v?`«${b.dataset.tap}»`:`«${PUN}»`}},true);
const nomPaso=k=>(SUB.find(s=>s[0]==k)||CAPAS.find(s=>s[0]==k))[1];
const mezcla=(o,id)=>{const h=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);return o.map((x,i)=>[x,Math.sin(h+i*97)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])};
// pistas del verbo: solo si se piden; primero el sentido en español y después la forma griega
let pista={k:'',n:0};
function ponPista(t,i,p){
 const k=t.id+':'+i,e=$('ped');if(pista.k!=k)pista={k,n:0};
 if(espera){e.textContent='';return}
 if(!t.vb||p.caso){e.innerHTML=tapa(pon(p.h||'',t),1);if(!t.vb)return}
 else e.textContent='';
 const n=p.caso?pista.n&&2:Math.max(pista.n,conPis()?1:0);
 if(n&&!p.caso)e.append(p.h+' ');
 if(n>1){const b=document.createElement('b');b.lang='grc';b.textContent=Vs.U[t.u[0]].w;e.append(p.caso?' En griego: ':'En griego: ',b);return}
 const b=document.createElement('button');b.id='pis';b.textContent=n||p.caso?'Ver la forma griega':'Pista';if(p.caso)e.append(' ');e.append(b);
}
function pregunta(){
 const t=enCurso(),fin=!t;$('dock').classList.toggle('fin',fin);
 $('b-sal').disabled=$('res').disabled=fin||!!espera;$('s4').hidden=!varios()||!t||t.L=='Z';if(varios()&&t)$('s4').textContent=`Todo el versículo ${t.vs.split('.')[2]}`;$('des').disabled=!his.length;$('rei').disabled=!espera&&!T.some(t=>E.S[t.id]);$('sig').hidden=!espera&&!fin;$('ops').hidden=!!espera;$('msa').hidden=true;$('b-sal').setAttribute('aria-expanded','false');
 $('ops').classList.remove('forma');$('pul').hidden=true;
 if(fin){$('dock').style.setProperty('--ca','var(--top)');
  const z=!E.on.Z&&SE.length;
  $('resu').innerHTML=marcador()+resumen();const rp=porRepasar().length;
  $('capt').textContent=cita();$('tit').textContent='El texto está completo';$('ped').textContent=E.lec?'Toca una palabra para ver u ocultar su traducción.':'Toca cualquier palabra para volver a construirla.';
  $('ops').innerHTML=(rp?`<button data-f="rp">${rp==1?'Repetir esa palabra':`Repetir esas ${rp} palabras`}</button>`:'')+(z?'<button data-f="Z">Pensar el sentido</button>':'')+'<button data-f="re">Repetir con otro enfoque</button>';$('msg').innerHTML='';$('sig').textContent=varios()?'Pasaje siguiente':'Versículo siguiente';return;
 }
 $('resu').innerHTML='';
 const i=espera?espera.i:eff(t),p=t.pasos[i];$('dock').style.setProperty('--ca',`var(--${colT(t,i)})`);
 $('capt').textContent=(varios()&&t.vs?t.vs.split('.').slice(1).join(':')+' · ':'')+(t.vb?`Paso ${t.pasos.slice(0,i+1).filter(p=>!p.auto).length} de ${t.pasos.filter(p=>!p.auto).length}`:(p.k=='c'?nomPaso(t.L).split(':')[0]+': '+p.que:nomPaso(t.L)));
 $('tit').innerHTML=tapa(pon(E.modo=='q'?p.q:p.c,t),1);
 ponPista(t,i,p);
 if(espera){$('msg').innerHTML=`<p>${espera.salta?'<b>Respuesta:</b> ':''}${tapa(espera.n)}</p>${espera.mz?`<p class="mz"><b>Matiz:</b> ${espera.mz}</p>`:''}${espera.gan&&E.pun?`<p class="gan">${espera.gan}</p>`:''}`;$('sig').textContent='Siguiente';return}
 $('ops').classList.toggle('forma',p.k=='c'||!!p.caso);$('pul').hidden=!(p.k=='c'||!t.vb&&!i&&/^[Pp]$/.test(t.x[0])||t.vb&&'tvmp'.includes(p.k));
 const op=p.o.map((o,k)=>({...o,k})),l=p.mez?mezcla(op,t.id+i):op;
 $('ops').innerHTML=l.map(o=>opcion(o,mal.has(o.k)?' class="no"':'')).join('');
 $('msg').innerHTML='';
}
const nomEnf=()=>Object.keys(ENF).find(n=>Object.keys(TODO).every(k=>k=='Z'||!!ENF[n][k]==!!E.on[k]));
function enfoque(){
 $('b-enf').textContent=`Enfoque: ${(nomEnf()||'a tu medida').toLowerCase()}`;
 $('enf').innerHTML=Object.keys(ENF).map(k=>`<button data-e="${k}" aria-pressed="${nomEnf()==k}">${k}</button>`).join('');
 const chk=(k,n,c,x='')=>`<label class="int"><input type="checkbox" id="k-${k}" data-k="${k}"${E.on[k]?' checked':''}>${c?`<i style="--c:var(--${c})"></i>`:''}${n}${x}</label>`;
 $('lis').innerHTML=CAPAS.map(([k,n])=>{const l=T.filter(t=>t.L==k),h=l.filter(t=>est(t).i>=t.pasos.length).length;
  return chk(k,n,'',`<span>${h} de ${l.length}</span>`)+(k=='V'?`<div class="sb">${SUB.slice(0,5).map(s=>chk(s[0],s[1],s[0])).join('')}</div>`:k=='S'?`<div class="sb" style="grid-template-columns:1fr">${chk('c',SUB[5][1],'')}</div>`:'')}).join('');
}
function pinta(anima){
 const f=document.activeElement?.id;
 for(const q of['lib','cap','vrs','has'])$(q).disabled=false;document.body.classList.toggle('fin',!enCurso());document.body.classList.toggle('con-hoja',!!E.hoja);$('b-lec').setAttribute('aria-pressed',!!E.lec);$('b-lec').title=E.lec?'Mostrar todas las traducciones':'Ocultar las traducciones; se abren al tocar cada palabra';pagina();taller(anima);pregunta();enfoque();hoja();nu=null;if(f?.startsWith('k-'))$(f)?.focus();
 const z=nivel(),t=enCurso();
 for(const b of $('mo').children)b.setAttribute('aria-pressed',b.dataset.m==E.modo);
 for(const b of $('zoom').children){b.setAttribute('aria-pressed',b.dataset.z==z);b.disabled=b.dataset.z=='palabra'&&!t?.vb||b.dataset.z=='oracion'&&(!t||t.L=='Z')}
 const l=T.filter(activa),tot=l.reduce((a,t)=>a+t.pasos.length,0),h=l.reduce((a,t)=>a+Math.min(eff(t),t.pasos.length),0),pc=tot?Math.round(h/tot*100):100;
 $('ava').style.width=pc+'%';$('ava').setAttribute('aria-valuenow',pc);
 $('glo').value=E.glo;$('fun').checked=E.fun;$('esp').checked=E.esp;$('c-pis').checked=E.pis;$('c-pun').checked=E.pun;$('c-son').checked=E.son;
 $('pts').hidden=!E.pun;$('pts').textContent=pl(cuenta().tot,'punto');$('b-son').setAttribute('aria-pressed',!!E.son);$('b-son').title=E.son?'Silenciar':'Activar los sonidos';
 fuentes();
 guardar();
}
const fuentes=()=>{if(!$('d-fu').open){$('fut').innerHTML='';return}$('fut').innerHTML=Vs.U.map(u=>`<tr><td lang="grc">${u.w}</td><td>${u.m}</td><td>${FUN[u.f]}</td></tr>`).join('');};
$('d-fu').ontoggle=fuentes;
// ---- acciones
// un agudo final se vuelve grave dentro del texto: se explica la palabra al colocarla
const grave=(t,i)=>{if(t.vb||!t.u.length||i<t.pasos.length-1)return '';const w=Vs.U[t.u.at(-1)].w.split(' ').at(-1),d=w.normalize('NFD');if(!/\u0300[^\u0370-\u03ff]*[νςρ]?$/.test(d))return '';
 return ` En el texto se escribe ${w}: el agudo de ${d.replace('\u0300','\u0301').normalize('NFC')} se vuelve grave porque sigue otra palabra.`};
const limpia=()=>{espera=null;mal.clear()};
const arriba=()=>scrollTo({top:0,behavior:quieto.matches?'auto':'smooth'});
// ---- registro: por palabra y paso, b = bien a la primera, v = pidió la respuesta, f = falló. Lo peor queda hasta repetir la palabra.
const PEOR='bvf';
function anota(t,i,r){if(t.L=='Z')return;const x=E.R[t.id]={...E.R[t.id]};if(PEOR.indexOf(r)>PEOR.indexOf(x[i]||'-'))x[i]=r}
const une=(a={},b={})=>{const o={...a};for(const id in b){o[id]={...o[id]};for(const i in b[id])if(PEOR.indexOf(b[id][i])>PEOR.indexOf(o[id][i]||'-'))o[id][i]=b[id][i]}return o};
// ---- puntaje: E.P guarda los puntos de cada pregunta; E.M, el mejor resultado de cada versículo
const conPista=new Set(),borra=t=>{delete E.R[t.id];delete E.P[t.id];for(const k of[...conPista])if(k.startsWith(t.id+':'))conPista.delete(k)};
const menor=(a={},b={})=>{const o={...a};for(const id in b){o[id]={...o[id]};for(const i in b[id])o[id][i]=Math.min(o[id][i]??9,b[id][i])}return o};
const pto=(t,i)=>E.P[t.id]?.[i]??({b:PUNTOS.bien,f:PUNTOS.fallo,v:PUNTOS.vista})[E.R[t.id]?.[i]];
function puntua(t,i,salta){
 if(t.L=='Z')return 0;const r=E.R[t.id]?.[i],n=salta||r=='v'?PUNTOS.vista:r=='f'?PUNTOS.fallo:conPista.has(t.id+':'+i)||t.vb&&conPis()&&!t.pasos[i].caso?PUNTOS.pista:PUNTOS.bien;
 const x=E.P[t.id]={...E.P[t.id]};return x[i]=Math.min(x[i]??9,n);
}
function cuentaVerso(id){
 const o={pre:0,pal:0,n:0,b:0,ver:0,acab:true,lleno:true,limpio:true};
 for(const t of T){if(t.vs!=id||t.L=='Z'||!activa(t))continue;const s=est(t);let bien=true;
  t.pasos.forEach((p,i)=>{if(p.auto||!sobre(t,p.k))return;
   if(i>=s.i){o.acab=o.lleno=bien=false;return}
   const x=s.sk[i]?null:pto(t,i);if(x==null){o.lleno=bien=false;return}
   o.pre+=x;o.n++;if(x>=2)o.b++;else bien=o.limpio=false});
  if(bien&&t.u.length&&hecha(t))o.pal+=PUNTOS.palabra}
 if(!o.n)o.lleno=o.acab=false;if(o.lleno)o.ver=PUNTOS.verso[+o.limpio];return o;
}
function cuenta(){
 const l=Vs.versos.map(v=>({id:v.id,nv:v.n,...cuentaVerso(v.id)})),su=k=>l.reduce((a,x)=>a+x[k],0),o={l,pre:su('pre'),pal:su('pal'),ver:su('ver'),n:su('n'),b:su('b'),pas:0};
 o.lleno=l.every(x=>x.lleno);o.acab=l.every(x=>x.acab);if(varios()&&o.lleno)o.pas=PUNTOS.pasaje[+l.every(x=>x.limpio)];o.tot=o.pre+o.pal+o.ver+o.pas;return o;
}
const claveP=()=>'~'+[E.lib,E.cap,E.ver,...E.fin].join('.');
function mejora(o){
 for(const x of o.l)if(x.lleno){const p=x.pre+x.pal+x.ver;if(p>(E.M[x.id]?.p??-1))E.M[x.id]={p,a:Math.round(x.b/x.n*100)}}
 if(o.pas&&o.pas>(E.M[claveP()]?.p??0))E.M[claveP()]={p:o.pas};
}
const pl=(n,a)=>`${n} ${a}${n==1?'':'s'}`;
function marcador(){
 if(!E.pun)return '';const o=cuenta();if(!o.n)return '';
 const mj=o.l.every(x=>E.M[x.id])?o.l.reduce((a,x)=>a+E.M[x.id].p,0)+(varios()?E.M[claveP()]?.p||0:0):0,k=Object.keys(E.M),ve=k.filter(x=>x[0]!='~').length;
 return `<p class="mar"><b>${pl(o.tot,'punto')}</b> · ${Math.round(o.b/o.n*100)} % a la primera${mj>o.tot?` · tu mejor resultado aquí: ${mj}`:''}</p><p class="des">Preguntas ${o.pre} · palabras sin fallos ${o.pal} · ${varios()?'versículos':'versículo'} ${o.ver}${varios()?` · pasaje ${o.pas}`:''}${o.lleno?'':'. Lo saltado no suma, ni cuenta como completo'}.</p>${ve?`<p class="des">En total: ${k.reduce((a,x)=>a+E.M[x].p,0)} puntos en ${pl(ve,'versículo')}, contando solo tu mejor resultado en cada uno.</p>`:''}`;
}
const GRUPOS=[['x','Prefijo'],['t','Tiempo'],['v','Voz'],['m','Modo'],['p','Persona'],['c','Caso, número y género'],['S','Sujeto y complemento'],['M','Modificadores'],['P','Preposiciones'],['D','Adjuntos, negación y partículas'],['K','Conjunciones']];
const porRepasar=()=>T.filter(t=>t.L!='Z'&&Object.values(E.R[t.id]||{}).some(r=>r!='b'));
function resumen(){
 const G={};let tot=0,nf=0,nv=0;
 for(const t of T){const x=t.L!='Z'&&E.R[t.id];if(!x)continue;for(const i in x){const p=t.pasos[i];if(!p)continue;tot++;if(x[i]=='b')continue;x[i]=='f'?nf++:nv++;
  const u=!t.vb&&t.x[0]=='P'&&t.u.length>1&&+i==0?t.u[0]:t.u.at(-1),w=u==null?(t.v>=0?`sujeto de ${Vs.U[t.v].w}`:''):Vs.U[u].w;(G[p.caso?'c':p.k]??=[]).push([w,x[i]])}}
 if(!tot)return '';const q=n=>`${n} ${n==1?'pregunta':'preguntas'}`;
 if(!nf&&!nv)return `<p><b>Para repasar:</b> nada. Respondiste bien a la primera ${q(tot)}.</p>`;
 return `<p><b>Para repasar.</b> De ${q(tot)}, fallaste ${nf} y pediste ver ${nv}.</p><dl>`+GRUPOS.filter(g=>G[g[0]]).map(([k,n])=>{const l=G[k];return `<dt>${n} <span>${l.length}</span></dt><dd>${l.slice(0,10).map(([w,r])=>`<span class="r${r}">${/^sujeto de /.test(w)?`sujeto de <i lang="grc">${w.slice(10)}</i>`:`<i lang="grc">${w}</i>`}${r=='v'?' <small>vista</small>':''}</span>`).join(', ')}${l.length>10?` y ${l.length-10} más`:''}</dd>`}).join('')+'</dl>';
}
function avanza(t,i,{sk=false,el=null,n=null,salta=false}={}){
 if(n)n=pon(n,t);
 const puntos=!sk&&t.L!='Z',c0=puntos&&cuenta();
 foto();if(!sk)anota(t,i,salta?'v':'b');nu=todas();const s=est(t),x={i:i+1,sk:{...s.sk},f:s.f};
 for(let k=s.i;k<i;k++)x.sk[k]=1;if(sk)x.sk[i]=1;if(el!=null)x.el=el;
 E.S[t.id]=x;E.foco=t.id;let gan='';
 if(puntos){                                            // suena una sola cosa: lo mayor que se haya completado
  const g=puntua(t,i,salta),c1=cuenta(),q=c1.l.findIndex(v=>v.id==t.vs),va=c0.l[q],vb=c1.l[q],pal=hecha(t)&&t.u.length,ver=vb.acab&&!va.acab,pas=c1.acab&&!c0.acab;mejora(c1);
  if(E.son){const que=pas?'pasaje':ver?'verso':salta?'':pal?'palabra':'ok';if(que)suena(que)}
  if(pas)confeti();
  gan=[`+${g}`,vb.pal>va.pal?`palabra sin fallos +${vb.pal-va.pal}`:'',vb.ver>va.ver?`versículo ${varios()?vb.nv+' ':''}completo +${vb.ver-va.ver}`:'',c1.pas>c0.pas?`pasaje completo +${c1.pas-c0.pas}`:''].filter(Boolean).join(' · ');
 }
 mal.clear();espera=n?{id:t.id,i,n,salta,gan,mz:matiz(t,i)}:null;if(!n&&hecha(t))E.niv=null;pinta(!!n);if(espera)$('sig').focus({preventScroll:true});
}
$('ops').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.f){foto();if(b.dataset.f=='rp'){for(const t of porRepasar()){E.S[t.id]={i:0,sk:{},f:E.on[t.L]?0:1};borra(t)}E.foco=E.niv=null;limpia();previo=null;pinta()}else if(b.dataset.f=='Z'){E.on.Z=1;E.niv=null;pinta()}else{for(const t of T){delete E.S[t.id];borra(t)}E.foco=E.niv=null;pinta();$('dlg').showModal()}return}
 const t=actual(),i=eff(t),p=t.pasos[i],k=+b.dataset.o,o=p.o[k];
 if(o.ok)avanza(t,i,{el:p.lib?k:null,n:p.n+grave(t,i)});else{mal.add(k);anota(t,i,'f');guardar();b.className='no';$('msg').innerHTML=`<p><b>Todavía no.</b> ${tapa(pon(o.no||'',t))}</p>`}};
// ---- dejar pulsada una opción: cuadro con la señal de cada forma
let crono=0,desde=null,traga=0;const NG='SM SF SN PM PF PN'.split(' ');
function senC(c,n,g){for(const x of $('sen-c').querySelectorAll('[data-c]')){const on=x.dataset.c==c&&(c=='V'||x.dataset.g[0]==n&&(!g||x.dataset.g[1]==g));x.classList.toggle('on',on)}
 for(const x of $('sen-c').querySelectorAll('[data-fc]'))x.classList.toggle('med',x.dataset.fc==c);for(const x of $('sen-c').querySelectorAll('[data-cg]'))x.classList.toggle('med',c!='V'&&x.dataset.cg[0]==n&&(!g||!x.dataset.cg[1]||x.dataset.cg[1]==g));
 $('sen-n').innerHTML=`<b>${CASOS[c]}${n&&c!='V'?' '+NUMEROS[n]:''}${g&&c!='V'?' '+GENEROS[g]:''}.</b> ${SENC[c]}`}
function senales(b){if(espera)return false;const t=actual();if(!t)return false;const k=+b.dataset.o,D=cuadro(t,eff(t));if(!D)return false;$('sen').style.setProperty('--c',`var(--${colT(t,eff(t))})`);$('sen-t').textContent=D.t;
 if(D.rej){const V=D.rej.some(r=>r[0]=='V');$('sen-c').className='rej';
  $('sen-c').innerHTML=`<thead><tr><td rowspan="2"></td><th scope="colgroup" colspan="3" data-cg="S">singular</th><th scope="colgroup" colspan="3" data-cg="P">plural</th></tr><tr>${NG.map(x=>`<th scope="col" data-cg="${x}"><abbr title="${GENEROS[x[1]]}">${{M:'m.',F:'f.',N:'n.'}[x[1]]}</abbr></th>`).join('')}</tr></thead><tbody>${[...'NGDA'].map(c=>`<tr><th scope="row" data-fc="${c}">${CASOS[c]}</th>${NG.map(x=>`<td lang="grc" data-c="${c}" data-g="${x}">${ARTIC[x[1]+x[0]][c].normalize('NFD').replace('\u0300','\u0301').normalize('NFC')}</td>`).join('')}</tr>`).join('')}${V?`<tr><th scope="row" data-fc="V">Vocativo</th><td colspan="6" data-c="V" data-g="">sin artículo propio</td></tr>`:''}</tbody>`;
  senC(...D.rej[k])}
 else{$('sen-c').className='';$('sen-n').textContent=D.n;$('sen-c').innerHTML=`<thead><tr><th scope="col">Forma</th>${D.c.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${(D.ord||D.l.map((_,i)=>i)).map(i=>[D.l[i],i]).map(([r,i])=>`<tr data-k="${i}"${i==k?' class="on" aria-current="true"':''}><th scope="row">${r[0]}</th>${r.slice(1).map((x,z)=>`<td${z?' class="md" lang="grc"':''}>${x}</td>`).join('')}</tr>`).join('')}</tbody>`}
 $('sen').showModal();$('sen').scrollTop=0;$('sen').querySelector('.on')?.scrollIntoView({block:'nearest'});return true}
$('ops').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-o]');clearTimeout(crono);if(!b||e.button)return;desde=[e.clientX,e.clientY];crono=setTimeout(()=>{crono=0;if(senales(b))traga=1},450)});
addEventListener('pointermove',e=>{if(crono&&desde&&Math.hypot(e.clientX-desde[0],e.clientY-desde[1])>10){clearTimeout(crono);crono=0}});
for(const t of ['pointerup','pointercancel'])addEventListener(t,()=>{clearTimeout(crono);crono=0;if(traga)setTimeout(()=>traga=0,120)});
// al soltar el dedo no se responde ni se cierra el cuadro
addEventListener('click',e=>{if(traga){traga=0;e.stopPropagation();e.preventDefault()}},true);
$('ops').addEventListener('contextmenu',e=>{const b=e.target.closest('[data-o]');if(!b)return;if($('sen').open||senales(b))e.preventDefault()});
$('sen-c').onclick=e=>{const d=e.target.closest('[data-c]'),r=e.target.closest('tr[data-k]');if(d)return senC(d.dataset.c,d.dataset.g[0],d.dataset.g[1]);if(r)for(const x of $('sen-c').querySelectorAll('tr[data-k]')){x.classList.toggle('on',x==r);x==r?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current')}};
$('sen-x').onclick=()=>$('sen').close();$('sen').onclick=e=>{if(e.target==$('sen'))$('sen').close()};
const siguiente=()=>{if(espera){const t=enCurso();limpia();if(hecha(t))E.niv=null;pinta()}else if(!actual()){mueveVerso(1)}};
$('sig').onclick=siguiente;
$('res').onclick=()=>{const t=actual(),i=eff(t),p=t.pasos[i];if(p.lib){$('msg').innerHTML='<p>Esta pregunta no tiene una respuesta correcta. Puedes saltarla.</p>';return}
 const r=p.o.filter(o=>o.ok).map(o=>o.t).join(' o ');avanza(t,i,{n:(p.n.startsWith(r.split(' ')[0].replace('…',''))?p.n:`${r}. ${p.n}`)+grave(t,i),salta:true})};
$('b-sal').onclick=e=>{e.stopPropagation();const m=$('msa'),a=m.hidden;m.hidden=!a;$('b-sal').setAttribute('aria-expanded',a);if(a){const r=$('b-sal').getBoundingClientRect();m.style.left=Math.max(8,Math.min(innerWidth-218,r.right-210))+'px';m.style.top=r.top-m.offsetHeight-6+'px';$('s1').focus()}};
document.addEventListener('click',e=>{if(!e.target.closest('#msa')){$('msa').hidden=true;$('b-sal').setAttribute('aria-expanded','false')}});
$('s1').onclick=()=>{const t=actual();avanza(t,eff(t),{sk:true})};
$('s2').onclick=()=>{const t=actual(),i=eff(t);foto();nu=todas();const s=est(t),sk={...s.sk};for(let k=i;k<t.pasos.length;k++)sk[k]=1;E.S[t.id]={...s,i:t.pasos.length,sk};E.foco=E.niv=null;mal.clear();pinta()};
$('s4').onclick=()=>{const id=actual().vs;foto();nu=todas();for(const t of T)if(t.vs==id&&t.L!='Z'&&activa(t)&&!hecha(t)){const s=est(t),sk={...s.sk};for(let k=eff(t);k<t.pasos.length;k++)sk[k]=1;E.S[t.id]={...s,i:t.pasos.length,sk}}E.foco=E.niv=null;mal.clear();pinta()};
$('s3').onclick=()=>{const t=actual();foto();E.on[t.L]=0;if(est(t).f)E.S[t.id]={...est(t),f:0};E.foco=E.niv=null;mal.clear();pinta();$('msg').innerHTML=`<p>Capa «${nomPaso(t.L)}» saltada: queda en gris. Puedes activarla otra vez en «Enfoque».</p>`};
$('des').onclick=()=>{if(!his.length)return;const h=JSON.parse(his.pop());E={...h,hoja:E.hoja,lec:E.lec,vis:E.vis,pis:E.pis,son:E.son,pun:E.pun,M:E.M,R:une(h.R,E.R),P:menor(h.P,E.P)};limpia();previo=null;pinta()};
$('rei').onclick=()=>{foto();for(const t of T){delete E.S[t.id];borra(t)}E.foco=E.niv=null;E.vis={};limpia();previo=null;mesa={};pinta();$('msg').textContent='De vuelta al punto de partida. «Deshacer» recupera lo que llevabas.'};
$('ped').onclick=e=>{if(e.target.id!='pis')return;const t=enCurso(),i=eff(t),p=t.pasos[i];pista.n=Math.max(pista.n,conPis()?1:0)+1;conPista.add(t.id+':'+i);ponPista(t,i,p);$('pis')?.focus()};
$('b-lec').onclick=()=>{E.lec=!E.lec;E.vis={};pinta()};
$('b-hoja').onclick=()=>{E.hoja=!E.hoja;previo=null;mesa={};pinta()};
$('pag').onclick=$('hoja').onclick=e=>{if(e.target.closest('[data-tr]')){E.vis={...E.vis,tr:!E.vis.tr};pinta();document.querySelector('[data-tr]')?.focus({preventScroll:true});return}const b=e.target.closest('[data-u]'),en=e.currentTarget.id;if(!b)return;const [t,j]=Vs.de[b.dataset.u];
 if(E.lec){const q=+b.dataset.u,ls=letras(q),lista=ls.every(x=>!x||x.ch)&&(hecha(t)||!activa(t)||t.x[0]=='P'&&j==0&&eff(t)>0),sal=ls.some(x=>x&&x.g);
  if(en=='hoja'?lista&&!sal:lista||t===enCurso()&&b.querySelector('.pun,.gl b')){E.vis={...E.vis,[q]:!E.vis[q]};pinta();document.querySelector(`#${en} [data-u="${q}"]`)?.focus({preventScroll:true});return}}
 foto();limpia();let av='';
 if(hecha(t)||!activa(t)){E.S[t.id]={i:0,sk:{},f:1};borra(t);av='<p>Vuelves a construir esta palabra. «Deshacer» la deja como estaba.</p>'}
 E.foco=t.id;E.niv=null;previo=null;pinta();$('msg').innerHTML=av;document.querySelector(`#${en} [data-u="${b.dataset.u}"]`)?.focus({preventScroll:true})};
$('tin').onclick=e=>{if(e.target.id=='otra')mueve(enCurso(),espera.i+1)};
$('his').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=enCurso(),k=+b.dataset.h;if(k==eff(t)&&!espera)return;foto();const s=est(t),sk={};for(const q in s.sk)if(+q<k)sk[q]=1;E.S[t.id]={i:k,sk,f:s.f};E.foco=t.id;limpia();pinta()};
$('zoom').onclick=e=>{const z=e.target.dataset.z;if(!z)return;E.niv=z;previo=null;pinta()};
$('b-enf').onclick=()=>$('dlg').showModal();$('cer').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()};
$('enf').onclick=e=>{const k=e.target.dataset.e;if(!k)return;foto();E.on={...ENF[k],Z:E.on.Z};E.foco=E.niv=null;limpia();previo=null;pinta()};
$('lis').onchange=e=>{foto();E.on[e.target.dataset.k]=e.target.checked?1:0;E.niv=null;limpia();previo=null;pinta()};
// ---- elegir el texto
const opc=(l,s)=>l.map(([v,t])=>`<option value="${v}"${v==s?' selected':''}>${t}</option>`).join('');
function selectores(){
 $('lib').innerHTML=opc(Object.entries(LN),E.lib);$('cap').innerHTML=opc(IDX[E.lib].map((_,i)=>[i+1,i+1]),E.cap);$('vrs').innerHTML=opc(versos(E.lib,E.cap).map(v=>[v,v]),E.ver);
 // hasta: el resto del capítulo y los dos siguientes; los límites los pone siempre el usuario
 const ult=Math.max(E.fin?E.fin[0]:0,E.cap+2),o=[['','solo este']];
 for(let c=E.cap;c<=ult&&IDX[E.lib][c-1];c++)for(const v of versos(E.lib,c))if(orden(c,v)>orden(E.cap,E.ver))o.push([c+':'+v,(c!=E.cap?c+':':'')+v]);
 $('has').innerHTML=opc(o,E.fin?E.fin.join(':'):'');
}
let turno=0;
async function ve(lib,cap,ver,fin=null){
 if(fin&&orden(...fin)<=orden(cap,ver))fin=null;
 const yo=++turno;E.lib=lib;E.cap=cap;E.ver=ver;E.fin=fin;E.foco=E.niv=null;E.vis={};limpia();his=[];previo=null;mesa={};selectores();
 document.body.classList.add('esp-carga');$('avi').hidden=!!LIBROS[lib]&&!!Vs;$('avi').textContent=`Cargando ${LN[lib]}…`;
 try{await carga();if(yo!=turno)return;$('avi').hidden=true;document.querySelector('main').hidden=$('dock').hidden=false;pinta();arriba();const h='#'+[lib,cap,ver,...(fin||[])].join('-');if(location.hash!=h)try{history.replaceState(null,'',h)}catch{}}
 catch(e){console.error(e);if(yo!=turno)return;$('avi').hidden=false;$('avi').innerHTML='No se pudo cargar este libro. <button id="rein">Intentar otra vez</button>';$('rein').onclick=()=>ve(lib,cap,ver,fin)}
 document.body.classList.remove('esp-carga');
}
function mueveVerso(d){
 const L0=Object.keys(LN);
 if(E.fin){                                              // mismo número de versículos, a continuación o antes
  const t=IDX[E.lib].flatMap((_,i)=>versos(E.lib,i+1).map(v=>[i+1,v])),n=lista(E.lib,E.cap,E.ver,E.fin).length,i=t.findIndex(x=>x[0]==E.cap&&x[1]==E.ver)+d*n;
  if(t[i])return ve(E.lib,...t[i],t[Math.min(i+n,t.length)-1]);if(d<0&&i>-n)return ve(E.lib,...t[0],t[n-1])}
 const v=versos(E.lib,E.cap),i=v.indexOf(E.ver)+d,L=Object.keys(LN);let b=E.lib,c=E.cap;
 if(v[i])return ve(b,c,v[i]);c+=d;
 if(!IDX[b][c-1]){b=L[(L.indexOf(b)+d+L.length)%L.length];c=d>0?1:IDX[b].length}
 const w=versos(b,c);ve(b,c,d>0?w[0]:w.at(-1));
}
$('lib').onchange=e=>ve(e.target.value,1,versos(e.target.value,1)[0]);
$('cap').onchange=e=>ve(E.lib,+e.target.value,versos(E.lib,+e.target.value)[0]);
$('vrs').onchange=e=>ve(E.lib,E.cap,+e.target.value);
$('has').onchange=e=>ve(E.lib,E.cap,E.ver,e.target.value?e.target.value.split(':').map(Number):null);
$('ant').onclick=()=>mueveVerso(-1);$('post').onclick=()=>mueveVerso(1);
const deHash=()=>{const [b,c,v,c2,v2]=location.hash.slice(1).split('-'),hay=(c,v)=>LN[b]&&IDX[b][c-1]&&versos(b,+c).includes(+v);return hay(c,v)?[b,+c,+v,hay(c2,v2)?[+c2,+v2]:null]:null};
addEventListener('hashchange',()=>{const h=IDX&&deHash();if(h&&h.join()!=[E.lib,E.cap,E.ver,E.fin].join())ve(...h)});
$('b-son').onclick=()=>{E.son=!E.son;if(E.son)suena('ok');pinta()};$('c-son').onchange=e=>{E.son=e.target.checked;if(E.son)suena('ok');pinta()};$('c-pun').onchange=e=>{E.pun=e.target.checked;pinta()};
$('oir').onclick=e=>{const k=e.target.dataset.s;if(k)suena(k);if(k=='pasaje')confeti()};
$('mo').onclick=e=>{const m=e.target.dataset.m;if(!m)return;E.modo=m;pinta()};
$('glo').onchange=e=>{E.glo=e.target.value;pinta()};$('fun').onchange=e=>{E.fun=e.target.checked;pinta()};$('esp').onchange=e=>{E.esp=e.target.checked;pinta()};$('c-pis').onchange=e=>{E.pis=e.target.checked;pinta()};
document.addEventListener('keydown',e=>{if($('dlg').open||$('sen').open||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key=='Escape')$('msa').hidden=true;if(/^[1-9]$/.test(e.key)&&!$('ops').hidden)$('ops').querySelectorAll('[data-o],[data-f]')[e.key-1]?.click()});
// ---- arranque
const inicia=async d=>{let g=d&&d.S?d:null,v=null;if(!g)try{g=JSON.parse(localStorage.getItem('raiz-griego-2'));v=JSON.parse(localStorage.getItem('raiz-griego'))}catch{}
 if(g&&g.S&&g.on)E={...nuevo(),...g,on:Object.fromEntries(Object.keys(TODO).map(k=>[k,k in g.on?g.on[k]:TODO[k]]))};
 else if(v&&v.on){for(const k of['modo','glo','fun','esp'])if(k in v)E[k]=v[k];if(v.v==17)E.ver=17}   // preferencias de la versión anterior
 try{[IDX,LEX]=await Promise.all([pide('indice'),pide('lex')]);LEX.forEach((x,i)=>PORLEMA[x[0]]??=i)}catch{$('avi').hidden=false;$('avi').textContent='No se pudieron cargar los datos. Vuelve a abrir la página.';return}
 const h=deHash()||[E.lib,E.cap,E.ver,E.fin],f=E.foco,n=E.niv;await ve(...h);if(f&&T.some(t=>t.id==f)){E.foco=f;E.niv=n;pinta()}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>E);if(hot?.ready)hot.ready(inicia);else inicia(hot?.data);
}
