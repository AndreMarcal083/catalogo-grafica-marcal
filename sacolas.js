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
const select = el('model');
for (const group of ['PP', 'M', 'G']) {
 const section = document.createElement('optgroup');
 section.label = 'Tamanho ' + group;
 for (const [code, bag] of Object.entries(modelos)) {
  if (!code.startsWith(group)) continue;
  const measures = [bag.h, bag.w, bag.d].map(cm).join(' × ');
  section.append(new Option(code + ' · ' + bag.format + ' · ' + measures, code));
 }
 select.append(section);
}
select.value = model;
select.onchange = () => { model = select.value; update(); };
let customerLogo = null;
let selection = 0;
const picker = el('logo-file');
el('choose-logo').onclick = () => picker.click();
picker.onchange = async () => {
 const file = picker.files[0];
 if (!file) return;
 const current = ++selection;
 picker.value = '';
 const status = el('logo-status');
 if (!['image/jpeg','image/png'].includes(file.type) && (file.type || !/\.(jpe?g|png)$/i.test(file.name))) {
   status.textContent = 'Escolha uma imagem em PNG ou JPG.';
   return;
 }
 const url = URL.createObjectURL(file);
 try {
   const image = new Image();
   image.src = url;
   await image.decode();
   if (selection !== current) return;
   customerLogo = image;
   el('choose-logo').textContent = 'Trocar minha logo';
   el('restore-logo').hidden = false;
   status.textContent = 'Sua logo está na sacola.';
   update();
 } catch {
   if (selection === current) status.textContent = 'Não foi possível abrir a imagem. Tente outro PNG ou JPG.';
 } finally {
   URL.revokeObjectURL(url);
 }
};
el('restore-logo').onclick = () => {
 selection++;
 customerLogo = null;
 el('choose-logo').textContent = 'Ver com minha logo';
 el('restore-logo').hidden = true;
 el('logo-status').textContent = 'Logo Marçal restaurada.';
 update();
};
function draw({h,w,d}){
 const cv=el('bag'),c=cv.getContext('2d');c.clearRect(0,0,720,520);
 const W=w*8,H=h*8,D=d*5.2,X=(720-W-D)/2,Y=414,T=Y-H,S=D*.48;
 function shape(points,fill){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
 const grip=Math.min(94,W*.48);
 function handle(x,y){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x,y-grip*.94,x+grip,y-grip*.94,x+grip,y);c.strokeStyle='#484440';c.lineWidth=7;c.stroke()}
 function line(x,y,x2,y2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle='#50695e';c.lineWidth=1.2;c.stroke()}
 c.save();c.filter='blur(11px)';c.fillStyle='#969992';c.beginPath();c.ellipse(367,Y-5,W*.61,12,0,0,Math.PI*2);c.fill();c.restore();
 handle(X+D+W/2-grip/2,T-S);shape([[X,T],[X+D,T-S],[X+D+W,T-S],[X+W,T]],'#88847d');shape([[X+W,T],[X+D+W,T-S],[X+D+W,Y-S],[X+W,Y]],'#c7c2b7');shape([[X+W+D*.52,T-S*.52],[X+W+D,Y-S],[X+W+D*.52,Y-S*.52-14]],'#ada89d');
 const face=c.createLinearGradient(X,T,X+W,Y);face.addColorStop(0,'#fffefa');face.addColorStop(1,'#e5e1d8');
 shape([[X,T],[X+W,T],[X+W,Y],[X,Y]],face);
 const logo=customerLogo || el('brand');
 if(logo.complete && logo.naturalWidth){
   const scale=Math.min(W*.54/logo.naturalWidth,H*.48/logo.naturalHeight);
   const width=scale*logo.naturalWidth,height=scale*logo.naturalHeight;
   c.save();c.globalCompositeOperation='multiply';c.drawImage(logo,X+(W-width)/2,T+(H-height)*.55,width,height);c.restore();
 }
 handle(X+W/2-grip/2,T+12);
 c.font='19px system-ui';c.fillStyle='#2b443b';line(X-12,T,X-12,Y);c.textAlign='right';c.fillText(cm(h)+' cm',X-20,(T+Y)/2);line(X,Y+15,X+W,Y+15);c.textAlign='center';c.fillText(cm(w)+' cm',X+W/2,Y+42);line(X+W+8,Y+11,X+W+D+8,Y-S+11);c.textAlign='left';c.fillText(cm(d)+' cm',X+W+D+12,Y-S+17);
}
function update(){
 const b=modelos[model],dimensions=[b.h,b.w,b.d].map(cm).join(' × ')+' cm';
 draw(b);el('bag').setAttribute('aria-label',model+' com altura, comprimento e largura de '+dimensions);el('caption').textContent=model+' · '+b.format;el('dims').textContent=dimensions;

 const q=el('qty').valueAsNumber,u=b.prices[el('paper').selectedIndex]+30*el('ink').selectedIndex,valid=q>=Number(el('qty').min)&&Number.isSafeInteger(q*u)&&Number.isInteger(q);
 el('qty').setAttribute('aria-invalid', String(!valid));
 el('qty-help').textContent=valid?'Pedido mínimo de 300 sacolas.':'Digite uma quantidade inteira a partir de 300 sacolas.';
 el('preco-unitario').textContent=brl(u)+' por unidade';el('total').textContent=valid?brl(q*u):'—';
 const message=valid?'Olá! Gostaria de um orçamento para '+q+' sacolas '+model+' ('+dimensions+'), em papel '+el('paper').value+', com impressão '+el('ink').value.toLowerCase()+'. A estimativa foi de '+brl(q*u)+'. Podem confirmar o valor e o prazo?':'Informe uma quantidade inteira a partir de 300 sacolas.';
 el('msg').textContent=message;el('wa').setAttribute('aria-disabled',String(!valid));if(valid)el('wa').href=linkOrcamento(message);else el('wa').removeAttribute('href');
}
el('brand').addEventListener('load',update);
const quantity = el('qty');
const minimum = Number(quantity.min);
function confirmQuantity() {
 const n = quantity.valueAsNumber;
 if (!Number.isFinite(n) || n < minimum) quantity.value = String(minimum);
 update();
}
quantity.addEventListener('change', confirmQuantity);
quantity.addEventListener('blur', confirmQuantity);
quantity.addEventListener('keydown', event => {
 if (event.key === 'Enter' || (event.key === 'ArrowDown' && !(quantity.valueAsNumber > minimum))) {
   event.preventDefault();
   confirmQuantity();
 }
});
quantity.addEventListener('paste', event => {
 const pasted = event.clipboardData.getData('text').trim();
 if (pasted && Number(pasted) < minimum) {
   event.preventDefault();
   quantity.value = String(minimum);
   confirmQuantity();
 }
});
for(const id of ['paper','ink','qty'])el(id).oninput=update;update();
document.getElementById('unit').addEventListener('change', update);
