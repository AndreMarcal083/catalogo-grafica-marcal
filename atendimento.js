const unidade = document.getElementById('unit');

function linkOrcamento(mensagem) {
  const url = new URL('https://wa.me/' + unidade.value);
  if (mensagem) url.searchParams.set('text', mensagem);
  return url.href;
}

function atualizarContatos() {
  for (const contato of document.querySelectorAll('[data-unit-link]')) {
    const mensagem = new URL(contato.href).searchParams.get('text');
    contato.href = linkOrcamento(mensagem);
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
