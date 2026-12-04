const byId=id=>document.getElementById(id);
const format=byId('format'),amount=byId('amount'),art=byId('art'),sheet=byId('sheet'),file=byId('file'),frame=byId('frame'),proof=byId('proof');
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const MINIMO=1000;
// Mesma escala para os três formatos: largura/42 e altura/24,15 da área da prévia.
const ESCALA_LARGURA=42,ESCALA_ALTURA=24.15;
byId('logo-limit').textContent=TEXTO_LIMITE_LOGO;

// Contornos tracejados dos três formatos, para comparar as proporções.
const contornos=Array.from(format.options).map(option=>{
 const contorno=document.createElement('span');
 contorno.className='ghost';contorno.dataset.label=option.text;
 contorno.style.width=(option.dataset.width/ESCALA_LARGURA*100)+'%';
 contorno.style.height=(option.dataset.height/ESCALA_ALTURA*100)+'%';
 contorno.setAttribute('aria-hidden','true');proof.append(contorno);return contorno;
});

const quantidade=prepararQuantidade({input:amount,menos:byId('amount-minus'),mais:byId('amount-plus'),minimo:MINIMO,passo:500,aoMudar:()=>refresh()});
function refresh(){
 const option=format.selectedOptions[0],{width,height,rate}=option.dataset;
 frame.style.width=(width/ESCALA_LARGURA*100)+'%';
 frame.style.height=(height/ESCALA_ALTURA*100)+'%';
 contornos.forEach((c,i)=>c.hidden=i===format.selectedIndex);
 byId('dim-w').textContent=width+' cm';byId('dim-h').textContent=height+' cm';
 byId('dimensions').textContent=option.text;
 byId('rate').textContent=money.format(rate)+' por milheiro';
 const count=quantidade.valor();
 const valid=Number.isInteger(count)&&count>=MINIMO&&Number.isSafeInteger(count*rate*100);
 amount.setAttribute('aria-invalid',String(!valid));
 byId('minimum').textContent=valid?'Pedido mínimo de 1.000 unidades.':quantidade.aviso();
 const total=valid?money.format(Math.round(count*rate/10)/100):'—';
 byId('total').textContent=total;
 const adicionar=document.getElementById("budget-add");
 adicionar.disabled=!valid;
 adicionar.onclick=()=>adicionarAoOrcamento({nome:"Rótulo em couchê · "+option.text, qtd:count, minimo:MINIMO, centavos:Number(rate)*100, base:1000}, adicionar);
 const msg=valid?'Olá! Gostaria de um orçamento para '+count.toLocaleString('pt-BR')+' rótulos em papel couchê de '+option.text+', a '+money.format(rate)+' por milheiro. A estimativa é de '+total+'. Podem confirmar o valor e o prazo?':'Informe uma quantidade inteira a partir de 1.000.';
 byId('message').textContent=msg;
 for(const id of ['order-link','dock-go']){const link=byId(id);link.setAttribute('aria-disabled',String(!valid));if(valid)link.href=linkOrcamento(msg);else link.removeAttribute('href')}
 byId('dock-info').textContent=option.text+' · '+(valid?count.toLocaleString('pt-BR'):'—')+' un.';byId('dock-total').textContent=total;
}
format.onchange=refresh;
let activeUrl=null,revision=0;
function restore(){
 revision++;art.src=byId('brand').src;sheet.classList.remove('custom');byId('reset').hidden=true;byId('file-label').textContent='Ver com minha arte';
 if(activeUrl)URL.revokeObjectURL(activeUrl);activeUrl=null;
}
restore();refresh();
byId('reset').onclick=()=>{restore();byId('feedback').textContent='Logo Marçal restaurada.'};
file.onchange=async()=>{
 const selected=file.files[0];if(!selected)return;
 file.value='';const request=++revision;
 const erro=erroArquivoLogo(selected);   // confere tipo e tamanho antes de abrir o arquivo
 if(erro){byId('feedback').textContent=erro;return}
 const url=URL.createObjectURL(selected);
 try{
  const img=new Image();img.src=url;await img.decode();
  if(request!==revision)return;
  const previous=activeUrl;art.src=url;activeUrl=url;if(previous)URL.revokeObjectURL(previous);
  sheet.classList.add('custom');byId('reset').hidden=false;byId('file-label').textContent='Trocar minha arte';byId('feedback').textContent='Sua arte está na prévia. O arquivo fica no seu navegador.';
 }catch{if(request===revision)byId('feedback').textContent='Não foi possível abrir a imagem. Tente outro arquivo.'}
 finally{if(activeUrl!==url)URL.revokeObjectURL(url)}
};
unidade.addEventListener('change', refresh);
