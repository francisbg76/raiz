// PUNTAJE Y SONIDO. Los puntos se calculan del avance guardado; los sonidos los genera el navegador, sin archivos.
const PUNTOS={bien:3,pista:2,fallo:1,vista:0,palabra:2,verso:[5,10],pasaje:[10,20]};
// [inicio en s, frecuencia, duración, fuerza]
const SONIDOS={
 ok:[[0,659.3,.2,.5]],
 palabra:[[0,659.3,.22,.5],[.11,987.8,.42,.5]],
 verso:[[0,523.3,1,.4],[.07,659.3,1,.38],[.14,784,1,.36],[.21,1046.5,1.1,.36]],
 // fanfarria: tres notas de llamada, subida, acorde final sostenido y campanas ('m' = timbre de metal)
 pasaje:[[0,392,.13,.4,'m'],[.14,392,.13,.4,'m'],[.28,392,.13,.4,'m'],[.42,523.3,.34,.46,'m'],[.42,329.6,.34,.26,'m'],[.8,659.3,.2,.44,'m'],[.8,392,.2,.24,'m'],[1.02,784,.24,.46,'m'],[1.02,523.3,.24,.24,'m'],
  [1.3,1046.5,1.7,.36,'m'],[1.3,784,1.7,.26,'m'],[1.3,659.3,1.7,.24,'m'],[1.3,523.3,1.7,.24,'m'],[1.3,261.6,1.7,.26,'m'],
  [1.45,1318.5,.7,.22],[1.56,1568,.7,.22],[1.67,2093,.8,.22],[1.85,1568,.7,.18],[1.96,2093,.8,.2],[2.07,2637,1.1,.18]]};
const CAMPANA=[[1,1],[2,.22],[3,.06]],METAL=[[1,1],[2,.55],[3,.36],[4,.2],[5,.11],[6,.06]];
function musica(ctx,sal,tipo,t0){
 for(const [ini,f,d,g,m] of SONIDOS[tipo])for(const [mul,peso] of m?METAL:CAMPANA){
  const o=ctx.createOscillator(),v=ctx.createGain(),t=t0+ini,x=g*peso*(m?.62:1);o.type='sine';o.frequency.value=f*mul;
  v.gain.setValueAtTime(.0001,t);
  if(m){v.gain.linearRampToValueAtTime(x,t+.02+.006*mul);v.gain.linearRampToValueAtTime(x*.72,t+d*.6);v.gain.linearRampToValueAtTime(0,t+d+.1)}   // sostenido, como un metal
  else{v.gain.exponentialRampToValueAtTime(x,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d/Math.sqrt(mul))}
  o.connect(v).connect(sal);o.start(t);o.stop(t+d+.15)}
}
let audio=null,volumen=null;
function suena(tipo){
 try{
  if(!audio){audio=new(window.AudioContext||window.webkitAudioContext)();volumen=audio.createGain();volumen.gain.value=.38;volumen.connect(audio.destination)}
  const va=()=>musica(audio,volumen,tipo,audio.currentTime+.02);
  audio.state=='running'?va():audio.resume().then(va,()=>{});
 }catch{}
}

// confeti con los colores de las funciones; no estorba al tocar y se quita solo. Con «reducir movimiento» no aparece.
let quitaConfeti=null;
function confeti(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;quitaConfeti?.();
 const c=document.createElement('canvas'),W=innerWidth,H=innerHeight,r=Math.min(2,devicePixelRatio||1),g=c.getContext('2d');
 c.id='confeti';c.setAttribute('aria-hidden','true');c.width=W*r;c.height=H*r;c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9';
 (document.querySelector('dialog[open]')||document.body).append(c);
 const COL=['#8c2f1b','#1f5673','#d9a021','#3f7a3a','#7a4b94','#d9643a','#2b8c8c'],az=(a,b)=>a+Math.random()*(b-a),n=W<601?130:210,k=Math.sqrt(H/700);
 const P=Array.from({length:n},(_,i)=>{const la=i%3,x=la==2?az(0,W):la?W+6:-6,s=la?-1:1;
  return la==2?{x,y:az(-H*.5,-10),vx:az(-40,40),vy:az(90,190),t:az(1.1,1.7)}:{x,y:H*az(.55,.75),vx:s*az(.15,1.05)*Math.min(W,900)*.95,vy:-az(560,1080)*k,t:az(0,.25)}})
  .map(p=>({...p,w:az(6,11),h:az(9,16),a:az(0,6.3),va:az(-7,7),f:az(0,6.3),vf:az(5,12),c:COL[Math.random()*COL.length|0],o:Math.random()<.25}));
 const DUR=4.6;let t0=0,ant=0,id=0;const fin=()=>{cancelAnimationFrame(id);c.remove();quitaConfeti=null};quitaConfeti=fin;
 const cuadro=ms=>{t0||=ms;const t=(ms-t0)/1000,d=Math.min(.04,t-ant);ant=t;if(t>DUR)return fin();
  g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);g.globalAlpha=Math.min(1,(DUR-t)/.8);
  for(const p of P){if(t<p.t)continue;const y=Math.exp(-1.1*d);p.vx*=y;p.vy=p.vy*y+720*d;if(p.vy>250)p.vy=250;p.x+=(p.vx+Math.sin(p.f)*26)*d;p.y+=p.vy*d;p.a+=p.va*d;p.f+=p.vf*d;
   g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(1,Math.cos(p.f));g.fillStyle=p.c;if(p.o){g.beginPath();g.arc(0,0,p.w/2,0,7);g.fill()}else g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()}
  id=requestAnimationFrame(cuadro)};id=requestAnimationFrame(cuadro);
}
