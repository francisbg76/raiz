// VERBOS: lee las piezas generadas (t/LIBRO.json) y arma los pasos de cada verbo.
// Cada casilla guarda su historia: «0α2η» = nace α con la raíz (0) y cambia a η en el paso 1 (2). Tiempo impar = mezcla antes de fundirse.
const TIEMPOS=['Presente','Imperfecto','Futuro','Aoristo','Perfecto','Pluscuamperfecto'],CT='PIFARL';
const MODOS=[['Indicativo','afirma o pregunta; en pasado, aumento ε-'],['Subjuntivo','vocal larga, sin aumento'],['Participio','-ντ- o -μεν-, y después caso'],['Imperativo','para órdenes y peticiones'],['Infinitivo','-ειν, -ναι, -σθαι; sin persona'],['Optativo','-οι-, -αι-; deseo']];
const PERSONAS={'1S':'yo','2S':'tú','3S':'él, ella','1P':'nosotros','2P':'ustedes','3P':'ellos'},ORDP=['1S','2S','3S','1P','2P','3P'];
const FINALES={I:[['ω','εις','ει','ομεν','ετε','ουσι(ν)'],['ομαι','ῃ','εται','ομεθα','εσθε','ονται'],['ον','ες','ε(ν)','ομεν','ετε','ον'],['ομην','ου','ετο','ομεθα','εσθε','οντο'],['α','ας','ε(ν)','αμεν','ατε','αν'],['αμην','ω','ατο','αμεθα','ασθε','αντο'],['α','ας','ε(ν)','αμεν','ατε','ασι(ν)'],['ν','ς','','μεν','τε','σαν'],['μαι','σαι','ται','μεθα','σθε','νται'],['μην','σο','το','μεθα','σθε','ντο'],['μι','ς','σι(ν)','μεν','τε','ασι(ν)']],
 S:[['ω','ῃς','ῃ','ωμεν','ητε','ωσι(ν)'],['ωμαι','ῃ','ηται','ωμεθα','ησθε','ωνται']],
 M:[['','ε','ετω','','ετε','ετωσαν'],['','ον','ατω','','ατε','ατωσαν'],['','ου','εσθω','','εσθε','εσθωσαν'],['','αι','ασθω','','ασθε','ασθωσαν'],['','τι','τω','','τε','τωσαν']],O:[]};
const CASOS={N:'Nominativo',G:'Genitivo',D:'Dativo',A:'Acusativo',V:'Vocativo'},GENEROS={M:'masculino',F:'femenino',N:'neutro'},NUMEROS={S:'singular',P:'plural'};
const FPART={MS:{N:'-ων, -ας, -ις, -ως',G:'-ος',D:'-ι',A:'-α'},MP:{N:'-ες',G:'-ων',D:'-σι(ν)',A:'-ας'},NS:{N:'-ν, -ος',G:'-ος',D:'-ι',A:'-ν, -ος'},NP:{N:'-α',G:'-ων',D:'-σι(ν)',A:'-α'},FS:{N:'-α',G:'-ης, -ας',D:'-ῃ, -ᾳ',A:'-αν'},FP:{N:'-αι',G:'-ων',D:'-αις',A:'-ας'}},
 FMEN={MS:{N:'-ος',G:'-ου',D:'-ῳ',A:'-ον'},MP:{N:'-οι',G:'-ων',D:'-οις',A:'-ους'},NS:{N:'-ον',G:'-ου',D:'-ῳ',A:'-ον'},NP:{N:'-α',G:'-ων',D:'-οις',A:'-α'},FS:{N:'-η',G:'-ης',D:'-ῃ',A:'-ην'},FP:{N:'-αι',G:'-ων',D:'-αις',A:'-ας'}};
const PREFIJOS={'ανα':['ἀνά','arriba, de nuevo'],'αντι':['ἀντί','en lugar de'],'απο':['ἀπό','de, desde'],'δια':['διά','a través de'],'εισ':['εἰς','hacia dentro'],'εκ':['ἐκ','de, fuera de'],'εν':['ἐν','en'],'επι':['ἐπί','sobre'],'κατα':['κατά','abajo, contra'],'μετα':['μετά','con, después'],'παρα':['παρά','junto a'],'περι':['περί','alrededor'],'προ':['πρό','antes'],'προσ':['πρός','hacia'],'συν':['σύν','con'],'υπερ':['ὑπέρ','por encima'],'υπο':['ὑπό','debajo'],'αμφι':['ἀμφί','a ambos lados']};
const azar=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return()=>(h=h*1103515245+12345|0,(h>>>8)/16777216)};
// ---- caso, número y género en una sola pregunta. En los sustantivos el género es fijo: se dice y no se pregunta.
const nomForma=([c,n,g],conG)=>`${CASOS[c]}${n?' '+NUMEROS[n]:''}${conG&&g?' '+GENEROS[g]:''}`;
const PORCASO={N:'El nominativo es el caso del sujeto.',G:'El genitivo relaciona un nombre con otro, o sigue a ciertas preposiciones.',D:'El dativo señala a quién, con qué o dónde.',A:'El acusativo es el caso habitual del complemento directo.',V:'El vocativo sirve para llamar a alguien.'};
// bien = 'ASM'; forma(caso,número,género) = letras o ''; conG = el género se elige; nombre = '{n}' si concuerda con otra palabra; propio = nombre propio, sin plural
function opcionesForma(bien,forma,r,{conG=false,nombre='',propio=false}={}){
 const [K,N,G='']=bien,mia=forma(K,N,G),ns=propio||!N?[N]:['S','P'],gs=conG&&G?['M','F','N']:[G],todas=[];
 for(const n of ns)for(const g of gs)for(const c of 'NGDA'+(K=='V'?'V':''))if(c!=K||n!=N||g!=G)todas.push({v:c+(n||'')+g,c,n,g,s:forma(c,n,g)||''});
 // si las letras son iguales, solo sirve de opción cuando cambia el caso y nada más: ahí decide la función
 let l=todas.filter(o=>o.s&&(o.s!=mia||o.c!=K&&o.n==N&&o.g==G));const con=mia&&l.length>=3;if(!con)l=todas.filter(o=>!(o.s&&o.s==mia&&o.c==K));
 const mezcla=l.map(o=>[o,r()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),el=[];
 const mete=(f,n)=>{for(const o of mezcla){if(!n||el.length>3)return;if(!el.includes(o)&&f(o)){el.push(o);n--}}};
 mete(o=>o.g==G&&o.n==N,conG&&G?1:2);mete(o=>o.g==G&&o.c==K,1);if(conG&&G)mete(o=>o.c==K&&o.n==N,1);mete(o=>o.g==G&&o.n==N,conG&&G?1:0);mete(o=>o.g==G,4);mete(()=>1,4);
 const o=[...el,{v:bien,c:K,n:N,g:G,s:mia,ok:1}].sort((a,b)=>gs.indexOf(a.g)-gs.indexOf(b.g)||(a.n<b.n?1:a.n>b.n?-1:0)||'NGDAV'.indexOf(a.c)-'NGDAV'.indexOf(b.c));
 return o.map(x=>{const y={t:nomForma([x.c,x.n,x.g],conG),s:con?x.s:'',gr:1,v:x.v};if(x.ok){y.ok=true;return y}
  const P=[['el caso',x.c==K],...(ns.length>1?[['el número',x.n==N]]:[]),...(conG&&G?[['el género',x.g==G]]:[])],si=P.filter(p=>p[1]).map(p=>p[0]),no=P.filter(p=>!p[1]).map(p=>p[0]),une=a=>a.length<3?a.join(' y '):a.slice(0,-1).join(', ')+' y '+a.at(-1);
  const por=[x.c!=K?(x.s&&x.s==mia?`Aquí ${CASOS[x.c].toLowerCase()} y ${CASOS[K].toLowerCase()} se escriben igual, pero la función pide el otro. `:'')+PORCASO[x.c]:'',x.n!=N&&x.g!=G?(nombre?`${nombre} es ${GENEROS[G]} y va en ${NUMEROS[N]}.`:`Aquí es ${GENEROS[G]} ${NUMEROS[N]}.`):x.n!=N?(nombre?`${nombre} va en ${NUMEROS[N]}.`:`Aquí es ${NUMEROS[N]}.`):x.g!=G?(nombre?`${nombre} es ${GENEROS[G]}.`:`Aquí es ${GENEROS[G]}.`):''].filter(Boolean).join(' ');
  const may=s=>s[0].toUpperCase()+s.slice(1);
  y.no=P.length<2?por:si.length?`${may(une(si))} ${si.length>1?'están':'está'} bien, pero ${une(no)} no. ${por}`:`No coinciden ${une(no)}. ${por}`;return y});
}
const pelar=s=>s.normalize('NFD').replace(/[\u0300-\u0344\u0346-\u036f]/g,'').normalize('NFC').toLowerCase();

function leeVerbo(D,LEX,u){
 const v=D.v[u.vi],[li,pref,sl,fr,ps,ok]=v,lx=LEX[li],S=i=>i<0?'':D.s[i];
 const [ti,vo,mi,pn,doble,vs,duda]=ok,M='ISPMNO'[mi],T=CT[ti],fin=`En el texto: «${u.gv[2]}».`;
 const b={lem:lx[0],slots:sl.split(' ').map(x=>[...x.matchAll(/(\d+)(\D)/g)].map(m=>({t:+m[1],ch:m[2]=='-'?'':m[2]}))),fr:Object.fromEntries(fr),ks:ps.map(p=>p[0]),duda,M,
  g:[],eq:[''],ac:['']};
 b.g=[u.gv[0],...ps.map((p,i)=>i==ps.length-1?u.gv[2]:p[0]=='v'||p[0]=='m'?u.gv[1]:u.gv[0])];
 b.ge=[u.ge[0],...ps.map((p,i)=>i==ps.length-1?u.ge[1]:u.ge[0])];
 const hechos={
  x:()=>{const p=pref.split('+'),t=p.map(a=>PREFIJOS[a][0]).join(' + '),otros=Object.keys(PREFIJOS).filter(k=>!p.includes(k)&&k!='αμφι').sort((a,c)=>pelar(a+lx[0]).split('').reduce((n,ch)=>n*7+ch.charCodeAt(0)|0,1)-pelar(c+lx[0]).split('').reduce((n,ch)=>n*7+ch.charCodeAt(0)|0,1)).slice(0,3);
   return{q:p.length>1?'¿Qué prefijos lleva?':'¿Qué prefijo lleva?',c:p.length>1?'Prefijos':'Prefijo',h:`El verbo del diccionario es ${lx[0]}.`,mez:1,o:[{t,s:p.map(a=>PREFIJOS[a][1]).join(' + '),g:1,ok:1},...otros.map(k=>({t:PREFIJOS[k][0],s:PREFIJOS[k][1],g:1,no:`Con ${PREFIJOS[k][0]} sería otro verbo. Mira el comienzo de ${lx[0]}.`})),{t:'Ninguno',s:'solo la raíz',no:'Sí lleva: las primeras letras no son de la raíz.'}]}},
  t:()=>{const hay=new Set(Object.entries(lx[4]).filter(([c])=>c!='I'&&c!='L').map(x=>x[1])).size>2,tema=c=>hay?lx[4][c]||(c=='I'?lx[4].P:c=='L'?lx[4].R:'')||'':'';   // un solo tema atestiguado delataría la respuesta
   const l=[0,1,2,3,4,5].filter(i=>i==ti||(i==1?M=='I':i==5?false:i==2?M=='I'||M=='P'||M=='N':true));
   return{q:'¿Con qué tema de tiempo se forma?',c:'Tiempo',h:fin,o:l.map(i=>({t:TIEMPOS[i],s:tema(CT[i])?tema(CT[i])+'-':'',gr:1,ok:i==ti||doble&&(i==0||i==3),no:`${TIEMPOS[i]}${tema(CT[i])&&tema(CT[i])!=tema(T)?`: el tema sería ${tema(CT[i])}-`:' no corresponde a esta forma'}. ${fin}`})),x:doble?' Aquí valen dos respuestas: presente y aoristo se escriben igual en el subjuntivo de este verbo.':''}},
  v:()=>{const igual='PIRL'.includes(T),si={A:[0],M:igual?[1,2]:[1],P:igual?[1,2]:[2],E:[1,2],D:igual?[1,2]:[1],N:[1,2],O:igual?[1,2]:[2]}[vo]||[0];
   return{q:'¿El sujeto hace la acción, participa en ella o la recibe?',c:'Voz',h:/μαι$/.test(lx[0])&&'DNOEMP'.includes(vo)?`En el diccionario aparece como ${lx[0]}.`:fin,o:[['Activa','la hace'],['Media','participa en ella'],['Pasiva','la recibe']].map(([t,s],i)=>({t,s,ok:si.includes(i),no:`${t}: el sujeto ${s}. ${fin}`}))}},
  m:()=>({q:'¿Qué modo es?',c:'Modo',h:fin,o:MODOS.map(([t,s],i)=>({t,s,ok:i==mi0(M),no:`${t}: ${s}. ${fin}`})).filter((o,i)=>i<5||M=='O')}),
  p:()=>{if(M=='P'){const k={V:'N'}[pn[0]]||pn[0];
    return{caso:1,q:'¿Qué forma pide su función?',c:'Caso, género y número',h:'Caso, número y género.',o:opcionesForma(k+pn[1]+pn[2],(c,n,g)=>((vo!='A'&&/μεν/.test(pelar(u.w))?FMEN:FPART)[g+n]||{})[c]||'',azar(u.w+pn),{conG:true})}}
   const w=pelar(u.w),i=ORDP.indexOf(pn),tb=(FINALES[M]||[]).filter(f=>f[i]&&(w.endsWith(f[i].replace('(ν)',''))||w.endsWith(f[i].replace('(ν)','ν')))).sort((a,c)=>c[i].length-a[i].length)[0]||(M=='I'&&!w.endsWith('ν')&&FINALES.I[7][i]===''?FINALES.I[7]:null);
   return{q:'¿Quién? Lo dice la terminación.',c:'Persona y número',h:fin,o:ORDP.map((p,j)=>({t:PERSONAS[p],s:tb&&tb[j]?'-'+tb[j]:'',gr:1,ok:p==pn,no:`${tb&&tb[j]&&tb[j]!=tb[i]?`-${tb[j]} es «${PERSONAS[p]}».`:`No es «${PERSONAS[p]}».`} ${fin}`,p})).filter(o=>M!='M'||o.p[0]!='1')}}};
 b.pasos=ps.map(([k,n,ac,eq])=>{const r=hechos[k]();b.ac.push(S(ac));b.eq.push(S(eq));return{k,...r,n:S(n).replace(/(masculino|femenino|neutro) (singular|plural)/,'$2 $1')+(r.x||'')}});
 // registro: qué se eligió en cada paso (se muestra debajo de las letras en la historia del verbo)
 const VOZ={A:'Activa',M:'Media',P:'Pasiva',D:'Media',O:'Pasiva',E:'Media o pasiva',N:'Media o pasiva'};
 const reg={x:()=>pref.split('+').map(a=>PREFIJOS[a][0]).join(' + '),t:()=>doble?'Presente o aoristo':TIEMPOS[ti],v:()=>VOZ[vo]||'',m:()=>MODOS[mi0(M)][0],
  p:()=>M=='P'?`${CASOS[pn[0]]} ${NUMEROS[pn[1]]} ${GENEROS[pn[2]]}`:`${pn[0]}.ª ${NUMEROS[pn[1]]}`};
 b.reg=[u.gv[0].split(', ')[0],...b.ks.map(k=>reg[k]())];
 // «ser, estar»: la voz no se pregunta, solo se anota la forma (no toca a εἶμι, «ir»: ἀπῄεσαν, συνιόντος)
 const iv=b.ks.indexOf('v');
 if(iv>=0&&(lx[0]=='εἰμί'||SER.has(lx[0])&&!/^(απῃ|συνι)/.test(pelar(u.w)))){
  const act=vo=='A';b.pasos[iv].auto=1;b.reg[iv+1]=act?'forma activa':'forma media';
  const it=b.ks.indexOf('t');if(it>=0)b.pasos[it].n+=act?' La voz no se pregunta: este verbo no expresa una acción que alguien haga o reciba. La forma es activa.':' La voz no se pregunta: este verbo no expresa una acción que alguien haga o reciba. Aquí lleva terminación media, pero significa lo mismo.';
 }
 b.pn=pn;return b;
}
const SER=new Set(['πάρειμι','ἄπειμι','σύνειμι','ἔνειμι','συμπάρειμι','ἔξεστι']);
const mi0=M=>['I','S','P','M','N','O'].indexOf(M);
// casillas vivas en el tiempo t, con sus letras acentuadas
function vivas(b,t){
 const L=[];b.slots.forEach((h,q)=>{const a=h.filter(x=>x.t<=t),z=a.at(-1);if(z&&z.ch)L.push({q,ch:z.ch,nace:clase(b,h[0].t),k:clase(b,z.t),ant:a.length>1&&pelar(a.at(-2).ch)!=z.ch?clase(b,a.at(-2).t):null})});
 const s=[...(b.fr[t]||'')];L.forEach((x,i)=>x.v=s[i]||x.ch);return L;
}
const clase=(b,t)=>t?b.ks[Math.ceil(t/2)-1]:'r';
