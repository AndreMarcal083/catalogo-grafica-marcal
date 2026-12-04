const unidade = document.getElementById('unit');

/* ---------- Unidade de atendimento (João Pessoa ou Tabira) ---------- */
function linkOrcamento(mensagem) {
  const url = new URL('https://wa.me/' + unidade.value);
  if (mensagem) url.searchParams.set('text', mensagem);
  return url.href;
}

function nomeUnidade() {
  return unidade.selectedOptions[0].text;
}

const seletorMovel = document.getElementById('dock-unit');
if (seletorMovel) {
  seletorMovel.addEventListener('change', () => {
    unidade.value = seletorMovel.value;
    unidade.dispatchEvent(new Event('change'));
  });
}

function atualizarContatos() {
  if (seletorMovel) seletorMovel.value = unidade.value;
  for (const contato of document.querySelectorAll('[data-unit-link]')) {
    const mensagem = new URL(contato.href).searchParams.get('text');
    contato.href = linkOrcamento(mensagem);
  }
  for (const rotulo of document.querySelectorAll('[data-unit-name]')) {
    rotulo.textContent = nomeUnidade();
  }
}

try {
  const anterior = sessionStorage.getItem('unidade-marcal');
  if (Array.from(unidade.options).some(opcao => opcao.value === anterior)) {
    unidade.value = anterior;
  }
} catch {
  // A seleção continua disponível quando o armazenamento está bloqueado.
}

unidade.addEventListener('change', () => {
  atualizarContatos();
  try {
    sessionStorage.setItem('unidade-marcal', unidade.value);
  } catch {
    // A escolha vale para esta página.
  }
});
atualizarContatos();

/* ---------- Logo do cliente: limite de tamanho (vale para sacolas e rótulos) ---------- */
// O arquivo é verificado ANTES de ser aberto. A prévia continua só no navegador.
const LIMITE_LOGO_MB = 5;
const LIMITE_LOGO = LIMITE_LOGO_MB * 1024 * 1024;
const TEXTO_LIMITE_LOGO = 'PNG ou JPG de até ' + LIMITE_LOGO_MB + ' MB. A imagem fica só no seu navegador e não é enviada.';

function erroArquivoLogo(arquivo) {
  const tipoValido = ['image/png', 'image/jpeg'].includes(arquivo.type)
    || (!arquivo.type && /\.(jpe?g|png)$/i.test(arquivo.name));
  if (!tipoValido) return 'Escolha uma imagem em PNG ou JPG.';
  if (arquivo.size > LIMITE_LOGO) {
    const mb = (arquivo.size / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    return 'Esta imagem tem ' + mb + ' MB. O limite é de ' + LIMITE_LOGO_MB + ' MB. Reduza o arquivo e tente de novo.';
  }
  return '';
}

/* ---------- Campo de quantidade com pedido mínimo ---------- */
// Aceita 350, 1000 e 1.000. Vírgula, sinal, letras ou ponto fora do lugar são inválidos
// e bloqueiam o orçamento. O cliente corrige o valor antes de pedir orçamento.
function prepararQuantidade({ input, menos, mais, minimo, passo, aoMudar }) {
  const MAXIMO = 9999999;
  const formatar = n => n.toLocaleString('pt-BR');

  function valor() {
    const texto = input.value.trim();
    if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(texto)) return NaN;
    const n = Number(texto.replace(/\./g, ''));
    return n <= MAXIMO ? n : NaN;
  }
  function confirmar() {
    const n = valor();
    if (Number.isFinite(n) && n >= minimo) input.value = formatar(n);
    aoMudar();
  }
  function mover(delta) {
    const n = valor();
    const base = Number.isFinite(n) ? n : minimo;
    input.value = formatar(Math.min(MAXIMO, Math.max(minimo, base + delta)));
    aoMudar();
  }

  input.addEventListener('input', aoMudar);
  input.addEventListener('blur', confirmar);
  input.addEventListener('change', confirmar);
  input.addEventListener('keydown', evento => {
    if (evento.key === 'Enter') { evento.preventDefault(); confirmar(); }
    else if (evento.key === 'ArrowUp') { evento.preventDefault(); mover(passo); }
    else if (evento.key === 'ArrowDown') { evento.preventDefault(); mover(-passo); }
  });
  menos.addEventListener('click', () => mover(-passo));
  mais.addEventListener('click', () => mover(passo));
  function aviso() {
    if (Number.isFinite(valor()) || !input.value.trim()) {
      return 'Digite uma quantidade inteira a partir de ' + formatar(minimo) + '.';
    }
    return 'Use um número inteiro entre ' + formatar(minimo) + ' e ' + formatar(MAXIMO) + '. Exemplo: 1500 ou 1.500.';
  }
  return { valor, aviso };
}
