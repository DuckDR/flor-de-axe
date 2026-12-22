// Textos de narração: usados pela voz do aparelho e pelo gerador de áudio (producao/narracao.mjs).
import {ERVAS} from '../dados/ervas.js';import {RECEITAS} from '../dados/receitas.js';import {ORIXAS,LINHAS,ORACOES,GUIA,CRISTAIS,PETALAS} from '../dados/axe.js';
const lim=s=>s.replace(/\s+/g,' ').trim();
export const textoReceita=r=>lim(`${r.nome}. ${r.resumo} Você vai precisar de: ${r.ing.map(i=>i[0].toLowerCase()+i.slice(1)).join('; ')}. ${r.passos.map(p=>p[0]+(p[1]?` Espere ${p[1]} minuto${p[1]>1?'s':''}.`:'')).join(' ')} Atenção: ${r.cuidado}`);
export function todas(){
  const n=[],a=(g,id,titulo,t)=>n.push({g,id,titulo,t:lim(t)});
  ORACOES.forEach(o=>a('oracoes','ora-'+o.id,o.nome,o.texto));
  ORIXAS.forEach(o=>{a('preces','prece-'+o.id,'Prece a '+o.nome,o.prece);a('orixas','ori-'+o.id,o.nome,`${o.nome}. ${o.texto} Chame por ${o.nome} ${o.chamar[0].toLowerCase()+o.chamar.slice(1)}`)});
  LINHAS.forEach(o=>{a('preces','prece-'+o.id,'Prece: '+o.nome,o.prece);a('linhas','ori-'+o.id,o.nome,`${o.nome}. ${o.texto}`)});
  RECEITAS.forEach(r=>{a(r.tipo,'rec-'+r.id,r.nome,textoReceita(r));a('intencoes','int-'+r.id,(r.prece?'Prece: ':'Intenção: ')+r.nome,r.prece||r.intencao)});
  GUIA.forEach(g=>a('guia','guia-'+g.id,g.nome,g.nome+'. '+g.blocos.map(b=>(b[0]?b[0]+'. ':'')+b[1]).join(' ')));
  ERVAS.forEach(e=>a('ervas','erva-'+e.id,e.nome,`${e.nome}. ${e.resumo} ${e.espirito} ${e.uso} Cuidado: ${e.cuidado}`));
  CRISTAIS.forEach(c=>a('cristais','cris-'+c[0],c[1],`${c[1]}. ${c[2]}. ${c[3]}`));
  PETALAS.forEach((p,i)=>a('petalas','petala-'+(i+1),'Pétala do dia',p));
  a('boasvindas','boas-vindas','Boas-vindas','Seja bem-vinda ao Flor de Axé. Aqui, as ervas, os chás e a fé se encontram debaixo de uma cerejeira. Respire fundo, escolha o que o seu coração pede hoje, e deixe o resto florir.');
  return n;
}
