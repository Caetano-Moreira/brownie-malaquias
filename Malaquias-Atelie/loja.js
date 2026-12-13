// Catálogo ilustrativo. Preços em centavos; zero indica encomenda sob consulta.
const doces = [
  [
    'mini-brownie',
    'Bem-casado',
    'Mini Brownies',
    0,
    'Consulte decoração, tamanho e data.'
  ],
  [
    'brigadeiros',
    'Brigadeiros',
    'Brigadeiros',
    0,
    'Consulte decoração, tamanho e data.'
  ],
  [
    'pistache',
    'Pizza Brownie',
    'Brownies',
    1790,
    'Creme de ninho, nutella e morangos.'
  ],
  [
    'mini-ninho',
    'Pizza Brownie',
    'Mini Brownies',
    1790,
    'Pizza de brownie com Nutella e amendoim.'
  ],
  [
    'morango',
    'Brownie Supremo ',
    'Brownies',
    1990,
    'Brownie, creme de ninho, nutella e morangos.'
  ],
    [
    'copo-morango',
    'Copo da Felicidade 500ml',
    'Copos',
    3800,
    'Brownie, creme de Ninho e morangos.'
  ],
  [
    'copo-ninho',
    'Copo da Felicidade 500ml',
    'Copos',
    3400,
    'Brownie, doce de leite e Nutella.'
  ],
  [
    'copo-banana',
    'Copo da Felicidade 500ml',
    'Copos',
    3400,
    'Brownie, creme branco e pedaços de banana.'
  ],
  [
    'copo-varios',
    'Copo da Felicidade 300ml',
    'Copos',
    2500,
    'Brownie, creme de ninho, nutella e morangos.'
  ],
  [
    'caixa',
    'Caixa presenteável',
    'Presentes',
    0,
    'Escolha 4, 6 ou 9 brownies de 5 × 5 cm e combine os sabores.'
  ],
  [
    'bolo-1',
    'Bolo de comemoração',
    'Bolos',
    0,
    'Consulte decoração, tamanho e data.'
  ],
  [
    'bolo-2',
    'Bolo de comemoração',
    'Bolos',
    0,
    'Consulte decoração, tamanho e data.'
  ],
  [
    'bolo-3',
    'Bolo de comemoração',
    'Bolos',
    0,
    'Consulte decoração, tamanho e data.'
  ],
  [
    'bolo-5',
    'Mini-brownies',
    'Bolos',
    0,
    'Consulte decoração, tamanho e data.'
  ],
  [
    'brownie-normal',
    'Brownie recheado',
    'Bolos',
    1000,
    'Brownie, creme de ninho, nutella.'
  ],
  [
    'guirlanda',
    'Guirlanda de natal',
    'Bolos',
    12000,
    'Guirlanda de brownies com creme de ninho, morangos, ferrero rocher e kinder bueno.'
  ]
].map(([id, nome, categoria, preco, descricao]) => ({id, nome, categoria, preco, descricao}));

// Funções compartilhadas
const $ = id => document.getElementById(id);
const moeda = centavos => (centavos / 100).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const chave = 'malaquias-atelie-sacola';

function criar(tag, texto, classe) {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function botao(texto, acao, label) {
  const el = criar('button', texto);
  el.type = 'button';
  el.onclick = acao;
  if (label) el.setAttribute('aria-label', label);
  return el;
}

function consultar(linhas) {
  const mensagem = encodeURIComponent(linhas.join('\n'));
  window.open('https://wa.me/5524999970178?text=' + mensagem, '_blank', 'noopener');
}

// Sacola e pedido pelo WhatsApp

function lerPedido() {
  let salvo;
  try {
    salvo = JSON.parse(localStorage.getItem(chave));
  } catch {}
  const pedido = {};
  for (const doce of doces) {
    const qtd = salvo?.[doce.id];
    if (doce.preco && Number.isSafeInteger(qtd) && qtd > 0) pedido[doce.id] = qtd;
  }
  return pedido;
}

let pedido = lerPedido();

function alterar(doce, diferenca) {
  const qtd = Math.max(0, (pedido[doce.id] || 0) + diferenca);
  if (qtd) pedido[doce.id] = qtd;
  else delete pedido[doce.id];
  try {
    localStorage.setItem(chave, JSON.stringify(pedido));
  } catch {}
  renderPedido();
  $('status').textContent = doce.nome + ': ' + qtd + ' na sacola.';
}

function resumo() {
  const itens = doces.filter(d => pedido[d.id]);
  return {
    itens,
    subtotal: itens.reduce((s, d) => s + d.preco * pedido[d.id], 0),
    quantidade: itens.reduce((s, d) => s + pedido[d.id], 0)
  };
}

function renderPedido() {
  const { itens, subtotal, quantidade } = resumo();
  const foco = document.activeElement?.dataset.acao;
  $('count').textContent = quantidade;
  $('lines').replaceChildren();
  $('checkout').hidden = !quantidade;
  $('total').textContent = 'Subtotal: ' + moeda(subtotal);
  if (!quantidade) $('lines').append(criar('p', 'Sua sacola está vazia. Escolha um doce no cardápio.'));
  for (const d of itens) {
    const linha = criar('div', undefined, 'cartline');
    linha.append(criar('strong', d.nome + ' · ' + moeda(pedido[d.id] * d.preco)));
    const menos = botao('−', () => alterar(d, -1), 'Diminuir ' + d.nome);
    const mais = botao('+', () => alterar(d, 1), 'Aumentar ' + d.nome);
    menos.dataset.acao = d.id + '-';
    mais.dataset.acao = d.id + '+';
    linha.append(menos, criar('span', pedido[d.id]), mais);
    $('lines').append(linha);
  }
  if (foco) ($('lines').querySelector('[data-acao="' + foco + '"]') || $('closeCart')).focus();
}

$('openCart').onclick = () => $('cart').showModal();
$('closeCart').onclick = () => $('cart').close();
$('checkout').onsubmit = event => {
  event.preventDefault();
  const { itens, subtotal } = resumo();
  if (!itens.length) return;
  consultar(['Oi, Malaquias! Gostaria de consultar este pedido:',
    ...itens.map(d => pedido[d.id] + ' × ' + d.nome + ' · ' + moeda(d.preco * pedido[d.id])),
    'Subtotal ilustrativo: ' + moeda(subtotal), 'Bairro: ' + $('delivery').value.trim(),
    $('obs').value.trim(), 'Podem confirmar disponibilidade, entrega e valores?']);
};
window.addEventListener('pageshow', event => {
  if (event.persisted) { pedido = lerPedido(); renderPedido(); }
});
window.addEventListener('storage', event => {
  if (event.key === chave) { pedido = lerPedido(); renderPedido(); }
});
renderPedido();

// Cartões dos produtos

function card(d) {
  const art = criar('article', undefined, 'card');
  const img = criar('img');
  img.src = 'imagens/' + d.id + '.webp';
  img.alt = d.nome;
  img.loading = 'lazy';
  art.append(img, criar('h3', d.nome), criar('p', d.descricao), criar('b', d.preco ? moeda(d.preco) : 'Sob consulta'));
  if (d.preco) {
    art.append(botao('+ Adicionar', () => alterar(d, 1), 'Adicionar ' + d.nome));
  } else {
    const link = criar('a', d.id === 'caixa' ? 'Montar caixa ↗' : 'Pedir orçamento ↗');
    link.href = d.id === 'caixa' ? 'caixinha.html' : 'encomendas.html';
    art.append(link);
  }
  return art;
}

// Vitrine da página inicial
if ($('featured')) {
  $('featured').append(
    ...['copo-morango', 'pistache', 'morango', 'brigadeiros',].map(id =>
      card(doces.find(d => d.id === id))
    )
  );
}

// Busca e filtros do cardápio
if ($('catalog')) {
  const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  for (const c of new Set(doces.map(d => d.categoria))) $('category').add(new Option(c, c));
  function filtrar() {
    const termos = limpo($('search').value).split(/\s+/);
    const resultados = doces.filter(d => ($('category').value === 'Todos' || $('category').value === d.categoria)
      && termos.every(t => limpo(d.nome + ' ' + d.descricao).includes(t)));
    $('catalog').replaceChildren(...resultados.map(card));
    $('matches').textContent = resultados.length
      ? resultados.length + ' de ' + doces.length + ' doces'
      : 'Nenhum doce encontrado. Tente outro sabor ou categoria.';
  }
  $('search').oninput = filtrar;
  $('category').onchange = filtrar;
  filtrar();
}

// Montagem da caixinha
if ($('boxForm')) {
  // Sabores exclusivos da caixinha, independentes das categorias do cardápio.
  const sabores = [
    'Tradicional',
    'Doce de leite',
    'Ninho com Nutella',
    'Nutella com amendoim',
    'Ninho com morango'
  ].map(nome => ({ nome }));
  const quantidades = sabores.map(() => 0);
  const soma = () => quantidades.reduce((total, qtd) => total + qtd, 0);
  const controles = sabores.map((d, i) => {
    const linha = criar('div', undefined, 'step');
    function mudar(delta) {
      if (delta > 0 && soma() >= Number($('capacity').value)) return;
      quantidades[i] = Math.max(0, quantidades[i] + delta);
      atualizarCaixa();
    }
    const menos = botao('−', () => mudar(-1), 'Diminuir ' + d.nome);
    const mais = botao('+', () => mudar(1), 'Aumentar ' + d.nome);
    const valor = criar('span','0');
    linha.append(criar('strong', d.nome), menos, valor, mais);
    $('flavors').append(linha);
    return {menos, valor, mais};
  });
  function atualizarCaixa() {
    const limite = Number($('capacity').value);
    const total = soma();
    $('boxProgress').textContent = total + ' de ' + limite + ' escolhidos.' +
      (total > limite ? ' Retire ' + (total - limite) + ' para fechar a caixa.' :
       total === limite ? ' Caixa completa!' :
       limite - total === 1 ? ' Falta 1 brownie.' : ' Faltam ' + (limite - total) + ' brownies.');
    $('boxSend').disabled = total !== limite;
    controles.forEach(({menos, valor, mais}, i) => {
      valor.textContent = quantidades[i];
      menos.disabled = !quantidades[i];
      mais.disabled = total >= limite;
    });
  }
  $('capacity').onchange = atualizarCaixa;
  $('boxForm').onsubmit = event => {
    event.preventDefault();
    if (soma() !== Number($('capacity').value)) return;
    consultar(['Oi! Quero consultar uma caixa com ' + soma() + ' brownies de 5 × 5 cm cada.',
      ...sabores.flatMap((d, i) => quantidades[i] ? [quantidades[i] + ' × ' + d.nome] : []),
      'Recado: ' + ($('note').value.trim() || 'sem recado'), 'Podem confirmar sabores e orçamento?']);
  };
  atualizarCaixa();
}

// Orçamento de encomendas
if ($('eventForm')) {
  function hoje() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  $('date').min = hoje();
  $('eventForm').onsubmit = event => {
    event.preventDefault();
    $('date').min = hoje();
    if (!event.currentTarget.reportValidity()) return;
    consultar(['Olá! Gostaria de um orçamento.', $('eventType').value,
      'Data: ' + $('date').value.split('-').reverse().join('/'), 'Quantidade: ' + $('units').value,
      'Bairro: ' + $('area').value.trim(), $('eventNote').value.trim()]);
  };
}

// Animações de entrada
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('aparecer');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
