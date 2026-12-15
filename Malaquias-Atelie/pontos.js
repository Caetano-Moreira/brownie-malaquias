// ==========================================
// ELEMENTOS DA PÁGINA
// ==========================================

const busca = document.querySelector("#busca");
const bairro = document.querySelector("#bairro");
const lista = document.querySelector("#parceiros");
const resultado = document.querySelector("#resultado");
const filtros = document.querySelector("#filters");


// ==========================================
// NORMALIZAÇÃO DA PESQUISA
// Ignora acentos, maiúsculas e minúsculas
// ==========================================

function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}


// ==========================================
// CADASTRO AUTOMÁTICO DOS BAIRROS
// ==========================================

const bairros = [
  ...new Set(parceiros.map(local => local.bairro))
];

bairros.sort((a, b) => a.localeCompare(b, "pt-BR"));

for (const nome of bairros) {
  bairro.add(new Option(nome, nome));
}


// ==========================================
// CONFIGURAÇÃO INICIAL
// ==========================================

bairro.options[0].textContent = "Selecione um bairro";

bairro.closest("label").after(busca.closest("label"));

filtros.hidden = parceiros.length === 0;


// ==========================================
// PESQUISA DOS ESTABELECIMENTOS
// ==========================================

function pesquisar() {

  const bairroSelecionado = bairro.value !== "";

  // Oculta a pesquisa e as lojas inicialmente

  busca.closest("label").hidden = !bairroSelecionado;
  lista.hidden = !bairroSelecionado;

  lista.replaceChildren();

  if (!parceiros.length) {
    resultado.textContent =
      "Os pontos de venda estão sendo atualizados.";
    return;
  }

  if (!bairroSelecionado) {
    resultado.textContent =
      "Escolha um bairro para ver os pontos de venda.";
    return;
  }

  const termo = normalizar(busca.value);

  // Filtra pelo bairro e pelo texto digitado

  const locais = parceiros.filter(local => {

    const texto = normalizar([
      local.nome,
      local.bairro,
      local.endereco
    ].join(" "));

    return (
      local.bairro === bairro.value &&
      texto.includes(termo)
    );

  });

  // Organiza as lojas em ordem alfabética

  locais.sort((a, b) =>
    a.nome.localeCompare(b.nome, "pt-BR")
  );

  // Quantidade de resultados

  if (locais.length === 0) {
    resultado.textContent =
      "Nenhum estabelecimento encontrado.";
    return;
  }

  resultado.textContent =
    locais.length === 1
      ? "1 ponto de venda encontrado."
      : `${locais.length} pontos de venda encontrados.`;


  // ==========================================
  // EXIBIÇÃO DOS ESTABELECIMENTOS
  // ==========================================

  for (const local of locais) {

    const item = document.createElement("li");

    const nome = document.createElement("h3");
    nome.textContent = local.nome;

    const endereco = document.createElement("p");

    const rua = (local.endereco || "").trim();

    // Identifica a cidade correta

    const regiao =
      local.bairro === "Mangaratiba"
        ? "Mangaratiba, RJ"
        : `${local.bairro}, Angra dos Reis, RJ`;

    // Exibe o endereço quando estiver cadastrado

    endereco.textContent = rua
      ? `${rua} · ${local.bairro}`
      : local.bairro;


    // ==========================================
    // INTEGRAÇÃO COM GOOGLE MAPS
    // ==========================================

    const rota = document.createElement("a");

    if (rua) {

      // Estabelecimento com endereço cadastrado

      const destino = `${rua}, ${regiao}`;

      rota.href =
        "https://www.google.com/maps/dir/?api=1&destination=" +
        encodeURIComponent(destino);

      rota.textContent = "Traçar rota ↗";

    } else {

      // Estabelecimento sem endereço cadastrado

      const consulta = `${local.nome}, ${regiao}`;

      rota.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(consulta);

      rota.textContent = "Ver no Google Maps ↗";

    }

    rota.target = "_blank";
    rota.rel = "noopener noreferrer";

    // Adiciona os elementos à página

    item.append(nome, endereco, rota);
    lista.append(item);

  }

}


// ==========================================
// EVENTOS
// ==========================================

// Pesquisa enquanto o cliente digita

busca.addEventListener("input", pesquisar);

// Atualiza as lojas ao trocar de bairro

bairro.addEventListener("change", () => {

  busca.value = "";

  pesquisar();

});


// ==========================================
// INICIALIZAÇÃO
// ==========================================

pesquisar();