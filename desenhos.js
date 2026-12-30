// Prancha de impressão. Todas as cotas são em centímetros.
let sequencia = 0;
const numero = n => n.toLocaleString('pt-BR');
const medidas = m => (m.d ? [m.h,m.w,m.d] : [m.w,m.h]).map(numero).join(' × ')+' cm';

function ilustrar(alvo, tipo, m, logo = 'logo-marcal.png', capa = false) {
  const {w,h,d} = m;
  const cor = {sacolas:'#38b6e9',rotulos:'#fa589c',taloes:'#ffd330'}[tipo];
  const marca = (x,y,W,H) => `<image href="${logo}" x="${x}" y="${y}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet"/>`;
  const linha = (path,fill='none',peso=2) => `<path d="${path}" fill="${fill}" stroke-width="${peso}"/>`;
  const cota = (x,y,len,n,angulo=0) => `<g transform="translate(${x} ${y}) rotate(${angulo})">
    ${linha('M0 -5v10M0 0h'+len+'m0 -5v10','none',1.4)}
    <text x="${len/2}" y="-6" text-anchor="middle" stroke="none" fill="#161928" font-family="Arial" font-size="17" font-weight="bold">${numero(n)} cm</text></g>`;
  let arte;
  if (d) {
    const escala = Math.min(10, 232/(w+d*.65), 137/(h+d*.25));
    const W=w*escala,H=h*escala,D=d*escala*.65,S=D*.42;
    const alca = (x,y) => {
      const r=Math.min(W*.23,31);
      const path=`M${x-r} ${y}c-2 ${-r*1.85} ${r*2+3} ${-r*1.85} ${r*2} 0`;
      return linha(path,'none',6)+`<g stroke="white">${linha(path,'none',2)}</g>`;
    };
    arte=`<g transform="translate(${(360-W-D)/2} ${(260-H+S)/2+7})">
      ${alca(W/2+D,-S)}
      ${linha(`M0 0L${D} ${-S}h${W}L${W} 0Z`, '#677887')}
      <g transform="translate(${W} 0)">
      ${linha(`M0 0l${D} ${-S}v${H}L0 ${H}Z`,cor)}
      ${linha(`M0 0L${D/2} ${D*.72}L${D} ${-S}M${D/2} ${D*.72}V${H-D*.85}L0 ${H}l${D} ${-S}L${D/2} ${H-D*.85}`,'url(#hachura)',1.4)}
      </g>
      ${linha(`M0 0Q${W/2} 2 ${W} 0l1 ${H}H0Z`,'white',2.6)}
      ${linha(`M3 -3L2 ${H+3}M-3 ${H-4}h${W+6}`,'none',.85)}
      ${marca(W*.16,H*.26,W*.68,H*.55)}
      ${alca(W/2,8)}
      ${cota(-11,H,H,h,-90)}${cota(0,H+25,W,w)}
      <path d="M${W+4} ${H+3}l${D} ${-S}h13" fill="none"/>
      <text x="${W+D+2}" y="${H-S-6}" font-size="16" stroke="none" fill="#151827">${numero(d)} cm</text>
    </g>`;
  } else if(tipo==='rotulos') {
    const W=w*7.8,H=h*7.8;
    arte=`<g transform="translate(${180-W/2} ${120-H/2})">
      <rect width="${W}" height="${H}" fill="white" stroke-width="2.5"/>
      ${[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>linha(`M${x-8} ${y}h16m-8 -8v16`,'none',1)).join('')}
      ${capa?linha('M1 1h24l-16 78H1Z',cor)+linha('M159 1h-9l-15 78h24Z','url(#hachura)'):''}
      ${marca(W*.2,H*.13,W*.6,H*.74)}
      ${cota(0,H+28,W,w)}${cota(-10,H,H,h,-90)}
    </g>`;
  } else {
    const H=h*12;
    arte=`<g transform="translate(70 ${111-H/2}) skewX(-10)">
      ${[15,12,9,6,3,0].map(y=>linha(`M0 ${y}h240v${H}H0Z`,y?'#fff2bf':'white',y?1:2.4)).join('')}
      <rect width="31" height="${H}" fill="${cor}"/>
      ${linha(`M7 12h16M7 ${H-12}h16`,'none',4)}
      <path d="M38 0v${H}" stroke-dasharray="4 3" stroke-width="2"/>
      <text x="50" y="20" font-size="13" stroke="none" font-weight="bold">PEDIDO</text>
      <text x="171" y="20" font-size="12" stroke="none" fill="#ac174d">Nº 0001</text>
      ${linha('M50 30h178v9H50Z',cor,1)}
      ${linha(`M177 30V${H-10}M204 30V${H-10}`,'none',1)}
      ${Array.from({length:h===7?3:5},(_,i)=>linha('M50 '+(50+i*12)+'h178','none',1)).join('')}
      ${linha(`M210 ${H}q10 -3 30 -23q-4 18 -10 23Z`,'url(#hachura)')}
      ${cota(0,H+41,240,w)}${cota(-11,H,H,h,-90)}
    </g>`;
  }
  const padrao = "hachura-"+ (++sequencia);
  alvo.innerHTML=`<svg viewBox="${capa?'26 6 308 229':'0 0 360 240'}" role="img" aria-label="${tipo} · ${medidas(m)}" stroke="#151827" stroke-linejoin="round" stroke-linecap="round">
    <defs><pattern id="${padrao}" patternUnits="userSpaceOnUse" width="5" height="5"><path d="M0 5L5 0" stroke-width=".9"/></pattern></defs>
    <g transform="rotate(${capa?-6:0} 180 120)">${arte.replaceAll("#hachura","#"+padrao)}</g></svg>`;
}
