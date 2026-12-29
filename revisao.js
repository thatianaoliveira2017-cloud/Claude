// Semana base e revisão semanal
function segunda(dia,desloca=0){const d=data(dia);d.setDate(d.getDate()-(d.getDay()+6)%7+7*desloca);return iso(d);}
const temBase=()=>comps().some(c=>c.id.startsWith('base-'));
function criarBase(){
  const inicio=iso()>'2027-01-01'?iso():'2027-01-01';
  if(!confirm('Criar os blocos fixos da semana até 31/03? Você pode editar cada um depois.'))return false;
  [[1,'17:15','Editar vídeo 1'],[3,'17:15','Título, capa e roteiros'],[3,'12:00','Publicar vídeo 1'],[4,'17:15','Gravar os 2 vídeos'],[5,'19:00','Casamento e família'],[6,'10:00','Editar vídeo 2'],[6,'12:00','Publicar vídeo 2'],[0,'18:00','Preparar a semana e revisar']].forEach(([semana,hora,titulo],i)=>{
    const d=data(inicio);d.setDate(d.getDate()+(semana-d.getDay()+7)%7);
    comps().push({id:'base-'+i,titulo,data:iso(d),hora,dur:hora==='12:00'?'30':'60',rep:'semanal',ate:'2027-03-31'});
  });
  return true;
}
let revSem=0;
const revisoes=()=>dados.revisoes||={};
function resumo(ini){
  const dias=[...Array(7)].map((_,i)=>{const d=data(ini);d.setDate(d.getDate()+i);return iso(d);});
  const t=dados.tarefas.filter(x=>dias.includes(x.data));
  return {feitas:t.filter(x=>x.feita).map(x=>x.titulo),pendentes:t.filter(x=>!x.feita).map(x=>x.titulo),
    habitos:habitos().map(([k,n])=>[k==='tela'?'Tela na meta':n,dias.filter(d=>dados.habitos[d]?.[k]).length,k==='treino'?4:7])};
}
const lista=a=>a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="suave">Nenhuma.</p>';
function telaRevisao(){
  const ini=segunda(iso(),revSem), r=revisoes()[ini]||{}, s=resumo(ini);
  const total=s.feitas.length+s.pendentes.length, curta=x=>x.split('-').reverse().slice(0,2).join('/');
  const perguntas=['O que funcionou nesta semana?','O que dificultou minha execução?','O que preciso ajustar?'];
  return `<header><div><h1>Revisão</h1><span class="suave">Semana de ${curta(ini)}</span></div><button class="pilula" data-a="semanaRev">${revSem?'Semana atual':'Semana passada'}</button></header>
  <section class="cartao"><h2>${s.feitas.length} de ${total} tarefas concluídas</h2><details><summary>Concluídas</summary>${lista(s.feitas)}</details><details><summary>Pendentes (${s.pendentes.length})</summary>${lista(s.pendentes)}</details></section>
  <section class="cartao"><h2>Hábitos</h2>${s.habitos.map(([n,q,m])=>`<div class="conta"><span>${n}</span><b>${q} de ${m}</b></div>`).join('')}</section>
  <section class="cartao">${perguntas.map((p,i)=>`<label>${p}<textarea rows="3" data-r="${i}">${esc(r.r?.[i]||'')}</textarea></label>`).join('')}
    <p>Quais são as três prioridades da próxima semana?</p>${[0,1,2].map(i=>`<input data-p="${i}" value="${esc(r.p?.[i]||'')}" aria-label="Prioridade ${i+1}">`).join('')}
    <small>Salva enquanto você escreve.</small></section>
  <section><button class="principal" data-a="exportar">Fazer backup da semana</button></section>`;
}
function anotar(e){
  const {r,p}=e.target.dataset; if(r===undefined&&p===undefined)return;
  const rev=revisoes()[segunda(iso(),revSem)]||={r:[],p:[]};
  if(r!==undefined)rev.r[r]=e.target.value;else rev.p[p]=e.target.value;
  salvar();
}
function foco(){
  const p=(revisoes()[segunda(iso(),-1)]?.p||[]).filter(Boolean);
  return p.length?`<section class="cartao"><h2>Foco da semana</h2>${lista(p)}</section>`:'';
}
