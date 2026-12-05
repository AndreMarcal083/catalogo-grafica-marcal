const chaveOrcamento = 'marcal-orcamento-v1';
const moedaOrcamento = centavos => (centavos / 100).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const subtotal = item => Math.round(item.qtd * item.centavos / item.base);
function quantidadePermitida(qtd, minimo) {
  return Number.isInteger(qtd) && qtd >= minimo && qtd <= 9999999;
}

function lerItens() {
  try {
    const dados = JSON.parse(sessionStorage.getItem(chaveOrcamento) || '[]');
    return dados.filter(i => i && typeof i.nome === 'string' && [30,300,100,1000].includes(i.minimo)
      && quantidadePermitida(i.qtd, i.minimo === 300 ? 30 : i.minimo) && Number.isSafeInteger(i.centavos) && i.centavos > 0 && [1,1000].includes(i.base))
      .map(i => i.minimo === 30 ? {...i, minimo:300} : i);
  } catch { return []; }
}

const itensOrcamento = lerItens();
function mostrarContagem() {
  document.querySelector('[data-budget-count]').textContent = 'Meu orçamento (' + itensOrcamento.length + ')';
}
function salvarItens() {
  sessionStorage.setItem(chaveOrcamento, JSON.stringify(itensOrcamento));
  mostrarContagem();
}
function adicionarAoOrcamento(item, botao) {
  const aviso = botao.nextElementSibling;
  const anterior = itensOrcamento.find(i => i.nome === item.nome);
  const novaQtd = item.qtd + (anterior?.qtd || 0);
  if (!quantidadePermitida(item.qtd,item.minimo) || !quantidadePermitida(novaQtd,item.minimo)) {
    aviso.textContent = 'Confira a quantidade deste item.';
    return;
  }
  if (anterior) anterior.qtd = novaQtd;
  else itensOrcamento.push(item);
  try { salvarItens(); }
  catch {
    if (anterior) anterior.qtd -= item.qtd;
    else itensOrcamento.pop();
    aviso.textContent = 'O navegador bloqueou o armazenamento. Use o orçamento direto pelo WhatsApp.';
    return;
  }
  const link = document.createElement('a');
  link.href = 'orcamento.html';
  link.textContent = 'Ver orçamento';
  aviso.replaceChildren('Item adicionado. ', link);
}
mostrarContagem();
for (const botao of document.querySelectorAll('[data-pad]')) {
  botao.onclick = () => adicionarAoOrcamento({
    nome:botao.closest('section').querySelector('h2').textContent,
    qtd:100, minimo:100, centavos:Number(botao.dataset.pad), base:1
  }, botao);
}

const linhas = document.getElementById('budget-lines');
function atualizarResumo() {
  const valido = itensOrcamento.length && !linhas.querySelector(':invalid');
  const total = itensOrcamento.reduce((soma,i) => soma + subtotal(i),0);
  const envio = document.getElementById('budget-send');
  document.getElementById('budget-total').textContent = valido ? moedaOrcamento(total) : '—';
  envio.setAttribute('aria-disabled', String(!valido));
  if (!valido) { envio.removeAttribute('href'); return; }
  const mensagem = itensOrcamento.map(i => i.qtd.toLocaleString('pt-BR')+' × '+i.nome+' — '+moedaOrcamento(subtotal(i)));
  envio.href = linkOrcamento(['Olá! Gostaria de um orçamento:', ...mensagem, 'Total estimado: '+moedaOrcamento(total), 'Podem confirmar o valor e o prazo?'].join('\n'));
}
function renderizarOrcamento() {
  linhas.replaceChildren();
  document.getElementById('budget-summary').hidden = !itensOrcamento.length;
  if (!itensOrcamento.length) linhas.textContent = 'Seu orçamento está vazio.';
  for (const item of itensOrcamento) {
    const linha = document.createElement('section');
    linha.className = 'budget-row';
    linha.innerHTML = '<h2></h2><label>Quantidade <input type="number" required step="1" max="9999999"></label><small></small><strong></strong><button type="button">Remover</button>';
    linha.querySelector('h2').textContent = item.nome;
    const campo = linha.querySelector('input');
    campo.min = item.minimo;
    campo.value = item.qtd;
    linha.querySelector('small').textContent = 'Mínimo de '+item.minimo.toLocaleString('pt-BR')+' unidades';
    const valor = linha.querySelector('strong');
    valor.textContent = campo.validity.valid ? moedaOrcamento(subtotal(item)) : "—";
    campo.oninput = () => {
      if (campo.validity.valid) {
        item.qtd = campo.valueAsNumber;
        salvarItens();
        valor.textContent = moedaOrcamento(subtotal(item));
      } else valor.textContent = '—';
      atualizarResumo();
    };
    linha.querySelector('button').onclick = () => {
      itensOrcamento.splice(itensOrcamento.indexOf(item),1);
      salvarItens();
      renderizarOrcamento();
    };
    linhas.append(linha);
  }
  atualizarResumo();
}
if (linhas) {
  renderizarOrcamento();
  unidade.addEventListener('change', atualizarResumo);
}
window.addEventListener('pageshow', evento => {
  if (!evento.persisted) return;
  itensOrcamento.splice(0,itensOrcamento.length,...lerItens());
  mostrarContagem();
  if (linhas) renderizarOrcamento();
});
