// Pétalas 3D renderizadas no Blender: atlas 8×6, três pétalas com 16 quadros de giro.
const Q=112;let cv,cx,atlas,ps=[],W,H,dpr,vento=0,alvo=0,toque=null,ativo=true,nivel=1,ult=0,raf=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function nova(topo){const z=Math.random();return{x:rnd(-.1,1.15)*W,y:topo?rnd(-160,-20):rnd(-.1,1)*H,z,t:13+z*z*36,vy:16+z*52,f:rnd(0,16),vf:rnd(4,11)*(Math.random()<.5?-1:1),p:Math.random()*3|0,s:rnd(0,7),a:rnd(0,6.3),va:rnd(-.7,.7),vx:0,vida:1,o:.5+z*.5}}
function medir(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;encher()}
const total=()=>Math.round((innerWidth<700?24:42)*nivel);
function encher(){while(ps.filter(p=>!p.extra).length<total())ps.push(nova(false))}
function quadro(t){
  raf=requestAnimationFrame(quadro);const dt=Math.min(.05,(t-ult)/1000||0);ult=t;
  if(Math.random()<dt*.16)alvo=rnd(-70,26);vento+=(alvo-vento)*dt*.55;
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  let vivas=0;const max=total();
  ps=ps.filter(p=>{
    if(!p.extra&&++vivas>max)return false;
    p.s+=dt;const pu=vento*(.4+p.z)+Math.sin(p.s*1.3)*22*(.5+p.z);
    if(toque){const dx=p.x-toque.x,dy=p.y-toque.y,d=Math.hypot(dx,dy)||1;if(d<130){const f=(1-d/130)*620*dt;p.vx+=dx/d*f;p.vyx=(p.vyx||0)+dy/d*f;p.vf+=f*.02}}
    p.vx*=1-1.8*dt;p.vyx=(p.vyx||0)*(1-1.8*dt);
    p.x+=(pu+p.vx)*dt;p.y+=(p.vy+p.vyx+Math.cos(p.s*1.7)*9)*dt;p.f=(p.f+p.vf*dt+160)%16;p.a+=p.va*dt;
    if(p.extra)p.vida-=dt*.55;
    if(p.y>H+50||p.x<-160||p.x>W+190||p.vida<=0){if(p.extra)return false;Object.assign(p,nova(true))}
    const i=p.p*16+(p.f|0);cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.globalAlpha=p.o*Math.min(1,p.vida*2);
    cx.drawImage(atlas,i%8*Q,(i/8|0)*Q,Q,Q,-p.t/2,-p.t/2,p.t,p.t);cx.restore();return true});
}
function rodar(){cancelAnimationFrame(raf);if(ativo&&!document.hidden&&atlas.complete){ult=performance.now();raf=requestAnimationFrame(quadro)}else cx?.clearRect(0,0,W*2,H*2)}
export function iniciar(){
  cv=document.getElementById('petalas');cx=cv.getContext('2d');atlas=new Image();atlas.onload=rodar;atlas.src='img/petalas.webp';medir();
  addEventListener('resize',medir);document.addEventListener('visibilitychange',rodar);
  addEventListener('pointermove',e=>toque={x:e.clientX,y:e.clientY},{passive:true});addEventListener('pointerdown',e=>toque={x:e.clientX,y:e.clientY},{passive:true});
  for(const e of['pointerup','pointercancel','pointerleave'])addEventListener(e,()=>setTimeout(()=>toque=null,250),{passive:true});
}
export function intensidade(n){nivel=n;if(cv)encher()}
export function ligar(v){ativo=v;if(cv)rodar()}
export function chuva(n=70){if(!ativo)return;cv.classList.add('frente');for(let i=0;i<n;i++){const p=nova(true);p.extra=1;p.vida=2.2;p.y=rnd(-H*.5,-20);p.vy*=2.2;p.t*=1.25;ps.push(p)}setTimeout(()=>cv.classList.remove('frente'),3600)}
