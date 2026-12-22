// Sons de interface e ambientes. Usa arquivos gravados (audio/som-*.m4a) quando existem; senão sintetiza.
let ac,amb=null,gravados=new Set();
export const AMBIENTES=[['chuva','Chuva mansa'],['riacho','Riacho'],['mata','Mata ao amanhecer'],['noite','Noite de grilos'],['mar','Ondas do mar']];
export const definir=l=>gravados=new Set(l);
const ctx=()=>{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac};
function ruido(){const c=ctx(),b=c.createBuffer(2,c.sampleRate*6,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let a=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;a=(a+.02*w)/1.02;d[i]=w*.35+a*2.2}}const s=c.createBufferSource();s.buffer=b;s.loop=true;return s}
function filtro(t,f,q=.7){const n=ctx().createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q;return n}
function lfo(param,f,g){const o=ctx().createOscillator(),k=ctx().createGain();o.frequency.value=f;k.gain.value=g;o.connect(k).connect(param);o.start();return o}
export function nota(f=523,q=0,v=.12){try{const c=ctx(),t=c.currentTime+q;[1,2.01,3.02].forEach((m,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(1+i*2.4),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+1.9/(1+i*.6));o.connect(g).connect(c.destination);o.start(t);o.stop(t+2)})}catch{}}
export const sino=()=>gravados.has('som-sino')?tocar('som-sino'):[587,784,880,1175].forEach((f,i)=>nota(f,i*.16));
export const toque=()=>nota(880,0,.05);
function tocar(id){const a=new Audio(`audio/${id}.m4a`);a.volume=.6;a.play().catch(()=>{})}
export function parar(){if(!amb)return;const a=amb;amb=null;a.g.gain.setTargetAtTime(0,ctx().currentTime,.5);setTimeout(()=>a.nos.forEach(n=>{try{n.stop()}catch{}}),2500);clearInterval(a.tm)}
export const atual=()=>amb?.id;
export function ambiente(id){
  parar();if(!id)return;
  if(gravados.has('som-'+id)){ // laco sem emenda: o arquivo tem 0,5 s de sobra em cada ponta
    const c=ctx(),g=c.createGain(),eu=amb={id,g,nos:[]};g.gain.value=0;g.connect(c.destination);
    fetch(`audio/som-${id}.m4a`).then(r=>r.arrayBuffer()).then(x=>c.decodeAudioData(x)).then(b=>{if(amb!==eu)return;const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.5;s.loopEnd=b.duration-.5;s.connect(g);s.start(0,.5);eu.nos.push(s);g.gain.setTargetAtTime(.55,c.currentTime,1)}).catch(()=>{if(amb===eu){gravados.delete('som-'+id);amb=null;ambiente(id)}});return}
  const c=ctx(),g=c.createGain(),nos=[];g.gain.value=0;g.gain.setTargetAtTime(.2,c.currentTime,1.2);g.connect(c.destination);let tm;
  const r=ruido();nos.push(r);const canal=(f,v)=>{const k=c.createGain();k.gain.value=v;r.connect(f).connect(k).connect(g);return k};
  if(id==='chuva'){canal(filtro('highpass',1800),.5);canal(filtro('lowpass',420),.45)}
  if(id==='riacho'){const f=filtro('bandpass',900,.8);canal(f,1);nos.push(lfo(f.frequency,.37,320),lfo(f.frequency,1.9,160));canal(filtro('highpass',3200),.13)}
  if(id==='mar'){const k=canal(filtro('lowpass',620),.55);nos.push(lfo(k.gain,.09,.42));const h=canal(filtro('highpass',2600),.09);nos.push(lfo(h.gain,.09,.08))}
  if(id==='mata'||id==='noite'){canal(filtro('lowpass',300),.35);const ave=()=>{if(document.hidden)return;const n=c.currentTime,o=c.createOscillator(),v=c.createGain(),p=c.createStereoPanner?.();const m=id==='mata',b=m?2100+Math.random()*1700:4300+Math.random()*200;const rep=m?2+Math.random()*4|0:5;v.gain.value=0;for(let i=0;i<rep;i++){const t=n+i*(m?.17:.06);o.frequency.setValueAtTime(b,t);if(m)o.frequency.exponentialRampToValueAtTime(b*(.75+Math.random()*.6),t+.11);v.gain.setTargetAtTime(m?.09:.035,t,.01);v.gain.setTargetAtTime(0,t+(m?.08:.025),.015)}o.connect(v);if(p){p.pan.value=Math.random()*1.6-.8;v.connect(p).connect(g)}else v.connect(g);o.start(n);o.stop(n+2)};tm=setInterval(ave,id==='mata'?1700:520)}
  r.start();amb={id,g,nos,tm};
}
