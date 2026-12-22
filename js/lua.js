// Fase da lua pela elongação Sol-Lua (Meeus, termos principais).
const R=Math.PI/180;
export function elongacao(d=new Date()){
  const T=(d.getTime()/864e5+2440587.5-2451545)/36525;
  const D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,N=134.9633964+477198.8675055*T,F=93.272095+483202.0175233*T,s=x=>Math.sin(x*R);
  const e=D+6.289*s(N)-2.1*s(M)+1.274*s(2*D-N)+.658*s(2*D)+.214*s(2*N)-.11*s(D)-.114*s(2*F)+.059*s(2*D-2*N)+.057*s(2*D-M-N)+.053*s(2*D+N)+.046*s(2*D-M)-.041*s(M-N)-.02*s(2*M);
  return ((e%360)+360)%360;
}
export const FASES=['Nova','Crescente','Cheia','Minguante'];
export function lua(d=new Date()){
  const e=elongacao(d),q=Math.floor(e/90);
  let t=d.getTime();do{t+=36e5}while(Math.floor(elongacao(new Date(t))/90)===q);
  return {e,fase:FASES[q],luz:Math.round((1-Math.cos(e*R))/2*100),proxima:FASES[(q+1)%4],quando:new Date(t)};
}
// Desenho visto do hemisfério sul: a crescente ilumina o lado esquerdo.
export function luaSvg(e){
  const k=Math.cos(e*R),r=46,rx=Math.abs(k)*r,cresc=e<180;
  const lado=cresc?0:1,dentro=(k>0)===cresc?1:0;
  return `<svg class="lua" viewBox="0 0 100 100" aria-hidden="true"><circle class="sombra" cx="50" cy="50" r="${r}"/><path class="luz" d="M50 4A${r} ${r} 0 0 ${lado} 50 96A${rx.toFixed(2)} ${r} 0 0 ${dentro} 50 4Z"/></svg>`;
}
