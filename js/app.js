import {ERVAS} from '../dados/ervas.js';import {RECEITAS} from '../dados/receitas.js';
import {ORIXAS,LINHAS,ORACOES,GUIA,VELAS,CRISTAIS,DATAS,SEMANA,SENTIR,PETALAS,PASSOS_JARDIM} from '../dados/axe.js';
import {lua,luaSvg,elongacao} from './lua.js';import * as pet from './petalas.js';import * as som from './som.js';import {todas} from './narra.js';

/* ——— versão APK: o Android oferece estas funções pela ponte FlorApp ——— */
const APK=window.FlorApp;
if(APK){
  const poe=(k,v)=>Object.defineProperty(navigator,k,{value:v,configurable:true});
  poe('share',async d=>APK.compartilhar(d.title||'',d.text||''));
  poe('wakeLock',{request:async()=>{APK.telaLigada(true);return{release:async()=>APK.telaLigada(false)}}});
  window.florVoltar=()=>D.open?(D.close(),true):false;
  window.florSair=()=>{if(A&&!A.pausado)alternar();som.parar()};
}
/* ——— utilidades ——— */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const por=(l,id)=>l.find(x=>x.id===id);
const VOZ=Object.fromEntries(todas().map(x=>[x.id,x]));
const PADRAO={nome:'',tema:'auto',cuidados:[],favs:[],diario:[],lista:[],flores:0,dias:[],petala:'',respiros:0,escala:1,petalas:1,calmo:false,inicio:false,dedicatoria:false,carta:false};
let S;try{S={...PADRAO,...JSON.parse(localStorage.getItem('flordeaxe')||'{}')}}catch{S={...PADRAO}}
const salvar=()=>{try{localStorage.setItem('flordeaxe',JSON.stringify(S))}catch{avisar('Não consegui salvar neste aparelho')}};
const hojeId=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const vozPetala=()=>`<button class="bt voz-petala" data-a="ouvir" data-id="petala-${nDia()%PETALAS.length+1}">${ic('ouvir')}Ouvir a mensagem</button>`;
const nDia=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const DIAS=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
const TIPOS={cha:'Chás',banho:'Banhos',defumacao:'Defumações',escalda:'Escalda-pés'},TIPO1={cha:'Chá',banho:'Banho',defumacao:'Defumação',escalda:'Escalda-pés'};
const CUID=[['gestante','Estou grávida ou posso estar'],['amamentando','Estou amamentando'],['anticoagulante','Tomo anticoagulante'],['pressao_alta','Tenho pressão alta ou tomo remédio para ela'],['pressao_baixa','Tenho pressão baixa'],['sedativo','Tomo calmante ou remédio para dormir'],['pele','Tenho pele sensível ou alergias'],['asma','Tenho asma ou bronquite'],['diabetes','Tenho diabetes'],['epilepsia','Tenho epilepsia'],['tireoide','Tenho hipotireoidismo'],['refluxo','Tenho refluxo ou gastrite'],['figado','Tenho problema no fígado ou na vesícula'],['coracao','Tenho problema no coração'],['crianca','Vou preparar para criança']];
const CURTO={gestante:'gravidez',amamentando:'amamentação',anticoagulante:'uso de anticoagulante',pressao_alta:'pressão alta',pressao_baixa:'pressão baixa',sedativo:'uso de calmante',pele:'pele sensível',asma:'asma',diabetes:'diabetes',epilepsia:'epilepsia',tireoide:'hipotireoidismo',refluxo:'refluxo',figado:'fígado ou vesícula',coracao:'coração',crianca:'crianças'};
const I={
 hoje:'<g class="cheio"><path d="M12 11c-2.8-2-3.4-5.4-1.3-8l1.3 1.2L13.300 3c2.100 2.600 1.500 6-1.300 8Z"/><path d="M12 11c-2.800-2-3.400-5.400-1.300-8l1.300 1.200L13.300 3c2.100 2.600 1.500 6-1.300 8Z" transform="rotate(72 12 12)"/><path d="M12 11c-2.800-2-3.400-5.400-1.300-8l1.300 1.200L13.300 3c2.100 2.600 1.500 6-1.300 8Z" transform="rotate(144 12 12)"/><path d="M12 11c-2.800-2-3.400-5.400-1.300-8l1.300 1.200L13.300 3c2.100 2.600 1.500 6-1.300 8Z" transform="rotate(216 12 12)"/><path d="M12 11c-2.800-2-3.400-5.400-1.300-8l1.300 1.200L13.300 3c2.100 2.600 1.500 6-1.300 8Z" transform="rotate(288 12 12)"/></g>',
 receitas:'<path class="cheio" d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 11h1.500a2.500 2.500 0 0 1 0 5H17M8 7c-1-1.200 1-2.300 0-4M12.500 7c-1-1.200 1-2.300 0-4"/>',
 ervas:'<path class="cheio" d="M5 19C3 10 9 4 20 4c.5 10-5 16.500-15 15Z"/><path d="M4 21c2.500-6 6-9.500 11-12M9.500 13.500V9M12 11.500h4.500"/>',
 axe:'<path class="cheio" d="M8.500 12h7v9h-7Z"/><path d="M12 12v-1.500M12 9.500c-2 0-3-1.500-2.500-3.200C10 4.800 11.500 4.500 12 2.500c.8 2 2.200 2.600 2.500 4 .4 1.700-.6 3-2.500 3ZM8.500 15c1.500 1.200 2.500-.8 4 0"/>',
 jardim:'<path class="cheio" d="M12 3a4.500 4.500 0 0 1 4.400 3.500A4 4 0 0 1 17 14.300H7a4 4 0 0 1 .6-7.800A4.500 4.500 0 0 1 12 3Z"/><path d="M12 21v-9M12 16l3-3M12 14.500 9.500 12M8 21h8"/>',
 volta:'<path d="M15 5l-7 7 7 7"/>',vai:'<path d="M9 5l7 7-7 7"/>',cora:'<path d="M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15.200 12 20 12 20Z"/>',envia:'<path d="M12 15V3M8 7l4-4 4 4M5 12v7a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-7"/>',
 ouvir:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',play:'<path d="M8 5.500v13l10.500-6.500Z" fill="currentColor"/>',pausa:'<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/>',fechar:'<path d="M6 6l12 12M18 6 6 18"/>',
 aviso:'<path d="M12 4 2.800 20h18.400ZM12 10v4.500M12 17.200v.1"/>',ajuste:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',busca:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',som:'<path d="M3 13c2.500 0 2.500-5 5-5s2.500 9 5 9 2.500-6 5-6h3"/>',
 respira:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',lapis:'<path d="M4 20l1-5L16 4l4 4L9 19Z"/>',lista:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.1M4.500 12h.1M4.500 18h.1"/>',baixa:'<path d="M12 4v11M8 11.500l4 4 4-4M5 20h14"/>',livro:'<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500ZM12 6.500v13"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const PT='M50 47C35 37 33 18 44 5l6 7 6-7c11 13 9 32-6 42Z';
const flor=(c='')=>`<svg class="${c}" viewBox="0 0 100 100" aria-hidden="true">${[0,1,2,3,4].map(i=>`<g transform="rotate(${i*72} 50 50)"><path class="pt" style="animation-delay:${i*.13}s" fill="#f4a9bf" stroke="#c9587f" stroke-width=".8" d="${PT}"/></g>`).join('')}<circle cx="50" cy="50" r="5" fill="#a93a61"/>${[0,1,2,3,4].map(i=>`<circle cx="50" cy="37" r="1.700" fill="#f1bd77" transform="rotate(${i*72+36} 50 50)"/>`).join('')}</svg>`;
const img=(p,alt='',lazy=true)=>`<img src="img/p/${p}.webp" alt="${alt}" ${lazy?'loading="lazy"':''} decoding="async" onload="this.classList.add('ok')">`;
function avisar(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(avisar.t);avisar.t=setTimeout(()=>a.classList.remove('on'),2900)}

/* ——— aparência ——— */
function aparencia(){
  const h=new Date().getHours(),t=S.tema==='auto'?(h>=6&&h<18?'dia':'noite'):S.tema,r=document.documentElement;
  r.dataset.tema=t;r.style.setProperty('--esc',S.escala);r.toggleAttribute('data-calmo',S.calmo);
  $('meta[name=theme-color]').content=t==='dia'?'#fcf3f1':'#1a1020';APK?.tema(t==='dia');
  pet.intensidade(S.petalas);pet.ligar(!S.calmo&&S.petalas>0&&!matchMedia('(prefers-reduced-motion:reduce)').matches);
}

/* ——— jardim ——— */
const METAS=[0,1,2,4,6,9,13,18,24,31,40,50];
const estagio=()=>METAS.filter(m=>S.flores>=m).length-1;
function florir(motivo){const a=estagio();S.flores++;const h=hojeId();if(!S.dias.includes(h))S.dias.push(h);salvar();som.sino();pet.chuva();navigator.vibrate?.(30);const b=estagio();avisar(b>a?`Sua cerejeira cresceu: ${PASSOS_JARDIM[b]}`:motivo||'Mais uma flor no seu jardim')}

/* ——— voz ——— */
let gravados=new Set(),A=null;
fetch('audio/lista.json').then(r=>r.ok?r.json():[]).then(l=>{gravados=new Set(l);som.definir(l)}).catch(()=>{});
function melhorVoz(){const v=speechSynthesis.getVoices().filter(x=>/^pt/i.test(x.lang));const n=x=>(/BR/i.test(x.lang)?8:0)+(/natural|neural|enhanced|premium|online/i.test(x.name)?4:0)+(/francisca|luciana|maria|thalita|female|feminin|google/i.test(x.name)?2:0);return v.sort((a,b)=>n(b)-n(a))[0]}
function pararVoz(){if(!A)return;const a=A;A=null;a.el?.pause();clearInterval(a.tm);if('speechSynthesis'in window)speechSynthesis.cancel();$('#tocador').classList.remove('on')}
function pinta(){if(!A)return;$('#tocador .play').innerHTML=ic(A.pausado?'play':'pausa');$('#tocador .play').setAttribute('aria-label',A.pausado?'Continuar':'Pausar')}
function ouvir(id){
  const x=VOZ[id];if(!x)return;if(A?.id===id){alternar();return}
  pararVoz();const T=$('#tocador');$('b',T).textContent=x.titulo;$('.trilha i',T).style.width=0;T.classList.add('on');A={id,pausado:false};const eu=A;
  const fim=()=>{if(A===eu)pararVoz()},barra=p=>$('.trilha i',T).style.width=p*100+'%';
  if(gravados.has(id)){$('span',T).textContent='Narração do app';const el=A.el=new Audio(`audio/${id}.m4a`);el.ontimeupdate=()=>el.duration&&barra(el.currentTime/el.duration);el.onended=fim;el.onerror=()=>{if(A===eu){gravados.delete(id);A=null;ouvir(id)}};el.play().catch(()=>{eu.pausado=true;pinta()});pinta();return}
  if(!('speechSynthesis'in window)){avisar('Este aparelho não tem voz instalada');pararVoz();return}
  $('span',T).textContent='Voz do aparelho';
  const partes=x.t.match(/[^.!?;:]+[.!?;:]*/g).reduce((l,f)=>{if(l.length&&(l.at(-1)+f).length<170)l[l.length-1]+=f;else l.push(f);return l},[]);let i=0;
  const falar=()=>{if(A!==eu)return;if(i>=partes.length)return fim();const u=new SpeechSynthesisUtterance(partes[i]);u.lang='pt-BR';const v=melhorVoz();if(v)u.voice=v;u.rate=.93;u.onend=()=>{if(A!==eu||eu.pausado)return;i++;barra(i/partes.length);falar()};u.onerror=e=>{if(!/cancel|interrupt/.test(e.error)&&A===eu){avisar('Não encontrei uma voz em português neste aparelho');fim()}};eu.u=u;speechSynthesis.speak(u)};
  eu.falar=falar;pinta();speechSynthesis.cancel();setTimeout(falar,60);
}
function alternar(){if(!A)return;A.pausado=!A.pausado;if(A.el)A.pausado?A.el.pause():A.el.play();else if(A.pausado)speechSynthesis.cancel();else A.falar();pinta()}

/* ——— segurança ——— */
function alertas(r){
  const c=new Set(S.cuidados),out=new Set();if(!c.size)return[];
  for(const id of r.ervas||[]){const e=por(ERVAS,id);if(!e)continue;
    if(r.tipo==='cha')e.evitar.forEach(x=>c.has(x)&&out.add(x));else{e.banhoNao?.forEach(x=>c.has(x)&&out.add(x));if(e.pele&&c.has('pele')&&r.tipo!=='defumacao')out.add('pele')}}
  const t=sem(r.cuidado),m=[['gestante',/gravid/],['diabetes',/diabet/],['asma',/asma/],['anticoagulante',/anticoagulante/],['refluxo',/refluxo|azia/],['pressao_alta',/pressao/],['amamentando',/amament/],['epilepsia',/epileps/],['crianca',/crianca/],['pele',/pele|alergia/]];
  m.forEach(([k,x])=>c.has(k)&&x.test(t)&&out.add(k));if(r.tipo==='defumacao')['gestante','asma'].forEach(x=>c.has(x)&&out.add(x));if(r.id==='banho-pipoca')out.delete('pele');
  return[...out];
}
const notaPessoal=l=>l.length?`<div class="nota pe" role="note">${ic('aviso')}<div><b>Atenção, isto é para você</b>Você marcou: ${l.map(x=>CURTO[x]).join(', ')}. Não use sem falar antes com seu médico ou farmacêutico.</div></div>`:'';

/* ——— peças ——— */
const cartao=(r,g='')=>`<a class="foto ${g}" href="#/r/${r.id}">${img('rec-'+r.id)}<span class="sel">${TIPO1[r.tipo]}, ${r.tempo} min</span>${S.favs.includes('r/'+r.id)?`<span class="cora">${ic('cora')}</span>`:''}<span class="leg"><h3>${r.nome}</h3><small>${r.sub}</small></span></a>`;
const cartErva=e=>`<a class="foto" href="#/e/${e.id}">${img('erva-'+e.id)}${e.beber==='nao'?'<span class="sel nao">Não beber</span>':''}<span class="leg"><h3>${e.nome}</h3><small>${{quente:'Erva quente',morna:'Erva morna',fria:'Erva fria'}[e.temp]}</small></span></a>`;
const cartOri=o=>`<a class="foto" href="#/o/${o.id}">${img('ori-'+o.id)}<span class="leg"><h3>${o.nome}</h3><small>${o.dom||o.saud}</small></span></a>`;
const linhaRec=r=>`<a href="#/r/${r.id}"><img class="mini" src="img/p/rec-${r.id}.webp" alt="" loading="lazy"><span class="tx"><b>${r.nome}</b><span>${r.sub}</span></span><span class="fim">${ic('vai')}</span></a>`;
const ficha=(t,on,d,p='')=>`<button class="ficha" aria-pressed="${on}" data-${d}>${p}${t}</button>`;
function proximas(n=3){const h=new Date();h.setHours(0,0,0,0);return DATAS.map(d=>{let q=new Date(h.getFullYear(),d[1]-1,d[0]);if(q<h)q=new Date(h.getFullYear()+1,d[1]-1,d[0]);return{d,q,f:Math.round((q-h)/864e5)}}).sort((a,b)=>a.q-b.q).slice(0,n)}
const linhaData=({d,f})=>`<a href="#/o/${d[4]}"><span class="data">${d[0]}<i>${MES[d[1]-1]}</i></span><span class="tx"><b>${d[2]}</b><span>${d[3]}</span></span><span class="fim">${f===0?'Hoje':f===1?'Amanhã':f<60?`${f} dias`:''}</span></a>`;
const DICA_LUA={Nova:'Tempo de plantar intenções e descansar.',Crescente:'Bom para prosperidade, amor e caminhos.',Cheia:'Potência, gratidão e intuição.',Minguante:'Hora de limpar e encerrar ciclos.'};

/* ——— telas ——— */
const T={};
T.hoje=()=>{
  const d=new Date(),h=d.getHours(),L=lua(d),s=SEMANA[d.getDay()],px=proximas(3);
  let sug=por(RECEITAS,s[3]);if(px[0].d[1]===12&&px[0].d[0]===31&&px[0].f<=2)sug=por(RECEITAS,'banho-anonovo');else if(L.fase==='Cheia'&&(L.e<120||elongacao(new Date(+d+864e5))<120&&L.e<195))sug=por(RECEITAS,'banho-lua');
  const chas=RECEITAS.filter(r=>r.tipo==='cha'&&(h>=17||h<5?r.sente.includes('sono')||r.sente.includes('ansiedade'):h<11?r.sente.includes('foco')||r.sente.includes('cansaco'):r.sente.includes('digestao')||r.sente.includes('amor'))&&!alertas(r).length);
  const cha=chas[nDia()%chas.length]||RECEITAS[2],aberta=S.petala===hojeId(),e=ERVAS[nDia()%ERVAS.length];
  return`<header class="capa"><div class="barra"><span class="marca">${flor()}Flor de Axé</span><button class="bt-ico" data-a="ajustes" aria-label="Ajustes">${ic('ajuste')}</button></div>
  <h1>${h<5?'Boa madrugada':h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'}${S.nome?`, <br>${esc(S.nome)}`:''}</h1><p>${DIAS[d.getDay()]}, dia de ${s[0]}. ${s[1]}.</p></header>
  <div class="corpo cena">
  <button class="ceu" data-a="lua">${luaSvg(L.e)}<span><h3 class="serif">Lua ${L.fase.toLowerCase()}</h3><p>${DICA_LUA[L.fase]} ${L.proxima} em ${L.quando.getDate()} de ${MES[L.quando.getMonth()]}.</p></span></button>
  <section class="sec"><h2>Como você está agora?</h2><p class="apoio">Toque e eu mostro o que pode ajudar.</p><div class="trilho">${[0,1].map(l=>`<div style="display:grid;gap:9px;grid-auto-flow:column;grid-template-rows:auto auto">${l===0?SENTIR.map(x=>`<a class="ficha" href="#/s/${x[0]}">${x[1]}</a>`).join(''):''}</div>`)[0]}</div></section>
  <section class="sec"><h2>O banho de hoje</h2>${cartao(sug,'grande')}</section>
  <section class="sec"><button class="petala-dia" data-a="petala" ${aberta?'data-aberta':''}>${flor('flor')}${aberta?`<span class="msg">${PETALAS[nDia()%PETALAS.length]}</span>`:'<span class="serif" style="font-size:1.35rem">Sua pétala do dia</span><span>Toque na flor para receber a mensagem</span>'}</button>${aberta?vozPetala():''}</section>
  <section class="sec"><h2>Para a xícara</h2>${cartao(cha,'grande')}</section>
  <section class="sec"><h2>Datas que vêm aí</h2><div class="lista">${px.map(linhaData).join('')}</div></section>
  <section class="sec"><h2>Conheça uma erva</h2><div class="lista"><a href="#/e/${e.id}"><img class="mini" src="img/p/erva-${e.id}.webp" alt=""><span class="tx"><b>${e.nome}</b><span>${e.resumo}</span></span><span class="fim">${ic('vai')}</span></a></div></section></div>`};

let fR={tipo:'todos',q:''},fE={temp:'todas',q:''};
T.receitas=()=>`<header class="titulo"><h1>Receitas</h1><p>Chás, banhos, defumações e escalda-pés, passo a passo.</p></header>
  <div class="filtros"><label class="busca">${ic('busca')}<input type="search" placeholder="Busque por nome, erva ou Orixá" value="${esc(fR.q)}" data-busca="r" aria-label="Buscar receitas"></label>
  <div class="trilho">${[['todos','Todas'],...Object.entries(TIPOS),['favs','Favoritas']].map(([k,v])=>ficha(v,fR.tipo===k,`tipo="${k}"`)).join('')}</div></div><div class="corpo"><div class="grade" id="res">${resR()}</div></div>`;
function resR(){const q=sem(fR.q);const l=RECEITAS.filter(r=>(fR.tipo==='todos'||(fR.tipo==='favs'?S.favs.includes('r/'+r.id):r.tipo===fR.tipo))&&(!q||sem([r.nome,r.sub,r.resumo,r.orixa,r.ing.join(' '),...r.ervas.map(x=>por(ERVAS,x).nome)].join(' ')).includes(q)));
  return l.length?l.map(r=>cartao(r)).join(''):`<p class="vazio-msg" style="grid-column:1/-1">${fR.tipo==='favs'&&!q?'Toque no coração de uma receita para guardá-la aqui.':'Nada encontrado. Tente o nome de uma erva, como alecrim.'}</p>`}
T.ervas=()=>`<header class="titulo"><h1>Ervas</h1><p>O selo vermelho marca as que nunca devem ser bebidas.</p></header>
  <div class="filtros"><label class="busca">${ic('busca')}<input type="search" placeholder="Busque uma erva ou Orixá" value="${esc(fE.q)}" data-busca="e" aria-label="Buscar ervas"></label>
  <div class="trilho">${[['todas','Todas',''],['quente','Quentes','#e0584a'],['morna','Mornas','#eba94e'],['fria','Frias','#86b7dd'],['beber','Para chá','#7fae72']].map(([k,v,c])=>ficha(v,fE.temp===k,`temp="${k}"`,c?`<i class="ponto" style="background:${c}"></i>`:'')).join('')}</div></div>
  <div class="corpo"><div class="grade" id="res">${resE()}</div><div class="lista"><a href="#/g/temperaturas"><img class="mini" src="img/p/guia-temperaturas.webp" alt=""><span class="tx"><b>Quente, morna ou fria?</b><span>Entenda a força de cada erva</span></span><span class="fim">${ic('vai')}</span></a></div></div>`;
function resE(){const q=sem(fE.q);const l=ERVAS.filter(e=>(fE.temp==='todas'||(fE.temp==='beber'?e.beber!=='nao':e.temp===fE.temp))&&(!q||sem([e.nome,e.cient,e.resumo,e.orixas.join(' ')].join(' ')).includes(q)));return l.length?l.map(cartErva).join(''):'<p class="vazio-msg" style="grid-column:1/-1">Nenhuma erva com esse nome por aqui.</p>'}
T.axe=()=>`<header class="titulo"><h1>Axé</h1><p>Orixás, orações e saberes da Umbanda. Cada casa tem seu fundamento: siga sempre a sua.</p></header><div class="corpo cena">
  <section class="sec"><h2>Orixás</h2><div class="trilho">${ORIXAS.map(cartOri).join('')}</div></section>
  <section class="sec"><h2>Orações</h2><p class="apoio">Toque para ler ou ouvir.</p><div class="lista">${ORACOES.map(o=>`<button data-a="oracao" data-id="${o.id}"><span class="tx"><b>${o.nome}</b><span>${o.tempo}</span></span><span class="fim">${ic('ouvir')}</span></button>`).join('')}</div></section>
  <section class="sec"><h2>Linhas de trabalho</h2><div class="trilho">${LINHAS.map(cartOri).join('')}</div></section>
  <section class="sec"><h2>Aprenda</h2><div class="lista">${GUIA.map(g=>`<a href="#/g/${g.id}"><img class="mini" src="img/p/guia-${g.id}.webp" alt="" loading="lazy"><span class="tx"><b>${g.nome}</b><span>Leitura de ${g.ler} minutos</span></span><span class="fim">${ic('vai')}</span></a>`).join('')}</div></section>
  <section class="sec"><h2>Cores das velas</h2><div class="lista">${VELAS.map(v=>`<div><i class="cor" style="background:${v[1]}"></i><span class="tx"><b>${v[0]}</b><span>${v[2]}</span></span></div>`).join('')}</div></section>
  <section class="sec"><h2>Cristais</h2><p class="apoio">Uso simbólico, para acompanhar a sua intenção.</p><div class="trilho">${CRISTAIS.map(c=>`<button class="foto" data-a="cristal" data-id="${c[0]}">${img('cris-'+c[0])}<span class="leg"><h3>${c[1]}</h3><small>${c[2]}</small></span></button>`).join('')}</div></section>
  <section class="sec"><h2>Calendário</h2><p class="apoio">As datas podem variar conforme a casa e a região.</p><div class="lista">${proximas(99).map(linhaData).join('')}</div></section></div>`;
T.jardim=()=>{const n=estagio(),p=METAS[n+1],a=METAS[n],pc=p?(S.flores-a)/(p-a)*100:100;
  return`<header class="jardim"><div><h1>${PASSOS_JARDIM[n]}</h1><p>${S.flores?`${S.flores} ${S.flores===1?'momento':'momentos'} de cuidado em ${S.dias.length} ${S.dias.length===1?'dia':'dias'}.`:'Cada chá, banho ou respiro que você concluir faz esta cerejeira crescer.'}</p></div><div class="arv"><img src="img/arvore/${n}.webp" alt="Sua cerejeira: ${PASSOS_JARDIM[n]}"></div></header>
  <div class="corpo cena"><div><div class="regua"><i style="width:${pc}%"></i></div><p style="color:var(--suave);text-align:center">${p?`Faltam ${p-S.flores} para: ${PASSOS_JARDIM[n+1]}`:'Sua cerejeira está plena. Continue cuidando de você.'}</p></div>
  <div class="atalhos"><button data-a="respirar">${ic('respira')}<span>Respirar<span>2 minutos com a flor</span></span></button><button data-a="ambiente">${ic('som')}<span>Sons da natureza<span>${som.atual()?'Tocando agora':'Chuva, riacho, mata'}</span></span></button>
  <button data-a="lista">${ic('lista')}<span>Lista de compras<span>${S.lista.length?`${S.lista.length} ${S.lista.length===1?'item':'itens'}`:'Vazia'}</span></span></button><button data-a="favoritos">${ic('cora')}<span>Favoritos<span>${S.favs.length||'Nenhum'} ${S.favs.length===1?'guardado':S.favs.length?'guardados':'ainda'}</span></span></button></div>
  <section class="sec"><h2>Meu diário</h2><p class="apoio">Só você vê. Fica guardado neste aparelho.</p><div class="diario"><button class="bt p cheio" data-a="escrever">${ic('lapis')}Escrever</button>${S.diario.slice().reverse().map(x=>`<article><time>${new Date(x.d).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})}${x.h?`, ${x.h.toLowerCase()}`:''}</time><button class="x" data-a="apagar" data-id="${x.d}" aria-label="Apagar anotação">${ic('fechar')}</button>${x.r?`<b style="display:block">${esc(x.r)}</b>`:''}${x.t?`<p>${esc(x.t)}</p>`:''}</article>`).join('')||'<p class="vazio-msg">Como você se sentiu depois do último banho? Comece por aí.</p>'}</div></section></div>`};

const barra=(k,nome)=>`<div class="barra"><button class="bt-ico" data-a="voltar" aria-label="Voltar">${ic('volta')}</button><span class="vazio"></span>${navigator.share?`<button class="bt-ico" data-a="enviar" data-id="${k}" aria-label="Compartilhar">${ic('envia')}</button>`:''}<button class="bt-ico" data-a="fav" data-id="${k}" aria-pressed="${S.favs.includes(k)}" aria-label="Guardar ${nome} nos favoritos">${ic('cora')}</button></div>`;
const hero=p=>`<div class="hero"><img src="img/g/${p}.webp" alt=""></div>`;
const prece=(id,t,txt,c)=>`<section class="prece" ${c?`style="--c:${c}"`:''}><h2>${t}</h2><blockquote>${txt}</blockquote><button class="bt" data-a="ouvir" data-id="${id}">${ic('ouvir')}Ouvir</button></section>`;
T.r=id=>{const r=por(RECEITAS,id);if(!r)return T.hoje();const al=alertas(r);
  const f=r.tipo==='cha'?[['Infusão',r.tempo+' minutos'],['Rende',r.rende],['Melhor momento',r.momento]]:r.tipo==='escalda'?[['Duração',r.tempo+' minutos'],['Onde',r.onde],['Melhor momento',r.momento]]:[['Preparo',r.metodo],['Tempo',r.tempo+' minutos'],['Dia',r.dia],['Lua',r.lua],['Vela',r.vela],['Vibração',r.orixa],...(r.onde?[['Como usar',r.onde]]:[])];
  return`<article class="det">${hero('rec-'+id)}${barra('r/'+id,r.nome)}<header class="cab"><h1>${r.nome}</h1><p class="sub">${r.sub}</p><p class="res">${r.resumo}</p><div class="acoes"><button class="bt p" data-a="guiar" data-id="${id}">${ic('play')}Fazer agora</button><button class="bt" data-a="ouvir" data-id="rec-${id}">${ic('ouvir')}Ouvir</button></div></header>
  <div class="corpo">${notaPessoal(al)}<dl class="fatos">${f.map(x=>`<div><dt>${x[0]}</dt><dd style="margin:0"><b>${x[1]}</b></dd></div>`).join('')}</dl>
  <section class="sec"><h2>Você vai precisar</h2><div class="ings">${r.ing.map((x,i)=>`<label><input type="checkbox"><span>${x}</span></label>`).join('')}</div><button class="bt cheio" style="margin-top:12px" data-a="comprar" data-id="${id}">${ic('lista')}Pôr na lista de compras</button></section>
  <section class="sec"><h2>Como fazer</h2><ol class="passos">${r.passos.map((p,i)=>`<li><span class="n">${i+1}</span><span>${p[0]}${p[1]?`<em>${p[1]} ${p[1]>1?'minutos':'minuto'}</em>`:''}</span></li>`).join('')}</ol></section>
  ${prece('int-'+id,r.prece?'Prece':'Intenção',r.prece||r.intencao)}
  <div class="nota">${ic('aviso')}<div><b>Cuidados</b>${r.cuidado}</div></div>
  ${r.ervas.length?`<section class="sec"><h2>Ervas desta receita</h2><div class="trilho">${r.ervas.map(x=>cartErva(por(ERVAS,x))).join('')}</div></section>`:''}</div></article>`};
T.e=id=>{const e=por(ERVAS,id);if(!e)return T.ervas();const c=S.cuidados.filter(x=>e.evitar.includes(x)||e.banhoNao?.includes(x)||x==='pele'&&e.pele),us=RECEITAS.filter(r=>r.ervas.includes(id));
  return`<article class="det">${hero('erva-'+id)}${barra('e/'+id,e.nome)}<header class="cab"><h1>${e.nome}</h1><p class="sub">${e.cient}</p><p class="res">${e.resumo}</p><div class="acoes" style="grid-template-columns:1fr"><button class="bt p" data-a="ouvir" data-id="erva-${id}">${ic('ouvir')}Ouvir sobre esta erva</button></div></header><div class="corpo">
  ${e.beber==='nao'?`<div class="nota pe">${ic('aviso')}<div><b>Não beba esta erva</b>${id==='comigo'?'Use apenas como planta de proteção no vaso.':'Ela é só para uso externo e espiritual.'}</div></div>`:''}${notaPessoal(c)}
  <dl class="fatos"><div><dt>Força</dt><dd style="margin:0"><b>${{quente:'Quente, limpa',morna:'Morna, equilibra',fria:'Fria, acalma'}[e.temp]}</b></dd></div><div><dt>Como bebida</dt><dd style="margin:0"><b>${{sim:'Sim, com moderação',cuidado:'Com cuidado',nao:'Nunca'}[e.beber]}</b></dd></div><div><dt>Vibração</dt><dd style="margin:0"><b>${e.orixas.join(', ')}</b></dd></div></dl>
  <section class="par"><div><h3>No espírito</h3><p>${e.espirito}</p></div><div><h3>Na saúde</h3><p>${e.saude}</p></div><div><h3>Como usar</h3><p>${e.uso}</p></div></section>
  <div class="nota">${ic('aviso')}<div><b>Cuidados</b>${e.cuidado}${e.evitar.length&&e.beber!=='nao'?` <br>Evite beber em caso de: ${e.evitar.map(x=>CURTO[x]).join(', ')}.`:''}</div></div>
  ${us.length?`<section class="sec"><h2>Receitas com ${e.nome.toLowerCase()}</h2><div class="lista">${us.map(linhaRec).join('')}</div></section>`:''}</div></article>`};
T.o=id=>{const o=por(ORIXAS,id)||por(LINHAS,id);if(!o)return T.axe();const ori=!!o.dom,re=RECEITAS.filter(r=>r.orixa&&sem(r.orixa).includes(sem(o.nome.split(' e ')[0])));
  return`<article class="det">${hero('ori-'+id)}${barra('o/'+id,o.nome)}<header class="cab"><h1>${o.nome}</h1><p class="sub">${o.saud}</p><p class="res">${o.texto}</p><div class="acoes" style="grid-template-columns:1fr"><button class="bt p" data-a="ouvir" data-id="ori-${id}">${ic('ouvir')}Ouvir</button></div></header><div class="corpo">
  ${ori?`<dl class="fatos">${[['Força',o.dom],['Dia',o.dia],['Data',o.data],['Elemento',o.elemento],['Cores',o.cores],['Sincretismo',o.sinc]].map(x=>`<div><dt>${x[0]}</dt><dd style="margin:0"><b>${x[1]}</b></dd></div>`).join('')}</dl>`:`<dl class="fatos"><div><dt>Data</dt><dd style="margin:0"><b>${o.data}</b></dd></div></dl>`}
  ${prece('prece-'+id,'Prece',o.prece,o.cor)}
  ${ori?`<section class="par"><div><h3>Quando chamar</h3><p>${o.chamar}</p></div><div><h3>Um gesto de carinho</h3><p>${o.oferta}</p></div></section><section class="sec"><h2>Suas ervas</h2><div class="trilho">${o.ervas.map(x=>cartErva(por(ERVAS,x))).join('')}</div></section>`:''}
  ${re.length?`<section class="sec"><h2>Banhos e rituais</h2><div class="lista">${re.map(linhaRec).join('')}</div></section>`:''}</div></article>`};
T.g=id=>{const g=por(GUIA,id);if(!g)return T.axe();return`<article class="det">${hero('guia-'+id)}${barra('g/'+id,g.nome)}<header class="cab"><h1>${g.nome}</h1><p class="sub">Leitura de ${g.ler} minutos</p><div class="acoes" style="grid-template-columns:1fr"><button class="bt p" data-a="ouvir" data-id="guia-${id}">${ic('ouvir')}Ouvir</button></div></header><div class="corpo"><div class="par">${g.blocos.map(b=>`<div>${b[0]?`<h3>${b[0]}</h3>`:''}<p ${b[0]?'':'style="font-size:1.12rem"'}>${b[1]}</p></div>`).join('')}</div></div></article>`};
T.s=id=>{const s=SENTIR.find(x=>x[0]===id);if(!s)return T.hoje();const l=RECEITAS.filter(r=>r.sente.includes(id)).sort((a,b)=>alertas(a).length-alertas(b).length);
  return`<header class="titulo" style="padding-top:calc(var(--topo) + 76px)"><button class="bt-ico" data-a="voltar" aria-label="Voltar" style="position:absolute;top:calc(var(--topo) + 14px);left:16px">${ic('volta')}</button><h1>${s[1]}</h1><p>${s[2]}. Escolha o que couber no seu momento.</p></header><div class="corpo">${['tristeza','ansiedade','saudade'].includes(id)?`<div class="nota">${ic('cora')}<div><b>Você não precisa passar por isso sozinha</b>Se estiver pesado demais, o CVV atende de graça, 24 horas: <a href="tel:188" style="text-decoration:underline;font-weight:800">ligue 188</a>.</div></div>`:''}<div class="grade">${l.map(r=>cartao(r)).join('')}</div></div>`};

/* ——— folha inferior ——— */
const D=$('#folha');
function folha(h){D.innerHTML=`<button class="bt-ico fechar" data-a="fechar" aria-label="Fechar">${ic('fechar')}</button><div class="dentro">${h}</div>`;if(!D.open)D.showModal();D.scrollTop=0}
D.addEventListener('click',e=>{if(e.target===D)D.close()});
const marcaCuid=()=>`<div class="marcas">${CUID.map(c=>`<label><span>${c[1]}</span><input type="checkbox" data-cuid="${c[0]}" ${S.cuidados.includes(c[0])?'checked':''}></label>`).join('')}</div>`;
let instalar=null;const iOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,instalado=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalar=e});
const comoInstalar=()=>iOS?'No iPhone, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.':'No Chrome, toque nos três pontinhos e depois em Instalar app ou Adicionar à tela inicial.';
const AC={
 voltar(){hist>0?history.back():location.hash='#/hoje'},fechar(){D.close()},ouvir(b){ouvir(b.dataset.id)},
 fav(b){const k=b.dataset.id,t=S.favs.includes(k);S.favs=t?S.favs.filter(x=>x!==k):[...S.favs,k];salvar();b.setAttribute('aria-pressed',!t);if(!t){som.toque();navigator.vibrate?.(15)}avisar(t?'Tirei dos favoritos':'Guardado nos favoritos')},
 enviar(b){const[k,id]=b.dataset.id.split('/');const x={r:RECEITAS,e:ERVAS,g:GUIA,o:[...ORIXAS,...LINHAS]}[k].find(y=>y.id===id);let t=x.nome;
  if(k==='r')t=`${x.nome}\n${x.resumo}\n\nIngredientes:\n${x.ing.map(i=>'• '+i).join('\n')}\n\nComo fazer:\n${x.passos.map((p,i)=>`${i+1}. ${p[0]}${p[1]?` (${p[1]} min)`:''}`).join('\n')}\n\nCuidados: ${x.cuidado}`;else if(k==='e')t=`${x.nome}\n${x.resumo}\n\n${x.espirito}\n\nCuidados: ${x.cuidado}`;else if(k==='o')t=`${x.nome}\n${x.saud}\n\n${x.prece}`;
  navigator.share({title:x.nome,text:t+'\n\nFlor de Axé'}).catch(()=>{})},
 comprar(b){const r=por(RECEITAS,b.dataset.id);const n=r.ing.filter(x=>!/\bágua\b/.test(x)||/quente$/.test(x)===false&&!/água/.test(x)).filter(x=>!S.lista.some(y=>y.t===x));n.forEach(t=>S.lista.push({t,r:r.nome,ok:false}));salvar();avisar(n.length?'Coloquei na sua lista':'Já estava na sua lista')},
 lista(){folha(`<h2>Lista de compras</h2>${S.lista.length?`<div class="ings">${S.lista.map((x,i)=>`<label><input type="checkbox" data-item="${i}" ${x.ok?'checked':''}><span>${esc(x.t)}<br><small style="color:var(--suave)">${esc(x.r)}</small></span></label>`).join('')}</div><button class="bt cheio" data-a="limpaLista">Tirar os marcados</button>`:'<p class="vazio-msg">Abra uma receita e toque em Pôr na lista de compras.</p>'}`)},
 limpaLista(){S.lista=S.lista.filter(x=>!x.ok);salvar();AC.lista();if(rota()[0]==='jardim')desenhar(false)},
 favoritos(){const l=S.favs.map(k=>{const[a,id]=k.split('/');const x={r:RECEITAS,e:ERVAS,g:GUIA,o:[...ORIXAS,...LINHAS]}[a]?.find(y=>y.id===id);return x&&`<a href="#/${k}" data-a="fechar"><img class="mini" src="img/p/${{r:'rec-',e:'erva-',g:'guia-',o:'ori-'}[a]}${id}.webp" alt=""><span class="tx"><b>${x.nome}</b><span>${x.sub||x.cient||x.saud||'Leitura'}</span></span><span class="fim">${ic('vai')}</span></a>`}).filter(Boolean);folha(`<h2>Favoritos</h2>${l.length?`<div class="lista" style="background:var(--sup2)">${l.join('')}</div>`:'<p class="vazio-msg">Toque no coração de uma receita, erva ou Orixá para guardar aqui.</p>'}`)},
 oracao(b){const o=por(ORACOES,b.dataset.id);folha(`<h2 style="padding-right:50px">${o.nome}</h2><p class="serif" style="font-size:1.28rem;line-height:1.62;font-weight:400;letter-spacing:0">${o.texto}</p><button class="bt p cheio" data-a="ouvirF" data-id="ora-${o.id}">${ic('ouvir')}Ouvir oração</button>`)},
 ouvirF(b){D.close();ouvir(b.dataset.id)},
 cristal(b){const c=CRISTAIS.find(x=>x[0]===b.dataset.id);folha(`<h2>${c[1]}</h2><img src="img/g/cris-${c[0]}.webp" alt="" style="width:100%;border-radius:var(--r);aspect-ratio:1.3;object-fit:cover"><p style="font-size:1.1rem"><b>${c[2]}.</b> ${c[3]}</p><button class="bt p cheio" data-a="ouvirF" data-id="cris-${c[0]}">${ic('ouvir')}Ouvir</button><p style="color:var(--suave)">Limpe com um pano úmido e deixe perto da janela sob a lua cheia. Não coloque cristais dentro da água que vai beber.</p>`)},
 lua(){const L=lua();let t=new Date(),p=[];for(let i=0;i<4;i++){const x=lua(t);p.push([x.proxima,x.quando]);t=new Date(+x.quando+36e5)}folha(`<div style="display:flex;gap:18px;align-items:center">${luaSvg(L.e).replace('class="lua"','class="lua" style="width:96px;flex:none"')}<div><h2>Lua ${L.fase.toLowerCase()}</h2><p style="color:var(--suave)">${L.luz}% iluminada</p></div></div><p style="font-size:1.08rem">${DICA_LUA[L.fase]} ${por(GUIA,'lua').blocos.find(b=>b[0]===L.fase)?.[1]||''}</p><div class="lista" style="background:var(--sup2)">${p.map(x=>`<div><span class="data">${x[1].getDate()}<i>${MES[x[1].getMonth()]}</i></span><span class="tx"><b>Lua ${x[0].toLowerCase()}</b><span>${DIAS[x[1].getDay()]}</span></span></div>`).join('')}</div><a class="bt cheio" href="#/g/lua" data-a="fechar">${ic('livro')}A lua e as ervas</a>`)},
 petala(b){if('aberta'in b.dataset)return;S.petala=hojeId();salvar();som.sino();pet.chuva(45);b.dataset.aberta='';b.innerHTML=`${flor('flor')}<span class="msg">${PETALAS[nDia()%PETALAS.length]}</span>`;b.insertAdjacentHTML('afterend',vozPetala())},
 ambiente(){folha(`<h2>Sons da natureza</h2><p style="color:var(--suave)">Continuam tocando enquanto você lê, reza ou toma seu banho.</p><div class="lista" style="background:var(--sup2)">${som.AMBIENTES.map(a=>`<button data-a="tocaAmb" data-id="${a[0]}"><span class="tx"><b>${a[1]}</b></span><span class="fim">${ic(som.atual()===a[0]?'pausa':'play')}</span></button>`).join('')}</div>`)},
 tocaAmb(b){som.atual()===b.dataset.id?som.parar():som.ambiente(b.dataset.id);if(b.closest('dialog'))AC.ambiente();if(rota()[0]==='jardim')desenhar(false)},
 escrever(_,r=''){folha(`<h2>Meu diário</h2>${r?`<p style="color:var(--suave)">${esc(r)}</p>`:''}<div><p style="margin-bottom:10px;font-weight:700">Como você está?</p><div class="fichas">${['Leve','Em paz','Grata','Feliz','Cansada','Sensível','Confusa','Triste'].map(h=>ficha(h,false,`humor="${h}"`)).join('')}</div></div><textarea id="dt" aria-label="Sua anotação" placeholder="Escreva o que quiser guardar deste dia"></textarea><button class="bt p cheio" data-a="guardar" data-r="${esc(r)}">Guardar</button>`)},
 guardar(b){const t=$('#dt').value.trim(),h=$('[data-humor][aria-pressed=true]',D)?.dataset.humor||'';if(!t&&!h)return avisar('Escolha um sentimento ou escreva algo');S.diario.push({d:Date.now(),t,h,r:b.dataset.r});salvar();D.close();avisar('Guardado no seu diário');if(rota()[0]==='jardim')desenhar(false)},
 apagar(b){folha(`<h2 style="padding-right:50px">Apagar esta anotação?</h2><p>Não dá para recuperar depois.</p><div class="acoes"><button class="bt" data-a="fechar">Manter</button><button class="bt p" data-a="apagaSim" data-id="${b.dataset.id}">Apagar</button></div>`)},
 apagaSim(b){S.diario=S.diario.filter(x=>x.d!=b.dataset.id);salvar();D.close();desenhar(false)},
 ajustes(){folha(`<h2>Ajustes</h2><label><b>Como quer ser chamada</b><input class="campo" style="margin-top:8px" data-nome value="${esc(S.nome)}" maxlength="24" autocomplete="given-name"></label>
  <div><b>Aparência</b><div class="fichas" style="margin-top:8px">${[['auto','Seguir o dia'],['dia','Manhã'],['noite','Noite']].map(x=>ficha(x[1],S.tema===x[0],`tema="${x[0]}"`)).join('')}</div></div>
  <div><b>Tamanho da letra</b><div class="fichas" style="margin-top:8px">${[[1,'Normal'],[1.12,'Grande'],[1.25,'Maior']].map(x=>ficha(x[1],S.escala===x[0],`escala="${x[0]}"`)).join('')}</div></div>
  <div><b>Pétalas caindo</b><div class="fichas" style="margin-top:8px">${[[0,'Nenhuma'],[.5,'Poucas'],[1,'Normal'],[1.8,'Muitas']].map(x=>ficha(x[1],S.petalas===x[0],`qtd="${x[0]}"`)).join('')}</div></div>
  <div class="marcas"><label><span>Menos movimento na tela</span><input type="checkbox" data-calmo-op ${S.calmo?'checked':''}></label></div>
  <button class="bt cheio" data-a="dedicatoria">${ic('cora')}Dedicatória</button>
  <button class="bt cheio" data-a="cuidados">${ic('aviso')}Meus cuidados de saúde</button>
  ${APK?'':`<button class="bt cheio" data-a="baixarTudo">${ic('baixa')}Guardar tudo para usar sem internet</button>`}
  ${APK||instalado()?'':`<button class="bt cheio" data-a="instalar">${ic('baixa')}Instalar na tela inicial</button>`}
  <button class="bt cheio" data-a="copia">${ic('envia')}Salvar cópia do meu diário</button>
  <p style="color:var(--suave);font-size:.92rem">O Flor de Axé é gratuito, sem anúncios e sem cadastro. Seu nome, diário e cuidados ficam só neste aparelho. O conteúdo une tradição popular e informação de segurança, e não substitui orientação médica nem a do seu terreiro. As imagens foram criadas com inteligência artificial e podem não mostrar cada planta com exatidão: não as use para identificar ervas. A voz também é gerada por computador.</p>`)},
 cuidados(){folha(`<h2>Meus cuidados</h2><p style="color:var(--suave)">Marque o que vale para você. Eu aviso nas receitas que pedem atenção.</p>${marcaCuid()}<button class="bt p cheio" data-a="fechar">Pronto</button>`)},
 async instalar(){if(instalar){D.close();instalar.prompt();await instalar.userChoice;instalar=null}else folha(`<h2>Instalar na tela inicial</h2><p style="font-size:1.1rem">${comoInstalar()}</p>`)},
 async baixarTudo(b){if(!('caches'in window))return avisar('Disponível depois de instalar o app');b.disabled=true;const l=[...RECEITAS.map(x=>'rec-'+x.id),...ERVAS.map(x=>'erva-'+x.id),...[...ORIXAS,...LINHAS].map(x=>'ori-'+x.id),...GUIA.map(x=>'guia-'+x.id),...CRISTAIS.map(x=>'cris-'+x[0])].flatMap(x=>[`img/p/${x}.webp`,`img/g/${x}.webp`]).concat(METAS.map((_,i)=>`img/arvore/${i}.webp`),['img/ded-capa.webp','img/ded-abre.mp4','img/ded-laco.mp4'],[...gravados].map(x=>`audio/${x}.m4a`));
  const c=await caches.open('flor-midia');let n=0,falha=0;const fila=[...l];await Promise.all(Array(5).fill().map(async()=>{while(fila.length){const u=fila.pop();try{if(!await c.match(u)){const r=await fetch(u);if(r.status===200)await c.put(u,r);else falha++}}catch{falha++}b.textContent=`Guardando ${Math.round(++n/l.length*100)}%`}}));b.disabled=false;b.textContent=falha?`Faltaram ${falha} arquivos. Tentar de novo`:'Tudo guardado neste aparelho'},
 dedicatoria(){D.close();dedicatoria()},
 copia(){const t=S.diario.map(x=>`${new Date(x.d).toLocaleString('pt-BR')}${x.h?` · ${x.h}`:''}\n${x.r?x.r+'\n':''}${x.t}`).join('\n\n');if(!t)return avisar('Seu diário ainda está vazio');if(APK)return APK.guardar(`meu-diario-${hojeId()}.txt`,t);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download=`meu-diario-${hojeId()}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)},
 guiar(b){guiado(por(RECEITAS,b.dataset.id))},respirar(){respiro()}
};

/* ——— modo guiado ——— */
let trava=null;async function acordada(v){try{if(v)trava=await navigator.wakeLock?.request('screen');else{await trava?.release();trava=null}}catch{}}
function telaCheia(cls=''){const e=document.createElement('div');e.className='cheia '+cls;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');document.body.append(e);document.body.style.overflow='hidden';$('main').inert=true;$('nav.abas').inert=true;acordada(true);history.pushState({cheia:1},'');return e}
let fecharCheia=null;
function encerrar(e){e.remove();document.body.style.overflow='';$('main').inert=false;$('nav.abas').inert=false;acordada(false);fecharCheia=null}
function sair(){history.back()}
function guiado(r){
  pararVoz();const e=telaCheia();let i=-1,tm,rest=0,fimEm=0,andando=false;
  const parar=()=>clearInterval(tm);fecharCheia=()=>{parar();pararVoz();encerrar(e);desenhar(false)};
  const fmt=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
  const PTS='M50 45C37 36 35 21 44 9l6 6 6-6c9 12 7 27-6 36Z';
  function mostra(){
    parar();andando=false;const n=r.passos.length,p=r.passos[i],ini=i<0,fim=i>=n;
    e.innerHTML=`<img class="bgi" src="img/g/rec-${r.id}.webp" alt=""><div class="topo"><div class="prog" aria-hidden="true">${r.passos.map((_,k)=>`<i class="${k<=i?'f':''}"></i>`).join('')}</div><button class="bt-ico" data-g="amb" aria-label="Ligar ou desligar som da natureza" aria-pressed="${!!som.atual()}">${ic('som')}</button><button class="bt-ico" data-g="sair" aria-label="Sair">${ic('fechar')}</button></div>
    <div class="meio" aria-live="polite">${ini?`<p style="color:var(--suave)">${r.nome}</p><p class="txt">Respire fundo três vezes. Este momento é seu.</p>${alertas(r).length?notaPessoal(alertas(r)):''}<p style="color:var(--suave)">Separe: ${r.ing.map(x=>x.toLowerCase()).join(', ')}.</p>`:fim?`<p style="color:var(--suave)">${r.prece?'Prece':'Intenção'}</p><p class="txt" style="font-size:1.32rem;font-weight:400">${r.prece||r.intencao}</p><button class="bt" data-g="prece">${ic('ouvir')}Ouvir</button>`:`${p[1]?`<div class="flor-timer"><svg viewBox="0 0 100 100" aria-hidden="true">${[...Array(10)].map((_,k)=>`<path class="pt" transform="rotate(${k*36} 50 50) scale(${k%2?.96:1})" d="${PTS}"/>`).join('')}</svg><b>${fmt(p[1]*60)}</b></div>`:''}<p class="txt">${p[0]}</p>${p[1]?`<button class="bt" data-g="tempo">${ic('play')}Iniciar ${p[1]} ${p[1]>1?'minutos':'minuto'}</button>`:''}`}</div>
    <div class="pe"><button class="bt" data-g="menos" ${ini?'disabled':''} aria-label="Passo anterior">${ic('volta')}</button><button class="bt p" data-g="${fim?'concluir':'mais'}">${ini?'Começar':fim?'Concluir':'Próximo'}</button></div>`;
    rest=p?.[1]?p[1]*60:0;
  }
  function bate(){const s=Math.max(0,Math.ceil((fimEm-Date.now())/1000));rest=s;const b=$('.flor-timer b',e);if(!b)return parar();b.textContent=fmt(s);const tot=r.passos[i][1]*60,k=Math.round((1-s/tot)*10);$$('.pt',e).forEach((x,q)=>x.classList.toggle('f',q<k));if(s<=0){parar();andando=false;som.sino();navigator.vibrate?.([200,120,200]);$('[data-g=tempo]',e).innerHTML='Tempo completo';$('[data-g=tempo]',e).disabled=true}}
  e.onclick=ev=>{const b=ev.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
    if(g==='sair')sair();if(g==='mais'){i++;som.toque();mostra()}if(g==='menos'){i--;mostra()}
    if(g==='amb'){som.atual()?som.parar():som.ambiente(r.tipo==='banho'?'riacho':'mata');b.setAttribute('aria-pressed',!!som.atual())}
    if(g==='prece')ouvir('int-'+r.id);
    if(g==='tempo'){som.toque();if(andando){parar();andando=false;b.innerHTML=ic('play')+'Continuar'}else{andando=true;fimEm=Date.now()+rest*1000;tm=setInterval(bate,250);b.innerHTML=ic('pausa')+'Pausar'}}
    if(g==='concluir'){sair();setTimeout(()=>{florir();setTimeout(()=>AC.escrever(null,r.nome),1900)},120)}};
  mostra();
}
function respiro(){
  pararVoz();const e=telaCheia();let vivo=true,tm;fecharCheia=()=>{vivo=false;clearTimeout(tm);encerrar(e);if(rota()[0]==='jardim')desenhar(false)};
  e.innerHTML=`<img class="bgi" src="img/fundo-noite.webp" alt=""><div class="topo"><span></span><button class="bt-ico" data-g="sair" aria-label="Sair">${ic('fechar')}</button></div><div class="meio">${flor('respiro')}<p class="txt" aria-live="polite">Acomode-se. Solte os ombros.</p></div><p style="text-align:center;color:var(--suave)">Se sentir tontura, volte a respirar normalmente.</p>`;
  $('.respiro .pt',e)&&$$('.respiro .pt',e).forEach(p=>p.style.animation='none');
  const f=$('.respiro',e),t=$('.txt',e);let n=0;e.onclick=x=>x.target.closest('[data-g]')&&sair();
  const c=()=>{if(!vivo)return;if(n++>=9){sair();S.respiros++;setTimeout(()=>florir('Que essa calma fique com você'),150);return}
    f.style.setProperty('--t','4s');f.classList.add('in');t.textContent='Inspire';som.nota(392,0,.05);
    tm=setTimeout(()=>{if(!vivo)return;t.textContent='Segure';tm=setTimeout(()=>{if(!vivo)return;f.style.setProperty('--t','6s');f.classList.remove('in');t.textContent='Solte devagar';som.nota(294,0,.05);tm=setTimeout(c,6000)},2500)},4000)};
  tm=setTimeout(c,2600);
}

/* ——— rotas ——— */
const ABAS=['hoje','receitas','ervas','axe','jardim'],pos={};let atual='',hist=0;
const rota=()=>{const[,a='hoje',b]=location.hash.split('/');return[T[a]?a:'hoje',b]};
function desenhar(anima=true){
  const[a,b]=rota(),k=a+'/'+(b||''),M=$('main'),nova=k!==atual;
  const f=()=>{M.innerHTML=T[a](b);M.dataset.tela=a;const aba={r:'receitas',s:'hoje',e:'ervas',o:'axe',g:'axe'}[a]||a;$$('nav.abas a').forEach(x=>x.hash==='#/'+aba?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
    $('#fundo').style.setProperty('--v',a==='hoje'?0:a==='jardim'?.74:.9);if(nova)scrollTo(0,pos[k]||0);rolar();document.title=(M.querySelector('h1')?.textContent||'')+' · Flor de Axé'};
  if(nova&&atual)pos[atual]=desenhar.y||0;
  if(anima&&nova&&atual&&document.startViewTransition&&!S.calmo&&!document.hidden){const v=document.startViewTransition(f);v.ready.catch(()=>{});v.finished.catch(()=>{})}else f();
  atual=k;
}
function rolar(){const y=scrollY,h=rota()[0];if(h==='hoje'){$('#fundo').style.setProperty('--v',Math.min(.9,y/520));$$('#fundo img').forEach(i=>i.style.transform=`translateY(${-Math.min(y,700)*.12}px)`)}const g=$('.det .hero img');if(g)g.style.transform=`translateY(${Math.min(y,480)*.28-24}px)`;desenhar.y=y}
addEventListener('scroll',()=>{if(!rolar.f){rolar.f=1;requestAnimationFrame(()=>{rolar.f=0;rolar()})}},{passive:true});
addEventListener('popstate',()=>{if(fecharCheia)fecharCheia()});
addEventListener('hashchange',()=>{hist++;if(fecharCheia)fecharCheia();if(D.open)D.close();desenhar()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&AC[b.dataset.a]){AC[b.dataset.a](b);return}
  const p=e.target.closest('.ficha[data-tipo],.ficha[data-temp],.ficha[data-humor],.ficha[data-tema],.ficha[data-escala],.ficha[data-qtd]');if(!p)return;
  $$('.ficha',p.parentElement).forEach(x=>x.setAttribute('aria-pressed',x===p));const d=p.dataset;
  if(d.tipo){fR.tipo=d.tipo;$('#res').innerHTML=resR()}if(d.temp){fE.temp=d.temp;$('#res').innerHTML=resE()}
  if(d.tema)S.tema=d.tema;if(d.escala)S.escala=+d.escala;if(d.qtd)S.petalas=+d.qtd;if(d.tema||d.escala||d.qtd){salvar();aparencia()}});
document.addEventListener('input',e=>{const d=e.target.dataset;if(d.busca==='r'){fR.q=e.target.value;$('#res').innerHTML=resR()}if(d.busca==='e'){fE.q=e.target.value;$('#res').innerHTML=resE()}if('nome'in d){S.nome=e.target.value.trim();salvar()}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.cuid){S.cuidados=e.target.checked?[...new Set([...S.cuidados,d.cuid])]:S.cuidados.filter(x=>x!==d.cuid);salvar()}if(d.item){S.lista[d.item].ok=e.target.checked;salvar()}if('calmoOp'in d){S.calmo=e.target.checked;salvar();aparencia()}});
D.addEventListener('close',()=>{if(!fecharCheia)desenhar(false)});
$('#tocador .play').onclick=alternar;$('#tocador .x').onclick=pararVoz;$('#tocador .x').innerHTML=ic('fechar');
document.addEventListener('visibilitychange',()=>{if(!document.hidden){aparencia();if(fecharCheia)acordada(true)}});

/* ——— dedicatória: carta em filme, com voz e música. Aparece na primeira abertura e fica guardada em Ajustes ——— */
const CARTA=[
 'A cerejeira passa o ano inteiro se preparando para florescer. Acho que a minha vida também estava assim, até você chegar.',
 'Obrigado por fazer parte da minha vida. Obrigado pelo seu carinho, pela sua força e pela sua fé.',
 'E obrigado por todos os dias em que o seu sorriso foi a melhor parte do meu.',
 'Eu queria te dar um lugar só seu. Então plantei este jardim, com as ervas, os chás, os Orixás e as cerejeiras que você tanto ama.',
 'Cada flor daqui é um jeito de dizer que eu te amo. E eu te amo demais.',
 'Que os Orixás guardem os seus passos e iluminem os seus caminhos.',
 'E que, em todas as primaveras que ainda vierem, eu esteja ao seu lado, de mãos dadas, olhando as flores com você.'];
// Segundo em que cada parte começa a ser falada: nome, os 7 trechos e a assinatura.
const TEMPOS=[4.9,10.8,22.2,32.0,39.8,51.8,60.0,66.8,77.0],FIM_CARTA=84.0;
function dedicatoria(depois){
  const e=telaCheia('dedic');e.setAttribute('aria-label','Carta para Michelly');
  const calma=S.calmo||matchMedia('(prefers-reduced-motion: reduce)').matches;
  e.innerHTML=`<div class="cena"><img src="img/ded-capa.webp" alt="">${calma?'':'<video class="v1" src="img/ded-abre.mp4" muted playsinline preload="auto"></video><video class="v2" src="img/ded-laco.mp4" muted playsinline loop preload="auto"></video>'}</div>
  <button class="pular" data-g="fim">Pular</button>
  <div class="convite"><small>Uma carta para</small><h1>Michelly</h1><button class="bt p" data-g="abrir">${ic('cora')}Abrir a carta</button></div>
  <div class="fala" aria-live="polite"></div>
  <div class="final" hidden><button class="bt p cheio" data-g="ok">Entrar no jardim</button><div><button class="bt" data-g="abrir">Ver de novo</button><button class="bt" data-g="ler">Ler a carta</button></div></div>`;
  const q=s=>$(s,e),fala=q('.fala'),v1=q('.v1'),v2=q('.v2'),som1=gravados.has('carta-lucas')?new Audio('audio/carta-lucas.m4a'):null;
  let vez=-1,inicio=0,tm,comSom=false;
  const partes=[`<h1><small>Meu amor,</small>Michelly</h1>`,...CARTA.map(x=>`<p>${x}</p>`),`<p class="ass"><small>Com todo o meu amor,</small>Fábio</p>`];
  const mostra=n=>{vez=n;fala.classList.add('sai');setTimeout(()=>{if(vez!==n)return;fala.innerHTML=partes[n];fala.classList.remove('sai')},n?650:0)};
  const some=()=>{if(!comSom||som1.ended)return;document.hidden?som1.pause():som1.play().catch(()=>{})};document.addEventListener('visibilitychange',some);
  const parar=()=>{clearInterval(tm);document.removeEventListener('visibilitychange',some);if(som1){let v=som1.volume;const d=setInterval(()=>{v-=.08;if(v<=0){som1.pause();clearInterval(d)}else som1.volume=v},50)}};
  const fim=()=>{clearInterval(tm);e.className='cheia dedic acabou';q('.final').hidden=false};
  const abrir=()=>{e.className='cheia dedic tocando';q('.final').hidden=true;fala.innerHTML='';vez=-1;inicio=performance.now();
    if(som1){som1.currentTime=0;som1.volume=1;comSom=false;som1.play().then(()=>comSom=true).catch(()=>{})}
    if(v1){v2.classList.remove('on');v2.pause();v1.currentTime=0;v1.play().catch(()=>{});v1.onended=()=>{v2.currentTime=0;v2.play().then(()=>v2.classList.add('on')).catch(()=>{})}}
    clearInterval(tm);tm=setInterval(()=>{const t=comSom?som1.currentTime:(performance.now()-inicio)/1e3;let n=-1;TEMPOS.forEach((x,k)=>{if(t>=x)n=k});if(n>vez)mostra(n);if(t>=FIM_CARTA)fim()},120)};
  fecharCheia=()=>{parar();S.dedicatoria=S.carta=true;salvar();encerrar(e);depois?.()};
  e.onclick=x=>{const g=x.target.closest('[data-g]')?.dataset.g;
    if(g==='abrir')abrir();
    else if(g==='fim'||g==='ok')history.back();
    else if(g==='ler'){clearInterval(tm);e.className='cheia dedic lendo';fala.classList.remove('sai');fala.innerHTML=partes.join('')}};
}
/* ——— abertura ——— */
function bemvinda(){
  const e=telaCheia('bemvinda');history.back();setTimeout(()=>fecharCheia=null,0);let p=0;
  const passos=[()=>`<div><h1>Que bom ter você aqui</h1><p style="margin-top:12px;font-size:1.1rem">Ervas, chás, banhos e fé debaixo de uma cerejeira.</p></div><label><b>Como quer ser chamada?</b><input class="campo" style="margin-top:8px" data-nome maxlength="24" autocomplete="given-name" value="${esc(S.nome)}"></label><button class="bt p cheio" data-g="1">Continuar</button>`,
   ()=>`<div><h1>Cuidar com segurança</h1><p style="margin-top:12px">Marque o que vale para você e eu aviso quando uma erva pedir atenção. Isso fica só no seu celular.</p></div>${marcaCuid()}<button class="bt p cheio" data-g="1">Entrar</button>`];
  const v=()=>{e.innerHTML=`<img class="bgi" style="filter:none;opacity:${p?.25:.75};object-position:60% 30%" src="img/fundo-noite.webp" alt="">`+passos[p]()};
  e.onclick=x=>{if(!x.target.closest('[data-g]'))return;if(++p<passos.length)return v();S.inicio=true;salvar();encerrar(e);aparencia();desenhar(false);pet.chuva(60);som.sino()};v();
}
$$('nav.abas a').forEach(a=>a.insertAdjacentHTML('afterbegin',ic(a.hash.slice(2))));
$('#abertura div').insertAdjacentHTML('afterbegin',flor());
history.scrollRestoration='manual';pet.iniciar();aparencia();desenhar(false);
setTimeout(()=>{$('#abertura').classList.add('sai');setTimeout(()=>$('#abertura').remove(),1200);const oi=()=>{if(!S.inicio)bemvinda()};S.carta?oi():dedicatoria(oi)},S.calmo?300:2100);
if(!APK&&'serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
