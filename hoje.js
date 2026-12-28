// Tela Hoje
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function habitos(){
  const m=new Date().getMonth(), tela=m===1?'6h':m===2?'5h':'7h';
  return [['treino','Treino'],['fe','Bíblia'],['jantar','Jantar planejado'],['sono','Dormir 22h30'],['tela','Tela até '+tela],['vespera','Véspera']];
}
function treinosNaSemana(){
  const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);
  let n=0;for(let i=0;i<7;i++){if(dados.habitos[iso(d)]?.treino)n++;d.setDate(d.getDate()+1);}
  return n;
}
const linha=(t,extra='')=>`<div class="item"><button class="marcar" data-a="feito" data-id="${t.id}" aria-pressed="${!!t.feita}"><span>${esc(t.titulo)}</span></button>${extra}<button data-a="apagar" data-id="${t.id}" aria-label="Apagar ${esc(t.titulo)}">×</button></div>`;
const paraHoje=id=>`<button class="link" data-a="hoje" data-id="${id}">Para hoje</button>`;
function desenhar(){
  const hoje=iso(), agora=new Date();
  const doDia=dados.tarefas.filter(t=>t.data===hoje);
  const pri=doDia.filter(t=>t.prioridade), outras=doDia.filter(t=>!t.prioridade);
  const pend=dados.tarefas.filter(t=>t.data&&t.data<hoje&&!t.feita);
  const guard=dados.tarefas.filter(t=>!t.data||(t.data>hoje&&!t.feita));
  const marc=dados.habitos[hoje]||{}, hs=habitos();
  const feitos=doDia.filter(t=>t.feita).length+hs.filter(h=>marc[h[0]]).length, total=doDia.length+hs.length;
  const tipo=dados.dias[hoje]||(agora.getDay()===2?'presencial':'casa');
  const semana=agora.toLocaleDateString('pt-BR',{weekday:'long'});
  $('#tela').innerHTML=`
  <header><div><h1>${semana[0].toUpperCase()+semana.slice(1).replace('-feira','')}, ${agora.getDate()}</h1>
    <span class="suave">${agora.toLocaleDateString('pt-BR',{month:'long'})} · ${feitos} de ${total} feitos</span></div>
    <button class="mais" data-a="novo" aria-label="Adicionar">+</button></header>
  <button class="link" data-a="tipo">${tipo==='casa'?'Em casa':'Presencial'} (trocar)</button>
  <div class="barra"><i style="width:${total?feitos/total*100:0}%"></i></div>
  <section class="prioridades"><h2>Prioridades</h2>${pri.map(t=>linha(t)).join('')||'<p>Toque em + e escolha até três.</p>'}</section>
  <section><h2>Tarefas</h2>${outras.map(t=>linha(t)).join('')||'<p class="suave">Nenhuma outra tarefa hoje.</p>'}</section>
  ${pend.length?`<section><h2>Pendentes</h2>${pend.map(t=>linha(t,paraHoje(t.id))).join('')}</section>`:''}
  <section><h2>Hábitos</h2><small>Treinos na semana: ${treinosNaSemana()} de 4</small><div class="habitos">${hs.map(([k,n])=>`<div class="item"><button class="marcar" data-a="habito" data-id="${k}" aria-pressed="${!!marc[k]}"><span>${n}</span></button></div>`).join('')}</div></section>
  <section>${guard.length?`<details><summary>Guardadas e futuras (${guard.length})</summary>${guard.map(t=>linha(t,paraHoje(t.id))).join('')}</details>`:''}
    <button class="link" data-a="dificil">Hoje está difícil</button></section>
  <section><h2>Seus dados</h2><small>Último backup: ${dados.ultimoBackup?dados.ultimoBackup.split('-').reverse().join('/'):'nenhum'}</small><br>
    <button class="link" data-a="exportar">Fazer backup</button><label class="link">Restaurar<input type="file" id="arq" accept=".json,application/json" hidden></label></section>`;
  $('#arq').onchange=e=>restaurar(e.target.files[0]);
}
$('#tela').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]'); if(!b) return;
  const {a,id}=b.dataset, hoje=iso(), t=dados.tarefas.find(x=>x.id===id);
  if(a==='novo'){$('#form').reset();$('#nova').returnValue='';$('#data').value=hoje;$('#aviso').textContent='';$('#nova').showModal();return;}
  if(a==='dificil'){$('#dificil').showModal();return;}
  if(a==='exportar'){exportar();return;}
  if(a==='feito') t.feita=!t.feita;
  if(a==='apagar'){ if(!confirm(`Apagar “${t.titulo}”?`)) return; dados.tarefas=dados.tarefas.filter(x=>x.id!==id);}
  if(a==='hoje'){t.data=hoje;t.prioridade=false;}
  if(a==='habito'){const m=dados.habitos[hoje]||={};m[id]=!m[id];}
  if(a==='tipo'){const atual=dados.dias[hoje]||(new Date().getDay()===2?'presencial':'casa');dados.dias[hoje]=atual==='casa'?'presencial':'casa';}
  salvar();desenhar();
});
$('#form').addEventListener('submit',e=>{
  if(e.submitter?.value!=='ok') return;
  const titulo=$('#titulo').value.trim(), data=$('#data').value, prioridade=$('#pri').checked&&!!data;
  const erro=!titulo?'Escreva um título.':prioridade&&dados.tarefas.filter(t=>t.data===data&&t.prioridade).length>=3?'Esse dia já tem três prioridades.':'';
  if(erro){e.preventDefault();$('#aviso').textContent=erro;return;}
  dados.tarefas.push({id:Date.now().toString(36),titulo,data,prioridade,feita:false});
  salvar();desenhar();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)desenhar();});
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
desenhar();
