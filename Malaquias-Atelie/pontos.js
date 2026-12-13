const busca = document.querySelector("#busca");
const bairro = document.querySelector("#bairro");
const lista = document.querySelector("#parceiros");

function normalizar(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

const bairros = [...new Set(parceiros.map(local => local.bairro))];
for (const nome of bairros.sort((a, b) => a.localeCompare(b, "pt-BR"))) {
  bairro.add(new Option(nome, nome));
}

function pesquisar() {
    const bairroSelecionado = bairro.value !== "";

  busca.closest("label").hidden = !bairroSelecionado;
  lista.hidden = !bairroSelecionado;

  if (!bairroSelecionado && parceiros.length > 0) {
    lista.replaceChildren();
    document.querySelector("#resultado").textContent =
      "Escolha um bairro para ver os pontos de venda.";
    return;
  }
  const termo = normalizar(busca.value);
  const locais = parceiros.filter(local => {
    const texto = normalizar([local.nome, local.bairro, local.endereco].join(" "));
    return (!bairro.value || local.bairro === bairro.value) && texto.includes(termo);
  });

  const status = document.querySelector("#resultado");
  status.textContent = locais.length + " ponto(s) encontrado(s).";
  if (!locais.length) {
    status.textContent = parceiros.length
      ? "Nenhum parceiro encontrado. Experimente outro nome ou bairro."
      : "Os endereços dos parceiros ainda estão em cadastro. Por enquanto, consulte a loja para encontrar o ponto mais próximo.";
  }

  lista.replaceChildren();
  for (const local of locais) {
    const item = document.createElement("li");
    const nome = document.createElement("h3");
    nome.textContent = local.nome;
    const endereco = document.createElement("p");
    if (!local.endereco) {
      endereco.textContent = "Endereço a confirmar · " + local.bairro;
      item.append(nome, endereco);
      lista.append(item);
      continue;
    }
    endereco.textContent = local.endereco + " · " + local.bairro;
    const rota = document.createElement("a");
    const destino = [local.endereco, local.bairro, "Angra dos Reis, RJ"].join(", ");
    rota.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destino);
    rota.textContent = "Traçar rota ↗";
    rota.target = "_blank";
    rota.rel = "noopener";
    item.append(nome, endereco, rota);
    lista.append(item);
  }
}

// Mostra o seletor de bairro antes do campo de busca.
bairro.options[0].textContent = "Selecione um bairro";
bairro.closest("label").after(busca.closest("label"));

busca.addEventListener("input", pesquisar);

bairro.addEventListener("change", () => {
  // Limpa a busca anterior para mostrar todas as lojas do novo bairro.
  busca.value = "";
  pesquisar();
});

document.querySelector("#filters").hidden = parceiros.length === 0;
pesquisar();
