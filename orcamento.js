const pagina = document.querySelector('main').dataset.page;
const produtos = {
  sacolas: {min:300, passo:50, inicial:'M2', lista:modelos},
  rotulos: {min:1000, passo:500, inicial:'20', lista:{
    20:{w:20,h:10,valor:8000},26:{w:26,h:8,valor:9000},36:{w:36,h:8,valor:9500}
  }},
  taloes: {min:100, passo:10, inicial:'7', lista:{
    7:{w:20,h:7,valor:260}, '9.5':{w:20,h:9.5,valor:360}
  }}
};
const papeis=['Fosco 180 g','Duplex 190 g','Triplex 250 g'];
const tintas=['Até duas cores','Colorida'];
const moeda=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const subtotal=i=>Math.round(i.qtd*i.centavos/i.base);
const tarifa=i=>moeda(i.centavos)+(i.base===1?' por unidade':' por milheiro');
const valido=i=>Number.isInteger(i.qtd)&&i.qtd>=produtos[i.tipo].min&&i.qtd<=9999999;
const chave='marcal-orcamento-v1';

function configurar(tipo,codigo,qtd,papel=1,tinta=0){
  const m=produtos[tipo].lista[codigo];
  const sacola=tipo==='sacolas';
  const titulo=sacola?'Sacola '+codigo:tipo==='rotulos'?'Rótulo em couchê':'Talão';
  const nome=[titulo,medidas(m),...(sacola?[papeis[papel],tintas[tinta]]:[])].join(' · ');
  const centavos=sacola?m.prices[papel]+30*tinta:m.valor;
  return {tipo,codigo,papel,tinta,nome,qtd,centavos,minimo:produtos[tipo].min,base:tipo==='rotulos'?1000:1};
}

// A versão 28 guarda a configuração no nome. Reconstrua os preços pela tabela.
function recuperar(i){
  if(!i || typeof i.nome!=='string') return null;
  const tipo=i.nome.startsWith('Sacola')?'sacolas':i.nome.startsWith('Rótulo')?'rotulos':'taloes';
  for(const [codigo,m] of Object.entries(produtos[tipo].lista)){
    if(tipo==='sacolas'?!i.nome.startsWith('Sacola '+codigo+' '):!i.nome.includes(medidas(m))) continue;
    const papel=papeis.findIndex(p=>i.nome.includes(p));
    const tinta=tintas.findIndex(t=>i.nome.includes(t));
    if(tipo==='sacolas' && (papel<0 || tinta<0)) continue;
    const item=configurar(tipo,codigo,i.qtd,papel,tinta);
    if(item.nome===i.nome) return {...item,id:i.id};
  }
  // Configuração antiga incompleta exige nova seleção.
  return {tipo,codigo:produtos[tipo].inicial,qtd:i.qtd,nome:i.nome,incompleto:true,id:i.id};
}
function ler(){
  try {
    const dados=JSON.parse(sessionStorage.getItem(chave)||'[]');
    if(!Array.isArray(dados)) throw new Error('formato');
    // Dados do navegador não são confiáveis: descarta itens malformados.
    return dados
      .filter(i=>Number.isFinite(i?.qtd)&&typeof i.nome==='string'&&i.nome.length<=200)
      .map((i,n)=>({...recuperar(i),id:typeof i.id==='string' && /^[0-9]{1,20}$/.test(i.id)?i.id:'antigo-'+n}));
  }catch{el('error').textContent='Não foi possível recuperar o orçamento desta aba.';return []}
}
let itens=ler();
function salvar(novos){
  try{
    sessionStorage.setItem(chave,JSON.stringify(novos));
    itens=novos;
    el('count').textContent=itens.length;
    return true;
  }catch{
    el('error').textContent='Não foi possível salvar. Permita o armazenamento nesta aba e tente novamente.';
    return false;
  }
}
el('count').textContent=itens.length;
for(const alvo of document.querySelectorAll('[data-art]')){
  const tipo=alvo.dataset.art;
  ilustrar(alvo,tipo,produtos[tipo].lista[{sacolas:'PP8',rotulos:'20',taloes:'9.5'}[tipo]],undefined,true);
}

function configurarPagina({min,passo,lista,inicial}){
  const id=new URLSearchParams(location.search).get('editar');
  const anterior=itens.find(i=>i.id===id&&i.tipo===pagina);
  const modelo=el('model'),campo=el('qty'),botao=el('add');
  for(const [cod,m] of Object.entries(lista)){
    modelo.add(new Option(m.d?cod+' · '+medidas(m)+' · '+m.format:medidas(m)+' · '+moeda(m.valor)+(pagina==='rotulos'?' / milheiro':' / un.'),cod));
  }
  modelo.value=anterior?.codigo||inicial;
  if(el('paper')){
    el('paper').selectedIndex=anterior?.papel??1;
    el('ink').selectedIndex=anterior?.tinta??0;
  }
  campo.value=anterior?String(anterior.qtd):numero(min);
  if(anterior){
    botao.textContent='Salvar alteração';
    el('cancel').hidden=false;
    if(anterior.incompleto) el('error').textContent='Confira todos os dados do item antigo antes de salvar.';
  }
  function quantidade(){
    const texto=campo.value.trim();
    return /^(\d+|\d{1,3}(\.\d{3})+)$/.test(texto)?Number(texto.replaceAll('.','')):NaN;
  }
  function atual(){
    return configurar(pagina,modelo.value,quantidade(),el('paper')?.selectedIndex,el('ink')?.selectedIndex);
  }
  let logo,versao=0;
  function desenhar(){
    const m=lista[modelo.value];
    ilustrar(el('drawing'),pagina,m,logo);
    el('dims').textContent=(m.format?m.format+' · ':'')+medidas(m);
  }
  function atualizar(){
    const item=atual(),ok=valido(item);
    campo.setAttribute('aria-invalid',!ok);
    el('help').textContent=ok?'Mínimo de '+numero(min)+' por tamanho.':'Digite um número inteiro de '+numero(min)+' a 9.999.999.';
    el('rate').textContent=tarifa(item);
    el('total').textContent=ok?moeda(subtotal(item)):'—';
    botao.disabled=!ok;
  }
  modelo.onchange=()=>{desenhar();atualizar()};
  if(pagina==="sacolas") montarSeletorSacolas(modelo,lista);
  for(const controle of document.querySelectorAll('#paper,#ink,#qty')) controle.oninput=atualizar;
  for(const [nome,delta] of [['minus',-passo],['plus',passo]]){
    el(nome).onclick=()=>{
      const n=quantidade();
      campo.value=numero(Number.isFinite(n)&&n>=min?Math.max(min,Math.min(9999999,n+delta)):min);
      atualizar();
    };
  }
  campo.onblur=()=>{if(valido(atual())) campo.value=numero(quantidade())};
  campo.onkeydown=e=>{if(e.key==='Enter')campo.blur()};
  if(el('file')){
    const arquivo=el('file');
    function trocar(url){
      if(logo) URL.revokeObjectURL(logo);
      logo=url;
      el('restore').hidden=!url;
      el('choose').textContent=url?'Trocar logo':'Simular minha logo';
      el('feedback').textContent=url?'Sua logo está na prévia.':'Logo Marçal restaurada.';
      desenhar();
    }
    el('choose').onclick=()=>arquivo.click();
    el('restore').onclick=()=>{versao++;trocar()};
    arquivo.onchange=async()=>{
      const file=arquivo.files[0];
      if(!file)return;
      arquivo.value='';
      const pedido=++versao,erro=await erroArquivoLogo(file);
      if(pedido!==versao)return;
      if(erro){el('feedback').textContent=erro;return}
      const url=URL.createObjectURL(file),img=new Image();
      try{
        img.src=url;await img.decode();
        if(pedido===versao) trocar(url);
      }catch{if(pedido===versao) el('feedback').textContent='Imagem inválida. Escolha outro PNG ou JPG.'}
      finally{if(logo!==url) URL.revokeObjectURL(url)}
    };
  }
  const dialogo=document.querySelector('dialog');
  el('close').onclick=()=>dialogo.close();
  botao.onclick=()=>{
    const item=atual();
    if(!valido(item)){atualizar();return}
    if(anterior){
      if(salvar(itens.map(i=>i===anterior?{...item,id}:i))) location.href='orcamento.html';
    }else{
      if(itens.length>=100){
        el('error').textContent='O orçamento já tem 100 itens. Revise os itens antes de adicionar outro.';
        return;
      }
      if(!salvar([...itens,{...item,id:String(Date.now())}]))return;
      el('added').textContent=numero(item.qtd)+' × '+item.nome+' — '+moeda(subtotal(item));
      dialogo.showModal();
    }
  };
  desenhar();atualizar();
}

function resumo(){
  const ok=itens.length>0&&itens.every(i=>!i.incompleto&&valido(i));
  const link=el('send');
  const total=itens.reduce((s,i)=>s+subtotal(i),0);
  el('summary').hidden=!itens.length;
  el('total').textContent=ok?moeda(total):'—';
  el('warning').textContent=ok?'':'Edite os itens indicados antes de enviar.';
  link.setAttribute('aria-disabled',String(!ok));
  link.removeAttribute('href');
  el('message').textContent='';
  if(!ok)return;
  const linhas=itens.map(i=>i.nome+(i.tipo==='sacolas'?' (altura × frente × lateral)':'')+'\n'+numero(i.qtd)+' un. · '+tarifa(i)+'\nSubtotal: '+moeda(subtotal(i)));
  const mensagem=['Olá, Gráfica Marçal! Gostaria de um orçamento em '+nomeUnidade()+'.',...linhas,'Total estimado: '+moeda(total),'Podem confirmar os valores?'].join('\n\n');
  el('message').textContent=mensagem;
  link.href=linkOrcamento(mensagem);
}

function revisar(){
  const lista=el('lines');
  lista.textContent=itens.length?'':'Seu orçamento está vazio. Escolha um produto para começar.';
  for(const i of itens){
    const linha=document.createElement('section');
    linha.className='item '+i.tipo;
    linha.innerHTML='<div class="stage"></div><div><h2></h2><small></small><p></p></div><strong></strong><div class="links"><a>Editar</a><button>Remover</button></div>';
    const buscar=s=>linha.querySelector(s);
    ilustrar(buscar('.stage'),i.tipo,produtos[i.tipo].lista[i.codigo],undefined,true);
    const [titulo,...detalhes]=i.nome.split(' · ');
    buscar('h2').textContent=titulo;
    buscar('small').textContent=detalhes.join(' · ');
    buscar('p').textContent=numero(i.qtd)+' un. · '+(i.incompleto?'Confira a configuração':tarifa(i));
    buscar('strong').textContent=valido(i)&&!i.incompleto?moeda(subtotal(i)):'—';
    if(!valido(i)||i.incompleto){
      const aviso=document.createElement('b');
      aviso.className='alerta';
      aviso.textContent=i.incompleto?'Confira a configuração antiga. Mínimo de '+numero(produtos[i.tipo].min)+' por tamanho.':'Corrija a quantidade. Mínimo de '+numero(produtos[i.tipo].min)+' por tamanho.';
      linha.append(aviso);
    }
    buscar('a').href=i.tipo+'.html?editar='+encodeURIComponent(i.id);
    buscar('button').onclick=()=>{
      const pos=itens.indexOf(i);
      if(salvar(itens.filter(outro=>outro!==i))){
        revisar();
        (lista.children[Math.min(pos,itens.length-1)]?.querySelector('a')||document.querySelector('.more')).focus();
      }
    };
    lista.append(linha);
  }
  resumo();
}
if(produtos[pagina]) configurarPagina(produtos[pagina]);
if(pagina==='orcamento'){
  revisar();
  unidade.addEventListener('change',resumo);
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
