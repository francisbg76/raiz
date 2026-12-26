// PREGUNTAS: se generan a partir de las funciones de OpenText y el análisis de MACULA. Las explicaciones son propuesta para revisar.
const FUN={pre:'predicador',suj:'sujeto',com:'complemento',adj:'adjunto',neg:'adjunto',con:'conjunción',voc:'apelación',oth:'otra función',par:'partícula'};
const CAPAS=[['V','Verbos desde la raíz'],['S','Sujeto y complemento'],['M','Modificadores: ¿cuál?, ¿de quién?'],['P','Preposiciones'],['D','Otros adjuntos, negación y partículas'],['K','Conjunciones'],['Z','Sentido (opcional)']];
const SUB=[['x','Prefijo'],['t','Tiempo'],['v','Voz'],['m','Modo'],['p','Persona'],['c','Caso, número y género']];
const CAPA_DE={V:'V',S:'S',C:'S',L:'S',R:'S',0:'S',M:'M',P:'P',p:'P',A:'D',D:'D',G:'D',I:'D',K:'K'};
const ARTIC={MS:{N:'ὁ',G:'τοῦ',D:'τῷ',A:'τὸν'},FS:{N:'ἡ',G:'τῆς',D:'τῇ',A:'τὴν'},NS:{N:'τὸ',G:'τοῦ',D:'τῷ',A:'τὸ'},MP:{N:'οἱ',G:'τῶν',D:'τοῖς',A:'τοὺς'},FP:{N:'αἱ',G:'τῶν',D:'ταῖς',A:'τὰς'},NP:{N:'τὰ',G:'τῶν',D:'τοῖς',A:'τὰ'}};
const RESERVA={part:['ἀμήν','οὐαί','ναί','οὕτως'],nom:['θεός','κόσμος','υἱός','λόγος','ἡμέρα','ζωή','ἄνθρωπος','πνεῦμα','νόμος','χάρις'],pron:['αὐτός','ἐγώ','σύ','οὗτος','τις','ὅς'],prep:['εἰς','ἐν','ἐκ','διά','ἀπό','πρός','ἐπί','μετά','κατά','περί','ὑπό','παρά'],conj:['καί','δέ','γάρ','ἀλλά','ἵνα','ὅτι','οὖν','εἰ','ὡς','ὥστε','ἤ'],adv:['νῦν','οὕτω','ἐκεῖ','πάλιν','τότε','ἤδη','ἔτι','ὧδε']};
const NADA={t:'No está escrito',s:'lo dice solo el verbo',nada:1};

function armaPreguntas(Vs,LEX,PORLEMA){
 const {U,T,id}=Vs,r=azar(id),L=i=>LEX[i],cas=c=>c?CASOS[c[0]].toLowerCase():'';
 const nomin=T.filter(t=>'SCAM'.includes(t.x[0])).map(t=>t.x[4]).concat(T.filter(t=>t.x[0]=='P').map(t=>t.x[5]));
 const casilla=(i)=>[...pelar(U[i].w.split(' ').at(-1).replace('’',''))].length;
 const op=i=>({t:L(i)[0],s:L(i)[1],g:1,i});
 const pal=(k,q,c,ok,res,n,extra=[],dest=-1)=>{
  const cand=[],ya=new Set([L(ok)[0]]);const mete=i=>{if(i==null||ya.has(L(i)[0]))return;ya.add(L(i)[0]);cand.push(op(i))};
  if(res=='nom'||res=='pron')nomin.slice().sort(()=>r()-.5).forEach(mete);
  RESERVA[res].slice().sort(()=>r()-.5).forEach(l=>mete(PORLEMA[l]));
  const o=[{...op(ok),ok:1},...extra,...cand.slice(0,3-extra.length)];
  o.forEach(x=>{if(x.ok||x.no)return;const m=dest>=0?casilla(dest):0;x.no=`${x.t}, «${x.s}», no es la palabra que va aquí.${m?` Mira las casillas: hay ${m} ${m==1?'letra':'letras'}.`:''}`});
  return{k,q,c,mez:1,o,n}};
 // q = palabra; nombre = '{n}' cuando concuerda con otra
 const caso=(i,cs,n,q,nombre='')=>art=>{const [K,N,G]=cs,l=L(i),sus=/^N-/.test(U[q].m.split(' ').at(-1)),conG=!sus&&!!G,propio=sus&&/^[Α-ΩἈ-Ὧ]/.test(l[0]);
  const real=U[q].w.replace(/̀/g,'́'),forma=(c,nu,g)=>{const f=l[3][(nu||'')+(g||'')]?.[c];return f?(art&&ARTIC[g+nu]?.[c]?ARTIC[g+nu][c]+' ':'')+f:''},forma2=(c,nu,g)=>{const f=forma(c,nu,g);return f&&c+(nu||'')+(g||'')==cs&&pelar(f)!=pelar(real)?real:f};
  const que=conG?'caso, número y género':propio||!N?'caso':'caso y número';
  return{k:'c',que,q:'¿Qué forma pide su función?',c:que[0].toUpperCase()+que.slice(1),h:nombre?`Concuerda con ${nombre}.`:sus&&G?`Es ${GENEROS[G]}.`:'',o:opcionesForma(cs,forma2,azar(id+i+cs),{conG,nombre,propio}),n:`${nomForma(cs,!!G)}${n}`}};
 T.forEach((t,ti)=>{
  const x=t.x,tipo=x[0];t.L=CAPA_DE[tipo];t.id=`${id}.${ti}`;t.u=x[2];t.fila=x[1];
  if(tipo=='X')return;
  if(tipo=='V'){const u=U[t.u[0]];t.vb=u.vb;t.pasos=u.vb.pasos;return}
  if(tipo=='0'){const vb=U[x[3]].vb;t.v=x[3];t.sin=PERSONAS[vb.pn].split(',')[0];
   const ot=[];const ya=new Set();for(const q of T){const c=q.x;if('CAPM'.includes(c[0])){const i=c[0]=='P'?c[5]:c[4],cs=c[0]=='P'?c[6]:c[5];if(cs&&cs[0]!='N'&&!ya.has(i)&&ot.length<2){ya.add(i);ot.push({...op(i),no:`En este versículo ${L(i)[0]} está en ${cas(cs)}: no es el sujeto.`})}}}
   const o=[{...NADA,ok:1},...ot];for(const l of RESERVA.nom){if(o.length>3)break;const i=PORLEMA[l];if(!ya.has(i))o.push({...op(i),no:`${l} no está escrito en esta oración.`})}
   t.pasos=[{k:'S',q:'¿Quién o qué {v}?',c:'¿Hay un sujeto escrito?',mez:1,o,n:`No hay sujeto escrito en esta oración. La terminación del verbo ya dice quién: «${PERSONAS[vb.pn]}».`}];return}
  t.v=x[3];const li=x[4],l=L(li),q0=t.u[0],w=U[q0].w,art=w.includes(' '),prop=/^[Α-ΩἈ-Ὧ]/.test(l[0]);
  if(tipo=='I'){t.v=-1;t.pasos=[pal('D','¿Con qué palabra llama la atención?','¿Hay una partícula que llame la atención?',li,'part',`${l[0]}, «he aquí». Aquí se trata como partícula: no cambia de forma y se coloca entera. Nació como imperativo aoristo medio de la raíz ἰδ-, «ver»: «¡mira!».`,[],q0)];return}
  if(tipo=='K'){t.pasos=[pal('K','¿Con qué palabra se une a lo demás?','¿Qué conjunción o partícula la une?',li,'conj',`${l[0]}, «${l[1]}».${['δέ','γάρ','οὖν','μέν','τέ'].includes(l[0])?' Nunca va primera en su oración.':''}${/’/.test(w)?' Ante vocal pierde la letra final.':''}`,[],q0)];return}
  if(tipo=='G'){const me=l[0]=='μή',om=PORLEMA[me?'οὐ':'μή'];t.pasos=[{k:'D',q:'¿Se afirma o se niega?',c:'¿Hay negación?',mez:1,o:[{...op(li),ok:1},{t:'Nada',s:'la oración afirma',no:'Hay casillas para una negación.'},{...op(om),no:me?'οὐ acompaña normalmente al indicativo.':'μή acompaña normalmente a los otros modos.'}],n:`${w.replace(/^./,c=>c)}${me?'. Suele acompañar a los modos distintos del indicativo.':'. Es la negación habitual del indicativo.'} OpenText la cuenta como adjunto.`}];return}
  if(tipo=='D'){t.pasos=[pal('D','¿Cómo, cuándo o dónde?','¿Hay un adverbio?',li,'adv',`${l[0]}, «${l[1]}». Es invariable.`,[],q0)];return}
  if(tipo=='p'){t.pasos=[pal('P','¿Dónde, adónde, cómo, por medio de quién…? Empieza por la preposición.','¿Qué preposición lo introduce?',li,'prep',`${l[0]}, «${l[1]}».`,[],q0)];return}
  if(tipo=='P'){const ni=x[5],cs=x[6],n=L(ni),nw=U[t.u[1]].w,na=nw.includes(' ');
   t.pasos=[pal('P','¿Dónde, adónde, cómo, por medio de quién…? Empieza por la preposición.','¿Hay una preposición? Empieza por ella.',li,'prep',`${l[0]}, «${l[1]}». Abre las casillas de su núcleo.${/’/.test(w)?' Ante vocal pierde la letra final.':''}`,[],q0),
    pal('P',`¿${w} qué o quién?`,'¿Cuál es el núcleo de la frase?',ni,/^(αὐτός|ἐγώ|σύ|οὗτος|τις|ὅς|τίς|ἐκεῖνος|ἑαυτοῦ|ἀλλήλων)$/.test(n[0])?'pron':'nom',`${n[0]}, «${n[1]}»${na?', con su artículo':''}.`,[],t.u[1])];
   if(cs)t.pasos.push(caso(ni,cs,`: ${rige({t:l[0],s:l[1]})[cs[0]]?`${l[0]} pide ${cas(cs)}.`:`no es el caso habitual con ${l[0]}; depende de la construcción.`}${['διά','ἐπί','κατά','μετά','παρά','περί','ὑπέρ','ὑπό','πρός'].includes(l[0])?' Con otro caso, esta preposición cambia de sentido.':''}`,t.u[1])(na));return}
  const cs=x[5],nu=x[6],vb=t.v>=0&&U[t.v].vb?U[t.v]:null,cop=vb&&/^(εἰμί|γίνομαι|ὑπάρχω)$/.test(vb.vb.lem),K=cs&&cs[0],nuc=nu>=0?nu:-1;t.nuc=nuc;
  const pron=/^(αὐτός|ἐγώ|σύ|οὗτος|τις|ὅς|τίς|ἐκεῖνος|ἑαυτοῦ|ἀλλήλων|ὁ|ὅστις)$/.test(l[0]),cuanto=/^(πᾶς|ἅπας|πολύς|ὅλος|ὀλίγος|εἷς|δύο|τρεῖς|τέσσαρες|πέντε|ἑπτά|δέκα|δώδεκα|ὅσος|οὐδείς|μηδείς)$/.test(l[0]);
  const Q={S:['¿Quién o qué {v}?','¿Hay un sujeto escrito?'],C:[cop&&K=='N'?'¿Qué o quién es?':K=='D'?'¿A quién o a qué {v}?':'¿A quién o qué {v}?','¿Hay un complemento?'],A:['¿Cuándo, cómo, con qué, a quién…?','¿Hay un adjunto sin preposición?'],L:['¿A quién se dirige?','¿Hay alguien a quien se llama?'],R:['¿Qué palabra falta aquí?','¿Qué palabra falta aquí?'],
   M:[l[0]=='ὁ'?'¿Qué artículo acompaña a {n}?':K=='G'&&!cuanto?'¿De quién o de qué {n}?':cuanto?'¿Cuánto o cuántos {n}?':cs&&cs[1]=='P'?'¿Cuáles {n}?':'¿Cuál {n}?',`¿Qué más hay dentro del ${FUN[U[q0].f]}?`]}[tipo];
  if(!vb){if(tipo=='S')Q[0]='¿De quién o de qué se habla?';if(tipo=='C')Q[0]='¿Qué se dice de ello?'}
  const nota={S:{N:'es el sujeto.',A:'el sujeto de un infinitivo va en acusativo.',G:'forma con el participio una oración aparte.'},C:{A:'es el complemento.',N:'con verbos como εἰμί, el complemento también va en nominativo.',D:'este complemento va en dativo.',G:'este complemento va en genitivo.'},A:{D:'aquí no necesita preposición.',A:'aquí no necesita preposición.',G:'aquí no necesita preposición.'},L:{V:'sirve para llamar a alguien.',N:'aquí se usa para llamar a alguien.'},M:{G:nuc>=0?'se relaciona con {n}.':'relaciona este nombre con otro.'}}[tipo]?.[K];
  const mismo=tipo=='M'&&nuc>=0&&cs&&U[nuc].k==K,mq=U[q0].m.split(' ').at(-1),mn=nuc>=0?U[nuc].m.split(' ').at(-1).replace(/-[CS]$/,'').split('-').at(-1):'',conc=mismo&&mn.slice(1)==cs.slice(1)&&!(K=='G'&&/^[NP]-/.test(mq));
  t.pasos=[pal('S',Q[0],Q[1],li,pron?'pron':'nom',`${l[0]}, «${l[1]}»${art?', con su artículo':''}.`,tipo=='S'?[{...NADA,no:'Sí está escrito. Mira cuántas letras faltan.'}]:[],q0)];
  t.pasos[0].k=t.L;
  if(cs)t.pasos.push(caso(li,cs,`: ${conc?'concuerda con {n}.':nota||'lo pide su función en la oración.'}`,q0,conc&&!/^N-/.test(mq)?'{n}':'')(art));
 });
 return T;
}
// Sentido: sin respuesta correcta
const NOSE='Aún no lo sé';
const HECHAS={'JHN.3.16':[['¿Cómo amó? Οὕτως…','La forma es la misma en las dos lecturas.','Manera: «de este modo»','Intensidad: «tanto»','Las dos',NOSE],['¿Qué abarca κόσμον?','Compara los otros usos de κόσμος en Juan.','La gente','La creación','Lo que se opone a Dios',NOSE],['¿Cómo entiendes μονογενῆ?','Los léxicos discuten su origen.','Único','Unigénito, engendrado',NOSE],['¿Para qué o con qué resultado? ἵνα…','ἵνα con subjuntivo admite las dos cosas.','Propósito: «para que»','Resultado: «de modo que»','Las dos',NOSE]],
 'JHN.3.17':[['¿Qué matiz tiene κρίνῃ aquí?','El verbo cubre los dos sentidos.','Juzgar','Condenar',NOSE],['¿Por medio de quién? δι’ αὐτοῦ…','διά con genitivo.','Por medio de él, como agente','A través de él, como camino',NOSE]]};
function sentido(Vs){
 const {U,T,id}=Vs;let l=HECHAS[id];
 if(!l){l=[];
  for(const t of T){const x=t.x,w=i=>U[i].w,lem=t.pasos&&t.pasos[0].o.find(o=>o.ok)?.t;
   if(x[0]=='M'&&x[5]&&x[5][0]=='G'&&x[6]>=0&&U[x[6]].vi<0&&/^[NT]/.test(U[t.u[0]].m)&&/N-/.test(U[t.u[0]].m)&&/N-/.test(U[x[6]].m)&&U[x[6]].k!='G')l.push([`¿Qué relación expresa ${w(t.u[0])} con ${w(x[6])}?`,'El genitivo solo dice que hay relación.','Pertenencia u origen','Hace la acción (subjetivo)','Recibe la acción (objetivo)','Explica o califica',NOSE]);
   if(x[0]=='K'&&lem=='ἵνα')l.push([`¿Qué relación marca ${w(t.u[0])}?`,'ἵνα con subjuntivo admite varias.','Propósito: «para que»','Resultado: «de modo que»','Contenido: «que»',NOSE]);
   if(x[0]=='K'&&lem=='ὅτι')l.push([`¿Qué relación marca ${w(t.u[0])}?`,'La forma es la misma.','Contenido: «que»','Causa: «porque»',NOSE]);
   if(x[0]=='V'&&t.vb.M=='P'&&U[t.u[0]].f=='adj'&&U[t.u[0]].k=='N')l.push([`¿Cómo se relaciona ${w(t.u[0])} con la acción principal?`,'El participio no lo dice por sí mismo.','Tiempo: «cuando», «después de»','Causa: «porque»','Medio o manera','Condición o contraste',NOSE]);
   if(x[0]=='P'&&lem=='ἐν')l.push([`¿Qué sentido tiene ${w(t.u[0])} ${w(t.u[1])}?`,'ἐν con dativo cubre un campo amplio.','Lugar o esfera','Medio: «con», «por»','Tiempo','Compañía o unión',NOSE]);}
  l=l.slice(0,4)}
 return l.map(([q,h,...o],i)=>({L:'Z',u:[],id:`${id}.z${i}`,x:['Z'],pasos:[{k:'Z',q,c:q,h,lib:1,o:o.map(t=>({t,ok:1})),n:'Anotado. Aquí no hay respuesta correcta: es tu lectura, para comprobarla con tus gramáticas y léxicos.'}]}));
}
const TRADUCCION={'JHN.3.16':'Porque así / tanto amó Dios al mundo, que dio al Hijo único, para que todo el que cree en él no perezca, sino que tenga vida eterna.','JHN.3.17':'Porque Dios no envió al Hijo al mundo para juzgar al mundo, sino para que el mundo sea salvado por él.'};
