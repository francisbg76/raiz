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
const PORCASO={N:'El nominativo suele señalar al sujeto, o lo que se dice de él.',G:'El genitivo relaciona un nombre con otro, o sigue a ciertas preposiciones.',D:'El dativo señala a quién, con qué o dónde.',A:'El acusativo es el caso habitual del complemento directo.',V:'El vocativo sirve para llamar a alguien.'};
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
 const b={lem:lx[0],slots:sl.split(' ').map(x=>[...x.matchAll(/(\d+)(\D)/g)].map(m=>({t:+m[1],ch:m[2]=='-'?'':m[2]}))),fr:Object.fromEntries(fr),ks:ps.map(p=>p[0]),duda,M,T,vo,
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
   const w=pelar(u.w),i=ORDP.indexOf(pn),a1=T=='A'&&vo=='A'&&!/segundo/.test(S(ps.find(p=>p[0]=='t')?.[1]??-1)),propia=M=='I'&&(a1?FINALES.I[4]:T=='R'&&vo=='A'?FINALES.I[6]:T=='L'&&vo=='A'?['ειν','εις','ει','ειμεν','ειτε','εισαν']:null),va=f=>f&&f[i]&&(w.endsWith(f[i].replace('(ν)',''))||w.endsWith(f[i].replace('(ν)','ν'))),tb=propia&&va(propia)?propia:(FINALES[M]||[]).filter(f=>!(a1&&f===FINALES.I[7])&&f[i]&&(w.endsWith(f[i].replace('(ν)',''))||w.endsWith(f[i].replace('(ν)','ν')))).sort((a,c)=>c[i].length-a[i].length)[0]||(M=='I'&&!w.endsWith('ν')&&FINALES.I[7][i]===''?FINALES.I[7]:null);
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

// ---------- MATICES Y SEÑALES: textos propios, propuesta para revisar con las gramáticas ----------
// Qué aporta cada forma, sin equivalencias rígidas. Se muestra al acertar.
const MZ={
t:{Presente:'Presenta la acción en desarrollo, sin mirar su final: en curso, repetida o habitual. En indicativo suele ser presente, aunque en un relato puede contar algo pasado («dice» por «dijo»). Fuera del indicativo expresa aspecto, no tiempo.',
Imperfecto:'Presenta una acción pasada en desarrollo: continuada, repetida, que empieza o que solo se intenta. En un relato suele dar el fondo o detenerse en una escena.',
Futuro:'Anuncia lo que se espera que ocurra. También puede mandar («amarás») o expresar una posibilidad. Las gramáticas discuten si marca aspecto o solo tiempo.',
Aoristo:'Presenta la acción como un todo, sin mirar su desarrollo. No dice por sí mismo que fuera instantánea ni que ocurriera una sola vez. En indicativo suele ser pasado; fuera de él expresa aspecto, no tiempo.',
Perfecto:'Presenta el estado que resulta de una acción anterior: γέγραπται, «está escrito». Suele importar más el resultado que cuándo ocurrió.',
Pluscuamperfecto:'Lleva al pasado la idea del perfecto: un estado que ya existía entonces por una acción anterior.',
doble:'La forma vale para presente y aoristo. Como presente, miraría la acción en desarrollo; como aoristo, como un todo. Decide el contexto.',
'οἶδα':'Este verbo tiene forma de perfecto, pero se usa como presente: «sé». Su pluscuamperfecto equivale a «sabía».',
'εἰμί':'Este verbo no tiene aoristo ni perfecto. Como no puede elegir entre aspectos, aquí el aspecto apenas añade un matiz: cuenta sobre todo el tiempo.'},
v:{A:'Presenta al sujeto como quien hace la acción. Con verbos de estado no hace nada: está o permanece así.',
M:'El sujeto queda implicado en la acción: la hace en su interés, sobre sí mismo o con algo suyo. Pocas veces equivale sin más a «a sí mismo».',
P:'El sujeto recibe la acción. Quién la hace puede decirse, a menudo con ὑπό, o quedar sin decir. En algunos verbos tiene sentido intransitivo: ἠγέρθη, «se levantó» o «fue levantado».',
E:'La forma no distingue entre media, con el sujeto implicado en la acción, y pasiva, con el sujeto que la recibe: decide el contexto.',
pdep:'El diccionario da este verbo en -μαι. Con forma pasiva puede tener sentido activo (ἐκοιμήθη, «se durmió») o ser pasivo de verdad (ἐλογίσθη, «fue contado»): decide el contexto.',
dep:'En este verbo, esta voz es la forma habitual y se traduce como activa. Muchos verbos así indican algo en que el sujeto queda implicado: ir, hablar, sentir, recibir. Por eso muchas gramáticas recientes evitan llamarlos «deponentes».'},
m:{Indicativo:'Presenta la acción como un hecho, al afirmar o al preguntar. Dice cómo la presenta quien habla, no si ocurrió de verdad. Es el modo donde el tiempo cuenta más.',
Subjuntivo:'Presenta la acción como proyectada o posible. Depende de su construcción: con ἵνα, propósito o contenido; con ἐάν, condición; con οὐ μή, negación fuerte; solo, invitación («amemos») o duda («¿qué haremos?»).',
Participio:'Une verbo y adjetivo. Con artículo suele nombrar o describir a alguien («el que cree»). Sin él suele acompañar a otro verbo y decir cuándo, cómo, por qué o con qué condición: esa relación la decide el contexto.',
Imperativo:'Pide que la acción se haga: orden, invitación, permiso o, ante un superior, ruego. El presente suele mirarla como algo continuo o habitual; el aoristo, como un todo.',
Infinitivo:'Nombra la acción, sin persona. Puede completar a otro verbo, decir para qué o ser sujeto. Con artículo y preposición suele indicar tiempo, causa o propósito: ἐν τῷ, διὰ τό, εἰς τό.',
Optativo:'Expresa un deseo o una posibilidad más remota. Es raro en el Nuevo Testamento: su uso más conocido es μὴ γένοιτο, «¡de ningún modo!».'},
c:{N:'Suele nombrar al sujeto, o lo que se dice de él con verbos como εἰμί. A veces también sirve para llamar a alguien.',
G:'Limita o precisa: ¿de quién?, ¿de qué clase? Puede ser posesión, origen, contenido, el todo del que se toma una parte, quien hace la acción o quien la recibe. Decide el contexto.',
D:'Señala a quién o para quién, con qué, dónde o cuándo. Estos usos se tocan entre sí: decide el contexto.',
A:'Suele marcar a quién o a qué alcanza la acción. También puede decir cuánto tiempo o espacio, respecto a qué, o acompañar a un infinitivo como su sujeto.',
V:'Sirve para llamar a alguien y no forma parte de la oración. Con ὦ, poco frecuente en el Nuevo Testamento, suele llevar más énfasis.',
conc:'Aquí el caso viene de la palabra a la que acompaña: une las dos, y no añade un sentido propio.',
part:'El participio toma caso, número y género de aquello a lo que se refiere.'}};
const PARTC={N:' En nominativo suele referirse al sujeto.',G:' En genitivo puede formar con su nombre una oración aparte: el genitivo absoluto.'};
function matiz(t,i){const p=t.pasos[i],b=t.vb;let x='';if(p.k=='Z')return '';
 if(b&&p.k=='t'){const l=p.o.filter(o=>o.ok);x=b.lem=='οἶδα'?MZ.t[b.lem]:b.lem=='εἰμί'?MZ.t[b.lem]:l.length>1?MZ.t.doble:MZ.t[l[0].t]}
 else if(b&&p.k=='v')x=MZ.v[b.vo=='A'?'A':'DNO'.includes(b.vo)||/μαι$/.test(b.lem)?b.vo=='P'?'pdep':'dep':b.vo];
 else if(b&&p.k=='m')x=MZ.m[p.o.find(o=>o.ok).t];
 else if(p.caso)x=MZ.c.part+(PARTC[p.o.find(o=>o.ok).v[0]]||'');
 else if(!b&&/^[Pp]$/.test(t.x[0])&&(!i||p.k=='c'))x=matizPrep(t,i);
 else if(p.k=='c')x=/^Concuerda/.test(p.h)?MZ.c.conc:MZ.c[p.o.find(o=>o.ok).v[0]];
 return x||''}
// Señal de cada forma y un modelo regular: no dicen cuál es la respuesta.
const SEN={t:{Presente:['Sin marca propia: el tema de presente.','λύω'],Imperfecto:['Aumento ε- y tema de presente.','ἔλυον'],Futuro:['σ antes de la terminación; tras λ, μ, ν o ρ no se ve.','λύσω'],Aoristo:['Primero: σα. Segundo: sin σ, con un tema distinto del presente. Aumento ε- solo en indicativo.','ἔλυσα<br>ἔλαβον'],Perfecto:['Reduplicación; en activa, a menudo con κ.','λέλυκα'],Pluscuamperfecto:['Reduplicación y -ει-; a veces, también aumento.','ἐλελύκειν']},
v:{Activa:['-ω, -εις, -ει; en pasado, -ον o -α.','λύω<br>ἔλυσα'],Media:['-μαι, -ται, -νται; en pasado, -μην, -το, -ντο.','λύομαι<br>ἐλυσάμην'],Pasiva:['Como la media, salvo en aoristo (-θη-, -η-) y futuro (-θησ-, -ησ-).','λύομαι<br>ἐλύθην']},
m:{Indicativo:['Vocal de unión breve, ο o ε; en pasado, aumento ε-.','λύομεν'],Subjuntivo:['Vocal larga, ω o η; sin aumento.','λύωμεν'],Participio:['-ντ- en activa, -μεν- en media; después, caso.','λύοντος<br>λυόμενος'],Imperativo:['Solo 2.ª y 3.ª persona; sin aumento.','λῦε<br>λυέτω'],Infinitivo:['-ειν, -σαι, -ναι o -σθαι; no cambia.','λύειν<br>λύεσθαι'],Optativo:['-οι-, -αι- o -ει-; sin aumento.','λύοιμεν']}},
PAR={IPA:'λύω λύεις λύει λύομεν λύετε λύουσι(ν)',IPM:'λύομαι λύῃ λύεται λυόμεθα λύεσθε λύονται',IIA:'ἔλυον ἔλυες ἔλυε(ν) ἐλύομεν ἐλύετε ἔλυον',IIM:'ἐλυόμην ἐλύου ἐλύετο ἐλυόμεθα ἐλύεσθε ἐλύοντο',IFA:'λύσω λύσεις λύσει λύσομεν λύσετε λύσουσι(ν)',IFM:'λύσομαι λύσῃ λύσεται λυσόμεθα λύσεσθε λύσονται',IFP:'λυθήσομαι λυθήσῃ λυθήσεται λυθησόμεθα λυθήσεσθε λυθήσονται',
IAA:'ἔλυσα ἔλυσας ἔλυσε(ν) ἐλύσαμεν ἐλύσατε ἔλυσαν',IAM:'ἐλυσάμην ἐλύσω ἐλύσατο ἐλυσάμεθα ἐλύσασθε ἐλύσαντο',IAP:'ἐλύθην ἐλύθης ἐλύθη ἐλύθημεν ἐλύθητε ἐλύθησαν',I2A:'ἔλαβον ἔλαβες ἔλαβε(ν) ἐλάβομεν ἐλάβετε ἔλαβον',I2M:'ἐλαβόμην ἐλάβου ἐλάβετο ἐλαβόμεθα ἐλάβεσθε ἐλάβοντο',
IRA:'λέλυκα λέλυκας λέλυκε(ν) λελύκαμεν λελύκατε λελύκασι(ν)',IRM:'λέλυμαι λέλυσαι λέλυται λελύμεθα λέλυσθε λέλυνται',ILA:'ἐλελύκειν ἐλελύκεις ἐλελύκει ἐλελύκειμεν ἐλελύκειτε ἐλελύκεισαν',ILM:'ἐλελύμην ἐλέλυσο ἐλέλυτο ἐλελύμεθα ἐλέλυσθε ἐλέλυντο',
SPA:'λύω λύῃς λύῃ λύωμεν λύητε λύωσι(ν)',SPM:'λύωμαι λύῃ λύηται λυώμεθα λύησθε λύωνται',SAA:'λύσω λύσῃς λύσῃ λύσωμεν λύσητε λύσωσι(ν)',SAM:'λύσωμαι λύσῃ λύσηται λυσώμεθα λύσησθε λύσωνται',SAP:'λυθῶ λυθῇς λυθῇ λυθῶμεν λυθῆτε λυθῶσι(ν)',S2A:'λάβω λάβῃς λάβῃ λάβωμεν λάβητε λάβωσι(ν)',S2M:'λάβωμαι λάβῃ λάβηται λαβώμεθα λάβησθε λάβωνται',
MPA:'- λῦε λυέτω - λύετε λυέτωσαν',MPM:'- λύου λυέσθω - λύεσθε λυέσθωσαν',MAA:'- λῦσον λυσάτω - λύσατε λυσάτωσαν',MAM:'- λῦσαι λυσάσθω - λύσασθε λυσάσθωσαν',MAP:'- λύθητι λυθήτω - λύθητε λυθήτωσαν',M2A:'- λάβε λαβέτω - λάβετε λαβέτωσαν',M2M:'- λαβοῦ λαβέσθω - λάβεσθε λαβέσθωσαν',
OPA:'λύοιμι λύοις λύοι λύοιμεν λύοιτε λύοιεν',OPM:'λυοίμην λύοιο λύοιτο λυοίμεθα λύοισθε λύοιντο',OAA:'λύσαιμι λύσαις λύσαι λύσαιμεν λύσαιτε λύσαιεν',OAM:'λυσαίμην λύσαιο λύσαιτο λυσαίμεθα λύσαισθε λύσαιντο',OAP:'λυθείην λυθείης λυθείη λυθείημεν λυθείητε λυθείησαν',O2A:'λάβοιμι λάβοις λάβοι λάβοιμεν λάβοιτε λάβοιεν',O2M:'λαβοίμην λάβοιο λάβοιτο λαβοίμεθα λάβοισθε λάβοιντο'},
SENC={N:'En masculino singular, a menudo -ς; en neutro plural, -α.',G:'Singular: -ου, -ης, -ας u -ος. Plural: siempre -ων.',D:'Singular: lleva ι, a menudo suscrita (-ῳ, -ῃ, -ᾳ, -ι). Plural: -οις, -αις o -σι(ν).',A:'Singular: -ν o -α. Plural: -ους o -ας. En neutro es igual que el nominativo.',V:'No tiene artículo propio. A menudo es igual que el nominativo; en singular puede acabar en -ε: κύριε.'};
function cuadro(t,i){const p=t.pasos[i],b=t.vb;if(!b&&!i&&/^[Pp]$/.test(t.x[0]))return cuadroPrep(p);
 if(p.k=='c'||p.caso)return{t:'Caso, número y género',rej:p.o.map(o=>{const [,c,n,g]=o.v.match(/^([NGDAV])([SP]?)([MFN]?)$/);return[c,n||'S',g]})};
 if(!b)return null;
 if('tvm'.includes(p.k))return{t:{t:'Tiempo',v:'Voz',m:'Modo'}[p.k],c:['Señal','Modelo'],l:p.o.map(o=>[o.t,...SEN[p.k][o.t]]),n:{t:'Modelos en indicativo y voz activa. En pasiva, el aoristo lleva -θη- (ἐλύθην) y el futuro, -θησ- (λυθήσομαι).',v:'En cada modelo, arriba va el presente y abajo el aoristo. En presente, imperfecto y perfecto, media y pasiva se escriben igual.',m:'El participio perfecto activo lleva -οτ-: λελυκότος. En λύω, el indicativo y el subjuntivo coinciden en «yo».'}[p.k]};
 if(p.k=='p'){const seg=b.T=='A'&&/segundo/.test(b.pasos[b.ks.indexOf('t')]?.n||''),fz=pelar(Object.entries(b.fr).sort((x,y)=>y[0]-x[0])[0][1]),V=b.vo=='A'?'A':'AF'.includes(b.T)&&('PO'.includes(b.vo)||/θ(η(ν|ς|μεν|τε|σαν|τι|τω|τωσαν|σ.+)?|ω|ῃς|ῃ|ωμεν|ωσιν?)$/.test(fz))?'P':'M',k=[b.M+(seg&&V!='P'?'2':b.T)+V,b.M+'P'+(V=='P'?'M':V)].find(k=>PAR[k]),f=PAR[k].split(' '),q=f.map(pelar);
  let n=0;const r=q.filter(x=>x!='-');while(r.every(x=>x[n]&&x[n]==r[0][n]))n++;
  if(b.M=='M')n=r[0].match(/^λυθη|^λυσ|^λυ|^λαβ/)[0].length;if(k=='ILA')n=6;const otro=p.o.some(o=>{const e=(o.s||'').replace(/^-/,''),j=ORDP.indexOf(o.p);return e&&e!=q[j].slice(n)});
  return{t:'Persona: '+b.reg.filter((_,j)=>j&&'tvm'.includes(b.ks[j-1])).join(', ').toLowerCase(),c:['Final','Modelo'],l:p.o.map(o=>{const j=ORDP.indexOf(o.p);return[o.t,q[j].length>n?'-'+q[j].slice(n):'nada',f[j]]}),n:(otro?'Este verbo se aparta del modelo regular: guíate por el final que ves en cada opción. ':'')+(k[1]!=b.T&&!seg?'Este tiempo es raro en este modo: el modelo es el del presente. ':'')+(otro?'':'Los verbos en -μι, los contractos y εἰμί tienen variantes.')}}
 return null}

// ---------- PREPOSICIONES Y SUS CASOS: propuesta para revisar con las gramáticas y los léxicos ----------
const PREC={
'ἐν':{D:'dónde o en qué ámbito; también cuándo, con qué medio o en qué circunstancia'},
'εἰς':{A:'hacia dónde o hasta dentro de qué; también para qué o con qué resultado. A veces equivale a «en»'},
'ἐκ':{G:'de dónde sale algo o de qué procede; también causa, o parte de un todo'},
'ἀπό':{G:'desde dónde o desde cuándo; también separación, origen o causa'},
'σύν':{D:'con quién: compañía o unión'},
'πρό':{G:'antes de, en el tiempo o en el lugar'},
'ἀντί':{G:'en lugar de, a cambio de'},
'ἀνά':{A:'sobre todo reparto: «cada uno», «de dos en dos»; ἀνὰ μέσον, «en medio de»'},
'διά':{G:'a través de, por medio de; también durante',A:'a causa de, por'},
'κατά':{G:'contra; también hacia abajo',A:'según, conforme a; también reparto («cada») o a lo largo de un lugar'},
'μετά':{G:'compañía o circunstancia («con»)',A:'después de'},
'περί':{G:'acerca de; también a favor de',A:'alrededor de, en el lugar o en el tiempo'},
'ὑπέρ':{G:'a favor de; a veces acerca de, o en lugar de',A:'más allá de, por encima de'},
'ὑπό':{G:'quién hace la acción («por»), sobre todo con verbos pasivos',A:'bajo, debajo de'},
'ἐπί':{G:'sobre, en; también ante, o en tiempos de',D:'sobre, junto a; también en qué se apoya o por qué motivo',A:'sobre o hacia; también contra, o durante cuánto tiempo'},
'παρά':{G:'de parte de',D:'junto a, con; también a juicio de',A:'junto a, a lo largo de; también más que, o en contra de'},
'πρός':{A:'hacia, a, ante; también para, o en relación con',D:'junto a; poco frecuente en el Nuevo Testamento',G:'en provecho de; una sola vez en el Nuevo Testamento'},
'ἅμα':{D:'junto con'},'ἐγγύς':{G:'cerca de',D:'cerca de'},'χωρίς':{G:'sin, aparte de'},'ὀπίσω':{G:'detrás de; también en pos de'},'χάριν':{G:'a causa de, en favor de'},'εἵνεκεν':{G:'por causa de'},'ἕνεκα':{G:'por causa de'},'πλησίον':{G:'cerca de'},'πλήν':{G:'excepto'},'ὀψέ':{G:'después de, o tarde en: se discute'},'ὡς':{}};
const rige=o=>PREC[o.t]||{G:o.s},ORDC='GDA',casoM=c=>CASOS[c].toLowerCase(),corta=s=>s.split(';')[0].split('. ')[0];
// matiz de la preposición (paso 0) y del caso que la acompaña
function matizPrep(t,i){const o=t.pasos[0].o.find(o=>o.ok),R=rige(o),cs=[...ORDC].filter(c=>R[c]);
 if(!i)return cs.length>1?`${o.t} puede ir con ${cs.length==2?'dos casos':'tres casos'}, y su sentido cambia: fíjate en el caso de lo que sigue.`:'';
 const c=t.pasos[i].o.find(o=>o.ok).v[0];if(!R[c])return `Este no es el caso habitual con ${o.t}: aquí depende de cómo está construida la frase.`;
 const ot=cs.filter(x=>x!=c);return `${o.t} con ${casoM(c)}: ${R[c]}. ${ot.length?`En cambio, con ${ot.map(x=>`${casoM(x)}: ${corta(R[x])}`).join('; con ')}. El sentido lo dan los dos juntos, no el caso solo.`:''}`}
function cuadroPrep(p){return{t:'Preposiciones y sus casos',c:['Con qué caso y qué suele aportar'],
 l:p.o.map(o=>{const R=rige(o),cs=[...ORDC].filter(c=>R[c]);return[`<span lang="grc">${o.t}</span>`,cs.map(c=>`<b>${CASOS[c]}:</b> ${R[c]}.`).join('<br>')||'No pide un caso fijo.']}),
 // en orden alfabético: el orden interno delataría la respuesta
 ord:p.o.map((o,k)=>[pelar(o.t),k]).sort((a,b)=>a[0]<b[0]?-1:1).map(x=>x[1]),
 n:'Son usos frecuentes, no todos los posibles. El contexto decide.'}}
