// Navegação, cliques e formulário
let aba='hoje', editando=null;
const ic=p=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${p}"/></svg>`;
function desenhar(){
  $('#tela').innerHTML=({hoje:telaHoje,planejar:telaPlanejar,revisao:telaRevisao})[aba]();
  const b=(id,n,p)=>`<button data-a="aba" data-id="${id}" ${aba===id?'aria-current="page"':''}>${ic(p)}${n}</button>`;
  $('#abas').innerHTML=b('hoje','Hoje','M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2')+'<button class="mais" data-a="novo" aria-label="Adicionar">+</button>'+b('planejar','Planejar','M5 6h14v14H5zM5 10h14M9 3v5M15 3v5')+b('revisao','Revisão','M5 12a7 7 0 1 1 2 5M5 20v-4h4');
  const arq=$('#arq'); if(arq) arq.onchange=e=>restaurar(e.target.files[0]);
}
const campos=()=>{const c=$('#tipo').value==='comp';document.querySelectorAll('.so-comp').forEach(e=>e.hidden=!c);document.querySelectorAll('.so-tarefa').forEach(e=>e.hidden=c);$('#hora').required=$('#data').required=c;};
function abrir(tipo,item){
  editando=item||null;$('#form').reset();$('#nova').returnValue='';$('#aviso').textContent='';
  $('#tituloForm').textContent=item?'Editar':'Adicionar';
  $('#tipo').value=tipo;$('#tipo').disabled=!!item;
  $('#data').value=item?item.data:aba==='hoje'?iso():diaSel;
  if(item){$('#titulo').value=item.titulo;$('#pri').checked=!!item.prioridade;if(tipo==='comp'){$('#hora').value=item.hora;$('#dur').value=item.dur;$('#rep').value=item.rep;}}
  campos();$('#nova').showModal();
}
$('#tela').addEventListener('input',anotar);
$('#tipo').addEventListener('change',campos);
document.body.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]'); if(!b) return;
  const {a,id}=b.dataset, hoje=iso(), t=dados.tarefas.find(x=>x.id===id), c=comps().find(x=>x.id===id);
  if(a==='novo') return abrir('tarefa');
  if(a==='editar') return abrir('tarefa',t);
  if(a==='editarComp') return abrir('comp',c);
  if(a==='dificil') return $('#dificil').showModal();
  if(a==='exportar') return exportar();
  if(a==='aba'){aba=id;scrollTo(0,0);return desenhar();}
  if(a==='dia'){diaSel=id;return desenhar();}
  if(a==='visao'){verMes=!verMes;return desenhar();}
  if(a==='passo'){const d=id==='0'?new Date():data(diaSel);if(verMes&&id!=='0')d.setMonth(d.getMonth()+ +id,1);else d.setDate(d.getDate()+7*id);diaSel=iso(d);return desenhar();}
  if(a==='semanaRev'){revSem=revSem?0:-1;return desenhar();}
  if(a==='base'&&!criarBase())return;
  if(a==='feito') t.feita=!t.feita;
  if(a==='apagar'){if(!confirm(`Apagar “${t.titulo}”?`))return;dados.tarefas=dados.tarefas.filter(x=>x!==t);}
  if(a==='apagarComp'){if(!confirm(`Apagar “${c.titulo}”${c.rep?' e todas as repetições':''}?`))return;dados.compromissos=comps().filter(x=>x!==c);}
  if(a==='hoje'){t.data=hoje;t.prioridade=false;}
  if(a==='habito'){const m=dados.habitos[hoje]||={};m[id]=!m[id];}
  if(a==='tipo') dados.dias[hoje]=tipoDoDia(hoje)==='casa'?'presencial':'casa';
  salvar();desenhar();
});
$('#form').addEventListener('submit',e=>{
  if(e.submitter?.value!=='ok') return;
  const comp=$('#tipo').value==='comp', titulo=$('#titulo').value.trim(), dia=$('#data').value;
  const prioridade=!comp&&$('#pri').checked&&!!dia;
  const erro=!titulo?'Escreva um título.':prioridade&&dados.tarefas.filter(t=>t!==editando&&t.data===dia&&t.prioridade).length>=3?'Esse dia já tem três prioridades.':'';
  if(erro){e.preventDefault();$('#aviso').textContent=erro;return;}
  const novo=comp?{titulo,data:dia,hora:$('#hora').value,dur:$('#dur').value,rep:$('#rep').value}:{titulo,data:dia,prioridade};
  if(editando) Object.assign(editando,novo);
  else (comp?comps():dados.tarefas).push({id:Date.now().toString(36),...novo,...(comp?{}:{feita:false})});
  salvar();desenhar();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)desenhar();});
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
desenhar();
