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

function atualizarContatos() {

  for (const contato of document.querySelectorAll('[data-unit-link]')) {
    if(contato.closest("header")) contato.setAttribute("aria-label","WhatsApp de "+nomeUnidade());
    const mensagem = new URL(contato.href).searchParams.get('text');
    contato.href = linkOrcamento(mensagem);
  }
  for (const rotulo of document.querySelectorAll('[data-unit-name]')) {
    rotulo.textContent = nomeUnidade().split(' –')[0];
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


window.visualViewport?.addEventListener('resize',()=>{
  document.body.classList.toggle('teclado',window.visualViewport.height < innerHeight-120);
});
