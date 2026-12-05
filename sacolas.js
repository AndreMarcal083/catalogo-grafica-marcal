const el=id=>document.getElementById(id);
const modelos={
 "PP1": {
  "h": 10.0,
  "w": 10.0,
  "d": 4.0,
  "format": "Quadrada",
  "prices": [
   150,
   180,
   210
  ]
 },
 "PP2": {
  "h": 15.0,
  "w": 12.0,
  "d": 4.5,
  "format": "Vertical",
  "prices": [
   170,
   200,
   230
  ]
 },
 "PP3": {
  "h": 15.0,
  "w": 14.0,
  "d": 8.0,
  "format": "Vertical",
  "prices": [
   180,
   210,
   240
  ]
 },
 "PP4": {
  "h": 15.0,
  "w": 20.0,
  "d": 12.0,
  "format": "Horizontal",
  "prices": [
   230,
   260,
   290
  ]
 },
 "PP5": {
  "h": 25.0,
  "w": 15.5,
  "d": 7.0,
  "format": "Vertical",
  "prices": [
   210,
   240,
   270
  ]
 },
 "PP6": {
  "h": 17.5,
  "w": 21.0,
  "d": 7.0,
  "format": "Horizontal",
  "prices": [
   230,
   260,
   290
  ]
 },
 "PP7": {
  "h": 21.0,
  "w": 28.0,
  "d": 8.0,
  "format": "Horizontal",
  "prices": [
   250,
   280,
   310
  ]
 },
 "PP8": {
  "h": 24.0,
  "w": 21.0,
  "d": 8.0,
  "format": "Vertical",
  "prices": [
   230,
   260,
   290
  ]
 },
 "PP9": {
  "h": 28.0,
  "w": 21.0,
  "d": 8.0,
  "format": "Vertical",
  "prices": [
   250,
   280,
   310
  ]
 },
 "M1": {
  "h": 23.0,
  "w": 36.0,
  "d": 9.0,
  "format": "Horizontal",
  "prices": [
   300,
   330,
   360
  ]
 },
 "M2": {
  "h": 24.5,
  "w": 36.0,
  "d": 9.0,
  "format": "Horizontal",
  "prices": [
   300,
   330,
   360
  ]
 },
 "M3": {
  "h": 25.0,
  "w": 30.0,
  "d": 9.0,
  "format": "Horizontal",
  "prices": [
   300,
   330,
   360
  ]
 },
 "M4": {
  "h": 32.0,
  "w": 22.0,
  "d": 8.0,
  "format": "Vertical",
  "prices": [
   300,
   330,
   360
  ]
 },
 "G1": {
  "h": 26.0,
  "w": 25.0,
  "d": 18.5,
  "format": "Vertical",
  "prices": [
   380,
   410,
   440
  ]
 },
 "G2": {
  "h": 28.0,
  "w": 40.0,
  "d": 11.0,
  "format": "Horizontal",
  "prices": [
   380,
   410,
   440
  ]
 },
 "G3": {
  "h": 34.0,
  "w": 34.0,
  "d": 15.0,
  "format": "Quadrada",
  "prices": [
   380,
   410,
   440
  ]
 },
 "G4": {
  "h": 35.0,
  "w": 47.5,
  "d": 14.0,
  "format": "Horizontal",
  "prices": [
   430,
   460,
   440
  ]
 },
 "G5": {
  "h": 40.0,
  "w": 28.0,
  "d": 12.0,
  "format": "Vertical",
  "prices": [
   380,
   410,
   440
  ]
 },
 "G6": {
  "h": 28.0,
  "w": 37.5,
  "d": 15.0,
  "format": "Horizontal",
  "prices": [
   380,
   410,
   440
  ]
 }
};
let model='M2';
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const cm=n=>n.toLocaleString('pt-BR');
const MINIMO=300;
const select = el('model');
for (const group of ['PP', 'M', 'G']) {
 const section = document.createElement('optgroup');
 section.label = 'Tamanho ' + group;
 for (const [code, bag] of Object.entries(modelos)) {
  if (!code.startsWith(group)) continue;
  const measures = [bag.h, bag.w, bag.d].map(cm).join(' × ');
  section.append(new Option(code + ' · ' + measures + ' cm · ' + bag.format, code));
 }
 select.append(section);
}
select.value = model;
select.onchange = () => { model = select.value; update(); };
function trocarModelo(passo) {
 const codigos = Object.keys(modelos);
 const proximo = (codigos.indexOf(model) + passo + codigos.length) % codigos.length;
 model = codigos[proximo]; select.value = model; update();
}
el('prev-model').onclick = () => trocarModelo(-1);
el('next-model').onclick = () => trocarModelo(1);

/* ---------- logo do cliente (prévia local, com limite de tamanho) ---------- */
let customerLogo = null;
let selection = 0;
const picker = el('logo-file');
const logoStatus = el('logo-status');
el('logo-limit').textContent = TEXTO_LIMITE_LOGO;
el('choose-logo').onclick = () => picker.click();
picker.onchange = async () => {
 const file = picker.files[0];
 if (!file) return;
 const current = ++selection;
 picker.value = '';
 const erro = erroArquivoLogo(file);   // confere tipo e tamanho antes de abrir o arquivo
 if (erro) { logoStatus.textContent = erro; return; }
 const url = URL.createObjectURL(file);
 try {
   const image = new Image();
   image.src = url;
   await image.decode();
   if (selection !== current) return;
   customerLogo = image;
   el('choose-logo').textContent = 'Trocar minha logo';
   el('restore-logo').hidden = false;
   logoStatus.textContent = 'Sua logo está na sacola.';
   update();
 } catch {
   if (selection === current) logoStatus.textContent = 'Não foi possível abrir a imagem. Tente outro PNG ou JPG.';
 } finally {
   URL.revokeObjectURL(url);
 }
};
el('restore-logo').onclick = () => {
 selection++;
 customerLogo = null;
 el('choose-logo').textContent = 'Ver com minha logo';
 el('restore-logo').hidden = true;
 logoStatus.textContent = 'Logo Marçal restaurada.';
 update();
};

/* ---------- desenho: mesma escala para todos os modelos ---------- */
function draw({h,w,d}){
 const cv=el('bag'),c=cv.getContext('2d');
 const ratio=Math.min(window.devicePixelRatio||1,2);
 if(cv.width!==720*ratio){cv.width=720*ratio;cv.height=520*ratio}
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,720,520);
 const unitsPerPx=720/(cv.getBoundingClientRect().width||720);   // mantém as cotas legíveis no celular
 const fs=Math.max(15,13*unitsPerPx);
 const W=w*8,H=h*8,D=d*5.2,S=D*.48,grip=Math.min(94,W*.48);
 const X=(720-W-D)/2,Y=Math.min(452,Math.max(414,H+S+grip*.72+16)),T=Y-H;
 function shape(points,fill){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
 function handle(x,y,color){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x,y-grip*.94,x+grip,y-grip*.94,x+grip,y);c.strokeStyle=color;c.lineWidth=7;c.lineCap='round';c.stroke()}
 function line(x,y,x2,y2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle='#50695e';c.lineWidth=1.2;c.stroke()}
 // sombra no chão (gradiente: funciona também no Safari)
 c.save();c.translate((X+D+W/2+X+W/2)/2+4,Y-2);c.scale(1,12/(W*.62));
 const sombra=c.createRadialGradient(0,0,0,0,0,W*.62+D*.4);sombra.addColorStop(0,'rgba(60,64,58,.42)');sombra.addColorStop(.65,'rgba(60,64,58,.16)');sombra.addColorStop(1,'rgba(60,64,58,0)');
 c.fillStyle=sombra;c.beginPath();c.arc(0,0,W*.62+D*.4,0,Math.PI*2);c.fill();c.restore();
 // alça de trás e abertura (interior com profundidade)
 handle(X+D+W/2-grip/2,T-S,'#6b6762');
 const dentro=c.createLinearGradient(0,T-S,0,T);dentro.addColorStop(0,'#8a867e');dentro.addColorStop(1,'#5f5b55');
 shape([[X,T],[X+D,T-S],[X+D+W,T-S],[X+W,T]],dentro);
 // lateral com volume: degradê e dobra central
 const lado=c.createLinearGradient(X+W,0,X+W+D,0);lado.addColorStop(0,'#d3cec3');lado.addColorStop(1,'#b6b1a5');
 shape([[X+W,T],[X+D+W,T-S],[X+D+W,Y-S],[X+W,Y]],lado);
 shape([[X+W,T],[X+W+D,T-S],[X+W+D/2,T+Math.min(H*.42,D*1.15+18)-S/2]],'#a7a296');
 c.beginPath();c.moveTo(X+W,T);c.lineTo(X+W+D/2,T+Math.min(H*.42,D*1.15+18)-S/2);c.lineTo(X+W+D,T-S);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.3;c.stroke();
 c.beginPath();c.moveTo(X+W+D/2,T+Math.min(H*.42,D*1.15+18)-S/2);c.lineTo(X+W+D/2,Y-S/2);c.strokeStyle='rgba(60,60,52,.28)';c.lineWidth=1.3;c.stroke();
 // frente
 const face=c.createLinearGradient(X,T,X+W,Y);face.addColorStop(0,'#fffefa');face.addColorStop(1,'#e5e1d8');
 shape([[X,T],[X+W,T],[X+W,Y],[X,Y]],face);
 const base=c.createLinearGradient(0,Y-H*.22,0,Y);base.addColorStop(0,'rgba(90,88,78,0)');base.addColorStop(1,'rgba(90,88,78,.14)');
 c.fillStyle=base;c.fillRect(X,Y-H*.22,W,H*.22);
 c.strokeStyle='rgba(95,92,82,.45)';c.lineWidth=1;c.strokeRect(X+.5,T+.5,W-1,H-1);
 c.beginPath();c.moveTo(X,T+1.5);c.lineTo(X+W,T+1.5);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=2.5;c.stroke();
 const logo=customerLogo || el('brand');
 if(logo.complete && logo.naturalWidth){
   const scale=Math.min(W*.54/logo.naturalWidth,H*.48/logo.naturalHeight);
   const width=scale*logo.naturalWidth,height=scale*logo.naturalHeight;
   c.save();c.globalCompositeOperation='multiply';c.drawImage(logo,X+(W-width)/2,T+(H-height)*.55,width,height);c.restore();
 }
 handle(X+W/2-grip/2,T+12,'#484440');
 // cotas
 c.font=fs+'px system-ui';c.fillStyle='#2b443b';
 line(X-12,T,X-12,Y);c.textAlign='right';c.textBaseline='middle';c.fillText(cm(h)+' cm',X-20,(T+Y)/2);
 line(X,Y+15,X+W,Y+15);c.textAlign='center';c.textBaseline='top';c.fillText(cm(w)+' cm',X+W/2,Y+22);
 line(X+W+8,Y+11,X+W+D+8,Y-S+11);c.textAlign='left';c.textBaseline='middle';c.fillText(cm(d)+' cm',X+W+D+14,Y-S+14);
}

/* ---------- orçamento ---------- */
const quantity = el('qty');
const quantidade = prepararQuantidade({input:quantity,menos:el('qty-minus'),mais:el('qty-plus'),minimo:MINIMO,passo:50,aoMudar:()=>update()});
function update(){
 const b=modelos[model],dimensions=[b.h,b.w,b.d].map(cm).join(' × ')+' cm';
 draw(b);el('bag').setAttribute('aria-label',model+' com altura, comprimento e largura de '+dimensions);el('caption').textContent=model+' · '+b.format;el('dims').textContent=dimensions;

 const q=quantidade.valor(),u=b.prices[el('paper').selectedIndex]+30*el('ink').selectedIndex,valid=Number.isInteger(q)&&q>=MINIMO&&Number.isSafeInteger(q*u);
 quantity.setAttribute('aria-invalid', String(!valid));
 el('qty-help').textContent=valid?'Pedido mínimo de 300 sacolas por tamanho.':quantidade.aviso();
 el('preco-unitario').textContent=brl(u)+' por unidade';el('total').textContent=valid?brl(q*u):'—';
 const adicionar=document.getElementById("budget-add");
 adicionar.disabled=!valid;
 adicionar.onclick=()=>adicionarAoOrcamento({nome: "Sacola "+model+" · "+dimensions+" · "+el("paper").value+" · "+el("ink").value, qtd:q, minimo:MINIMO, centavos:u, base:1}, adicionar);
 const message=valid?'Olá! Gostaria de um orçamento para '+q+' sacolas '+model+' ('+dimensions+'), em papel '+el('paper').value+', com impressão '+el('ink').value.toLowerCase()+'. A estimativa foi de '+brl(q*u)+'. Podem confirmar o valor e o prazo?':'Informe uma quantidade inteira a partir de 300 sacolas por tamanho.';
 el('msg').textContent=message;
 for(const id of ['wa','dock-go']){const a=el(id);a.setAttribute('aria-disabled',String(!valid));if(valid)a.href=linkOrcamento(message);else a.removeAttribute('href')}
 el('dock-info').textContent=model+' · '+(valid?q.toLocaleString('pt-BR'):'—')+' un.';el('dock-total').textContent=valid?brl(q*u):'—';
}
el('brand').addEventListener('load',update);
window.addEventListener('resize',update);
for(const id of ['paper','ink'])el(id).oninput=update;
unidade.addEventListener('change', update);
update();
