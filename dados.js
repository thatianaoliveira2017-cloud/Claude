// Armazenamento e backup
const CHAVE='foco90';
const vazio=()=>({versao:1,tarefas:[],habitos:{},dias:{},ultimoBackup:null});
const valido=d=>d&&d.versao===1&&Array.isArray(d.tarefas)&&d.habitos&&d.dias;
let bloqueado=false, dados=vazio();
try{
  const bruto=localStorage.getItem(CHAVE);
  if(bruto){const d=JSON.parse(bruto); if(valido(d)) dados=d; else bloqueado=true;}
}catch(e){bloqueado=true;}
function salvar(){
  if(bloqueado){alert('Não consegui ler os dados salvos, então não vou gravar por cima. Restaure um backup.');return;}
  try{localStorage.setItem(CHAVE,JSON.stringify(dados));}
  catch(e){alert('Não foi possível salvar. Faça um backup agora.');}
}
navigator.storage?.persist?.();
const iso=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

async function exportar(){
  const nome=`90dias-backup-${iso()}.json`;
  const arquivo=new File([JSON.stringify(dados)],nome,{type:'application/json'});
  try{
    if(navigator.canShare?.({files:[arquivo]})) await navigator.share({files:[arquivo]});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(arquivo);a.download=nome;a.click();}
    dados.ultimoBackup=iso();salvar();desenhar();
  }catch(e){ if(e.name!=='AbortError') alert('O backup falhou. Tente de novo.'); }
}
async function restaurar(arquivo){
  if(!arquivo) return;
  try{
    const d=JSON.parse(await arquivo.text());
    if(!valido(d)) throw 0;
    if(!confirm('Substituir os dados atuais por este backup?')) return;
    dados=d;bloqueado=false;salvar();desenhar();
  }catch(e){alert('Este arquivo não é um backup válido.');}
}
