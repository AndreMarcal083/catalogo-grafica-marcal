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

function montarSeletorSacolas(selecao, modelos) {
  const grupos = el('bag-groups');
  const linhas = el('bag-models');
  const ultimaEscolha = new Map();

  function escolher(codigo) {
    selecao.value = codigo;
    selecao.dispatchEvent(new Event('change'));
  }

  function mostrarGrupo(prefixo, codigos, atual) {
    ultimaEscolha.set(prefixo, atual);
    for (const botao of grupos.children) {
      botao.setAttribute('aria-pressed', String(botao.value === prefixo));
    }
    linhas.replaceChildren();
    for (const codigo of codigos) {
      const modelo = modelos[codigo];
      const linha = document.createElement('label');
      linha.className = 'bag-row';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'modelo-sacola';
      radio.value = codigo;
      radio.checked = codigo === atual;
      radio.onchange = () => {
        ultimaEscolha.set(prefixo, codigo);
        escolher(codigo);
      };
      const identificador = document.createElement('span');
      identificador.append(radio, codigo);
      const dimensoes = document.createElement('span');
      dimensoes.textContent = medidas(modelo);
      const formato = document.createElement('span');
      formato.textContent = modelo.format;
      linha.append(identificador, dimensoes, formato);
      linhas.append(linha);
    }
  }

  for (const [prefixo, nome] of [['PP', 'Pequenas'], ['M', 'Médias'], ['G', 'Grandes']]) {
    const codigos = Object.keys(modelos).filter(codigo => codigo.startsWith(prefixo));
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.value = prefixo;
    botao.setAttribute('aria-label', nome + ', ' + codigos.length + ' modelos');
    botao.setAttribute('aria-pressed', 'false');
    const longo = document.createElement('span');
    longo.className = 'bag-long';
    longo.textContent = nome;
    const curto = document.createElement('span');
    curto.className = 'bag-short';
    curto.textContent = prefixo;
    botao.append(longo, curto, ' · ' + codigos.length);
    botao.onclick = () => {
      const codigo = ultimaEscolha.get(prefixo) || codigos[0];
      mostrarGrupo(prefixo, codigos, codigo);
      escolher(codigo);
    };
    grupos.append(botao);
    if (codigos.includes(selecao.value)) mostrarGrupo(prefixo, codigos, selecao.value);
  }
}
