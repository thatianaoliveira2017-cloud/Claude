// Peças comuns e tela Hoje
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const data=s=>new Date(s+'T12:00');
const nome=(d,o)=>d.toLocaleDateString('pt-BR',o);
const maiuscula=t=>t[0].toUpperCase()+t.slice(1);
const comps=()=>dados.compromissos||=[];
function ocorre(c,dia){
  if(c.ate&&dia>c.ate) return false;
  if(c.data===dia) return true;
  if(!c.rep||dia<c.data) return false;
  const n=Math.round((data(dia)-data(c.data))/864e5);
  return n%({diaria:1,semanal:7,quinzenal:14}[c.rep])===0;
}
const compsDo=dia=>comps().filter(c=>ocorre(c,dia)).sort((a,b)=>a.hora.localeCompare(b.hora));
const minutos=h=>+h.slice(0,2)*60+ +h.slice(3);
function agenda(dia){
  let fim=0;
  return compsDo(dia).map(c=>{
    const ini=minutos(c.hora), choque=ini<fim; fim=Math.max(fim,ini+ +c.dur);
    return `<div class="evento"><time>${c.hora}</time><button data-a="editarComp" data-id="${c.id}">${esc(c.titulo)}${choque?'<small>Conflito de horário</small>':''}</button><button data-a="apagarComp" data-id="${c.id}" aria-label="Apagar ${esc(c.titulo)}">×</button></div>`;
  }).join('')||'<p class="suave">Nenhum compromisso.</p>';
}
const linha=(t,mover)=>`<div class="item"><button class="marcar" data-a="feito" data-id="${t.id}" aria-pressed="${!!t.feita}"><span>${esc(t.titulo)}</span></button>${mover?`<button class="link" data-a="hoje" data-id="${t.id}">Para hoje</button>`:''}<button data-a="editar" data-id="${t.id}" aria-label="Editar ou mudar o dia">✎</button><button data-a="apagar" data-id="${t.id}" aria-label="Apagar">×</button></div>`;
function habitos(){
  const m=new Date().getMonth();
  return [['treino','Treino'],['fe','Bíblia'],['jantar','Jantar planejado'],['sono','Dormir 22h30'],['tela','Tela até '+(m===1?'6h':m===2?'5h':'7h')],['vespera','Véspera']];
}
function treinosNaSemana(){
  const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);
  let n=0;for(let i=0;i<7;i++){if(dados.habitos[iso(d)]?.treino)n++;d.setDate(d.getDate()+1);}
  return n;
}
const tipoDoDia=dia=>dados.dias[dia]||(data(dia).getDay()===2?'presencial':'casa');
function roteiro(tipo){
  const casa='5h30 Acordar|6h00 Academia|7h10 Banho e me arrumar|7h35 Café e Bíblia|8h00 Trabalho|12h00 Almoço|17h15 Bloco de conteúdo|18h15 Preparar o jantar|19h00 Jantar|21h30 Ritual da noite|22h00 Luz apagada';
  const pres='5h30 Acordar|6h00 Academia|7h00 Banho e me arrumar|7h20 Café e Bíblia|7h40 Sair|8h00 Trabalho|17h20 Chegar em casa|17h30 Bloco de conteúdo|18h30 Preparar o jantar|19h15 Jantar|21h30 Ritual da noite|22h00 Luz apagada';
  const marco='5h30 Acordar|6h00 Academia|6h55 Banho e me arrumar|7h25 Sair|8h00 Trabalho|17h50 Chegar em casa|18h00 Jantar rápido|19h15 Uma coisa só|21h35 Ritual da noite|22h00 Luz apagada';
  const m=new Date().getMonth();
  return (tipo==='casa'?casa:m>=2&&m<11?marco:pres).split('|').map(x=>`<li>${x}</li>`).join('');
}
function telaHoje(){
  const hoje=iso(), d=data(hoje);
  const doDia=dados.tarefas.filter(t=>t.data===hoje);
  const pri=doDia.filter(t=>t.prioridade), outras=doDia.filter(t=>!t.prioridade);
  const pend=dados.tarefas.filter(t=>t.data&&t.data<hoje&&!t.feita);
  const marc=dados.habitos[hoje]||{}, hs=habitos();
  const feitos=doDia.filter(t=>t.feita).length+hs.filter(h=>marc[h[0]]).length;
  const pct=Math.round(feitos/(doDia.length+hs.length)*100), tipo=tipoDoDia(hoje);
  return `<header><div><h1>${maiuscula(nome(d,{weekday:'long'}))}</h1><span class="suave">${nome(d,{day:'numeric',month:'long'})}</span></div>
    <div class="anel" style="--p:${pct}" aria-label="${pct}% do dia"><span>${pct}%</span></div></header>
  <button class="pilula" data-a="tipo">${tipo==='casa'?'Em casa':'Presencial'} · trocar</button>
  ${foco()}
  <section class="prioridades"><h2>Prioridades</h2>${pri.map(t=>linha(t)).join('')||'<p>Toque em + e escolha até três.</p>'}</section>
  <section class="cartao"><h2>Agenda</h2>${agenda(hoje)}<details><summary>Roteiro do dia</summary><ul class="roteiro">${roteiro(tipo)}</ul></details></section>
  <section class="cartao"><h2>Tarefas</h2>${outras.map(t=>linha(t)).join('')||'<p class="suave">Nenhuma outra tarefa.</p>'}</section>
  ${pend.length?`<section class="cartao"><h2>Pendentes</h2>${pend.map(t=>linha(t,true)).join('')}</section>`:''}
  <section><h2>Hábitos</h2><small>Treinos na semana: ${treinosNaSemana()} de 4</small><div class="habitos">${hs.map(([k,n])=>`<div class="item"><button class="marcar" data-a="habito" data-id="${k}" aria-pressed="${!!marc[k]}"><span>${n}</span></button></div>`).join('')}</div></section>
  <section><button class="link" data-a="dificil">Hoje está difícil</button></section>
  <section><h2>Seus dados</h2><small>Último backup: ${dados.ultimoBackup?dados.ultimoBackup.split('-').reverse().join('/'):'nenhum'}</small><br>
    <button class="link" data-a="exportar">Fazer backup</button><label class="link">Restaurar<input type="file" id="arq" accept=".json,application/json" hidden></label></section>`;
}
