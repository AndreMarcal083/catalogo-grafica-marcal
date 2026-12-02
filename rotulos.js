const byId=id=>document.getElementById(id);
const format=byId('format'),amount=byId('amount'),art=byId('art'),sheet=byId('sheet'),file=byId('file');
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
function refresh(){
 const option=format.selectedOptions[0],{width,height,rate}=option.dataset;
 sheet.style.width=(width/40*100)+'%';
 sheet.style.height=(height/23*100)+'%';
 byId('dimensions').textContent=option.text;
 byId('rate').textContent=money.format(rate)+' por milheiro';
 const count=amount.valueAsNumber;
 const valid=Number.isInteger(count)&&count>=1000&&Number.isSafeInteger(count*rate*100);
 const total=valid?money.format(Math.round(count*rate/10)/100):'—';
 byId('total').textContent=total;
 const msg=valid?'Olá! Gostaria de um orçamento para '+count.toLocaleString('pt-BR')+' rótulos em papel couchê de '+option.text+', a '+money.format(rate)+' por milheiro. A estimativa é de '+total+'. Podem confirmar o valor e o prazo?':'Informe uma quantidade inteira a partir de 1.000.';
 byId('message').textContent=msg;
 const link=byId('order-link');link.setAttribute('aria-disabled',String(!valid));
 if(valid)link.href=linkOrcamento(msg);else link.removeAttribute('href');
}
format.onchange=amount.oninput=refresh;
function confirmAmount(){if(!Number.isFinite(amount.valueAsNumber)||amount.valueAsNumber<1000)amount.value=1000;refresh()}
amount.onblur=confirmAmount;amount.onkeydown=e=>{if(e.key==='Enter')confirmAmount()};
let activeUrl=null,revision=0;
function restore(){
 revision++;art.src=byId('brand').src;sheet.classList.remove('custom');byId('reset').hidden=true;
 if(activeUrl)URL.revokeObjectURL(activeUrl);activeUrl=null;
}
restore();refresh();
byId('reset').onclick=()=>{restore();byId('feedback').textContent='Logo Marçal restaurada.'};
file.onchange=async()=>{
 const selected=file.files[0];if(!selected)return;
 file.value='';const request=++revision;
 if(!['image/png','image/jpeg'].includes(selected.type)){byId('feedback').textContent='Escolha uma imagem PNG ou JPG.';return}
 const url=URL.createObjectURL(selected);
 try{
  const img=new Image();img.src=url;await img.decode();
  if(request!==revision)return;
  const previous=activeUrl;art.src=url;activeUrl=url;if(previous)URL.revokeObjectURL(previous);
  sheet.classList.add('custom');byId('reset').hidden=false;byId('feedback').textContent='Sua arte está na prévia. O arquivo fica no seu navegador.';
 }catch{if(request===revision)byId('feedback').textContent='Não foi possível abrir a imagem. Tente outro arquivo.'}
 finally{if(activeUrl!==url)URL.revokeObjectURL(url)}
};
document.getElementById('unit').addEventListener('change', refresh);
