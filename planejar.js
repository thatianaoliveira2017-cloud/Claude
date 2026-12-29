// Tela Planejar: semana, mês, futuras e caixa de entrada
let diaSel=iso(), verMes=false;
function diaBotao(d){
  const s=iso(d), tem=compsDo(s).length||dados.tarefas.some(t=>t.data===s&&!t.feita);
  return `<button class="dia${s===diaSel?' sel':''}${tem?' tem':''}" data-a="dia" data-id="${s}" aria-pressed="${s===diaSel}" aria-label="${nome(d,{day:'numeric',month:'long'})}">${verMes?'':`<small>${nome(d,{weekday:'narrow'})}</small>`}${d.getDate()}</button>`;
}
function telaPlanejar(){
  const sel=data(diaSel), ini=new Date(sel);
  if(verMes) ini.setDate(1);
  const vazios=verMes?(ini.getDay()+6)%7:0;
  if(!verMes) ini.setDate(ini.getDate()-(ini.getDay()+6)%7);
  const n=verMes?new Date(sel.getFullYear(),sel.getMonth()+1,0).getDate():7;
  let dias='<span></span>'.repeat(vazios);
  for(let i=0;i<n;i++){const d=new Date(ini);d.setDate(d.getDate()+i);dias+=diaBotao(d);}
  const tarefas=dados.tarefas.filter(t=>t.data===diaSel);
  const caixa=dados.tarefas.filter(t=>!t.data), futuras=dados.tarefas.filter(t=>t.data>iso()&&!t.feita).sort((a,b)=>a.data.localeCompare(b.data));
  return `<header><h1>${maiuscula(nome(sel,{month:'long'}))}</h1><button class="pilula" data-a="visao">${verMes?'Ver semana':'Ver mês'}</button></header>
  <div class="navega"><button data-a="passo" data-id="-1">‹ Anterior</button><button data-a="passo" data-id="0">Hoje</button><button data-a="passo" data-id="1">Próximo ›</button></div>
  <div class="grade">${dias}</div>
  ${temBase()?'':'<button class="pilula" data-a="base">Criar minha semana base</button>'}
  <section class="cartao"><h2>${maiuscula(nome(sel,{weekday:'long',day:'numeric'}))}</h2>${tarefas.length+compsDo(diaSel).length>7?'<p class="alerta">Dia cheio. Vale rever o que pode esperar.</p>':''}${agenda(diaSel)}${tarefas.map(t=>linha(t)).join('')}</section>
  <section class="cartao"><h2>Caixa de entrada</h2>${caixa.map(t=>linha(t,true)).join('')||'<p class="suave">Vazia.</p>'}</section>
  ${futuras.length?`<section class="cartao"><details><summary>Tarefas futuras (${futuras.length})</summary>${futuras.map(t=>`<small>${t.data.split('-').reverse().join('/')}</small>${linha(t)}`).join('')}</details></section>`:''}`;
}
