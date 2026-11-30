const inputNumeros = document.getElementById("entrada-numeros");
const selectTipoArvore = document.getElementById("select-tipo-arvore");
const btnGerar = document.getElementById("btn-gerar");
const infoArvore = document.getElementById("info-arvore");
const analiseNiveis = document.getElementById("analise-niveis");
const areaArvore = document.getElementById("area-arvore");

const selectNo = document.getElementById("select-no");
const inputNo = document.getElementById("input-no");
const btnConsultar = document.getElementById("btn-consultar");
const resultadoConsulta = document.getElementById("resultado-consulta");

const btnPreOrdem = document.getElementById("btn-pre-ordem");
const btnInOrdem = document.getElementById("btn-in-ordem");
const btnPosOrdem = document.getElementById("btn-pos-ordem");
const btnLimpar = document.getElementById("btn-limpar");
const resultadoPercurso = document.getElementById("resultado-percurso");

const btnTema = document.getElementById("btn-tema");

let timerAnimacao = null;
let raizAtual = null;
let tipoEntradaAtual = null; // "numero" | "letra" | null
let modoArvoreAtual = "bst"; // "bst" | "binaria" | "ternaria"
const percursosExecutados = new Map();
let linhaAtivaTexto = "";

class NoArvore {
  constructor(valor) {
    this.valor = valor;
    this.filhos = [];
    this.esquerda = null;
    this.direita = null;
  }
}

function clonarArvore(no) {
  if (!no) return null;
  const copia = new NoArvore(no.valor);
  copia.esquerda = clonarArvore(no.esquerda);
  copia.direita = clonarArvore(no.direita);
  copia.filhos = (no.filhos || []).map(clonarArvore);
  return copia;
}

function interpretarEntrada(texto) {
  const tokens = texto
    .split(/[\s,;]+/)
    .map((item) => item.trim())
    .filter((item) => item !== "");

  if (tokens.length === 0) {
    return { erro: "Digite números ou letras para gerar a árvore." };
  }

  const saoTodosNumeros = tokens.every((item) => /^-?\d+(\.\d+)?$/.test(item));
  const saoTodasLetras = tokens.every((item) => /^[a-zA-ZçÇ]$/.test(item));

  if (saoTodosNumeros) {
    return { valores: tokens.map(Number), tipoEntrada: "numero" };
  }

  if (saoTodasLetras) {
    return {
      valores: tokens.map((letra) => letra.toUpperCase()),
      tipoEntrada: "letra",
    };
  }

  return {
    erro: "Use apenas números (ex.: 10, 20, 9) ou apenas letras únicas (ex.: D, B, F, A, C).",
  };
}

function interpretarValorNo(texto, tipoEntrada) {
  const limpo = texto.trim();
  if (!limpo) return null;

  if (tipoEntrada === "numero") {
    if (!/^-?\d+(\.\d+)?$/.test(limpo)) return null;
    return Number(limpo);
  }

  if (tipoEntrada === "letra") {
    if (!/^[a-zA-ZçÇ]$/.test(limpo)) return null;
    return limpo.toUpperCase();
  }

  return null;
}

function compararValores(a, b) {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b), "pt-BR", { sensitivity: "base" });
}

function inserirBST(noAtual, valor) {
  if (noAtual === null) {
    return new NoArvore(valor);
  }

  const comparacao = compararValores(valor, noAtual.valor);

  if (comparacao < 0) {
    noAtual.esquerda = inserirBST(noAtual.esquerda, valor);
  } else if (comparacao > 0) {
    noAtual.direita = inserirBST(noAtual.direita, valor);
  }

  return noAtual;
}

function inserirBinariaComum(raiz, valor) {
  const novoNo = new NoArvore(valor);
  if (!raiz) return novoNo;

  const fila = [raiz];
  while (fila.length > 0) {
    const atual = fila.shift();
    if (!atual.esquerda) {
      atual.esquerda = novoNo;
      return raiz;
    }
    if (!atual.direita) {
      atual.direita = novoNo;
      return raiz;
    }
    fila.push(atual.esquerda, atual.direita);
  }

  return raiz;
}

function inserirTernaria(raiz, valor) {
  const novoNo = new NoArvore(valor);
  if (!raiz) return novoNo;

  const fila = [raiz];
  while (fila.length > 0) {
    const atual = fila.shift();
    if (atual.filhos.length < 3) {
      atual.filhos.push(novoNo);
      return raiz;
    }
    for (const filho of atual.filhos) {
      fila.push(filho);
    }
  }

  return raiz;
}

function obterFilhosNo(no) {
  if (!no) return [];
  if (modoArvoreAtual === "ternaria") {
    return no.filhos || [];
  }
  const lista = [];
  if (no.esquerda) lista.push(no.esquerda);
  if (no.direita) lista.push(no.direita);
  return lista;
}

function obterNivelMaximo(no) {
  if (!no) return 0;
  const filhos = obterFilhosNo(no);
  if (filhos.length === 0) return 1;
  return 1 + Math.max(...filhos.map((filho) => obterNivelMaximo(filho)));
}

function obterGrauArvore(no) {
  if (!no) return 0;

  function percorrerGrau(atual) {
    if (!atual) return 0;
    const filhos = obterFilhosNo(atual);
    const grauAtual = filhos.length;
    const maiorFilho = filhos.reduce(
      (max, filho) => Math.max(max, percorrerGrau(filho)),
      0
    );
    return Math.max(grauAtual, maiorFilho);
  }

  return percorrerGrau(no);
}

function ehArvoreBinariaCheia(no, nivelAtual = 1, nivelMaximo = null) {
  if (!no) return true;
  const maxNivel = nivelMaximo ?? obterNivelMaximo(no);
  const filhos = obterFilhosNo(no);

  if (filhos.length === 1) return false;
  if (filhos.length === 0 && nivelAtual !== maxNivel) return false;

  return filhos.every((filho) =>
    ehArvoreBinariaCheia(filho, nivelAtual + 1, maxNivel)
  );
}

function obterDescricaoTipo(raiz, modo) {
  if (!raiz) return "—";
  if (modo === "ternaria") {
    return "Árvore Ternária (grau 3)";
  }
  const nivel = obterNivelMaximo(raiz);
  const cheia = ehArvoreBinariaCheia(raiz, 1, nivel);
  if (modo === "bst") {
    return cheia
      ? "Árvore Binária de Busca (BST) — Cheia"
      : "Árvore Binária de Busca (BST)";
  }
  return cheia
    ? "Árvore Binária (não-BST) — Cheia"
    : "Árvore Binária (não-BST)";
}

function atualizarInfoArvore(raiz) {
  if (!raiz) {
    infoArvore.innerHTML = `
      <span><strong>Tipo:</strong> —</span>
      <span><strong>Nível da árvore:</strong> —</span>
      <span><strong>Grau da árvore:</strong> —</span>
    `;
    return;
  }

  const nivel = obterNivelMaximo(raiz);
  const grau = obterGrauArvore(raiz);
  const tipoTexto = obterDescricaoTipo(raiz, modoArvoreAtual);

  infoArvore.innerHTML = `
    <span><strong>Tipo:</strong> ${tipoTexto}</span>
    <span><strong>Nível da árvore:</strong> ${nivel}</span>
    <span><strong>Grau da árvore:</strong> ${grau}</span>
  `;
}

function obterContagemPorNivel(raiz) {
  const contagens = [];
  if (!raiz) return contagens;

  function percorrer(no, nivel) {
    if (!no) return;
    const idx = nivel - 1;
    contagens[idx] = (contagens[idx] || 0) + 1;
    for (const filho of obterFilhosNo(no)) {
      percorrer(filho, nivel + 1);
    }
  }

  percorrer(raiz, 1);
  return contagens;
}

function atualizarAnaliseNiveis(raiz) {
  if (!raiz) {
    analiseNiveis.textContent = "Gere uma árvore para ver a distribuição de nós por nível.";
    return;
  }

  const porNivel = obterContagemPorNivel(raiz);
  const totalNos = porNivel.reduce((acc, qtd) => acc + qtd, 0);
  const nivelMax = porNivel.length;

  const resumoGeral =
    modoArvoreAtual === "ternaria"
      ? `<div><strong>Total de nós na árvore:</strong> ${totalNos} (em ${nivelMax} ${nivelMax === 1 ? "nível" : "níveis"})</div>`
      : `<div><strong>Total de nós na árvore:</strong> ${totalNos} de ${2 ** nivelMax - 1} máx. (para ${nivelMax} ${nivelMax === 1 ? "nível" : "níveis"})</div>`;

  const linhasNiveis = porNivel.map((qtd, idx) => {
    const nivel = idx + 1;
    if (modoArvoreAtual === "ternaria") {
      return `<div><strong>Nível ${nivel}:</strong> ${qtd} ${qtd === 1 ? "nó" : "nós"}</div>`;
    }
    const maxNivel = 2 ** (nivel - 1);
    return `<div><strong>Nível ${nivel}:</strong> ${qtd} de ${maxNivel} ${maxNivel === 1 ? "nó máx." : "nós máx."}</div>`;
  });

  analiseNiveis.innerHTML = [resumoGeral, ...linhasNiveis].join("");
}

function coletarNos(no, lista = []) {
  if (!no) return lista;
  lista.push(no.valor);
  for (const filho of obterFilhosNo(no)) {
    coletarNos(filho, lista);
  }
  return lista;
}

function popularSeletorNos(raiz) {
  selectNo.innerHTML = `<option value="">Selecione um nó...</option>`;
  inputNo.value = "";

  if (!raiz) {
    selectNo.disabled = true;
    inputNo.disabled = true;
    btnConsultar.disabled = true;
    return;
  }

  const nos = coletarNos(raiz).sort(compararValores);
  for (const valor of nos) {
    const opt = document.createElement("option");
    opt.value = String(valor);
    opt.textContent = String(valor);
    selectNo.appendChild(opt);
  }

  selectNo.disabled = false;
  inputNo.disabled = false;
  btnConsultar.disabled = false;
}

function buscarRelacoesNo(raiz, alvo) {
  let pai = null;
  let noEncontrado = null;
  const ascendentes = [];

  function localizar(atual, paiAtual) {
    if (!atual || noEncontrado) return;
    if (atual.valor === alvo) {
      noEncontrado = atual;
      pai = paiAtual;
      return;
    }
    ascendentes.push(atual.valor);
    for (const filho of obterFilhosNo(atual)) {
      if (!noEncontrado) localizar(filho, atual);
    }
  }

  localizar(raiz, null);
  if (!noEncontrado) return null;

  const filhos = obterFilhosNo(noEncontrado).map((f) => f.valor);

  const irmaos = pai
    ? obterFilhosNo(pai)
        .filter((f) => f.valor !== alvo)
        .map((f) => f.valor)
    : [];

  const descendentes = [];
  function coletarDescendentes(atual) {
    if (!atual) return;
    for (const filho of obterFilhosNo(atual)) {
      descendentes.push(filho.valor);
      coletarDescendentes(filho);
    }
  }
  coletarDescendentes(noEncontrado);

  return {
    valor: noEncontrado.valor,
    filhos,
    ascendentes,
    descendentes,
    irmaos,
  };
}

function formatarLista(itens, vazioTexto) {
  return itens.length > 0 ? itens.join(", ") : vazioTexto;
}

function consultarNo(valorAlvo) {
  if (!raizAtual) {
    resultadoConsulta.innerHTML =
      `<span class="erro-texto">Gere uma árvore antes de consultar um nó.</span>`;
    return;
  }

  const convertido = interpretarValorNo(String(valorAlvo), tipoEntradaAtual);
  if (convertido === null) {
    resultadoConsulta.innerHTML =
      `<span class="erro-texto">Digite um valor válido compatível com a árvore atual.</span>`;
    return;
  }

  const dados = buscarRelacoesNo(raizAtual, convertido);
  if (!dados) {
    resultadoConsulta.innerHTML =
      `<span class="erro-texto">O nó "${convertido}" não existe na árvore atual.</span>`;
    return;
  }

  if (timerAnimacao) {
    clearInterval(timerAnimacao);
    timerAnimacao = null;
  }

  desenharArvore(raizAtual, dados.valor, []);
  selectNo.value = String(dados.valor);

  resultadoConsulta.innerHTML = `
    <div><strong>Nó consultado:</strong> ${dados.valor}</div>
    <div><strong>Filhos:</strong> ${formatarLista(dados.filhos, "Nenhum (nó folha)")}</div>
    <div><strong>Ascendentes:</strong> ${formatarLista(dados.ascendentes, "Nenhum (é a raiz)")}</div>
    <div><strong>Descendentes:</strong> ${formatarLista(dados.descendentes, "Nenhum (nó folha)")}</div>
    <div><strong>Irmãos:</strong> ${formatarLista(dados.irmaos, "Nenhum")}</div>
  `;
}

function obterPreOrdem(no, lista = []) {
  if (!no) return lista;
  lista.push(no.valor);
  for (const filho of obterFilhosNo(no)) {
    obterPreOrdem(filho, lista);
  }
  return lista;
}

function obterInOrdem(no, lista = []) {
  if (!no) return lista;
  if (modoArvoreAtual === "ternaria") {
    const filhos = obterFilhosNo(no);
    if (filhos[0]) obterInOrdem(filhos[0], lista);
    lista.push(no.valor);
    for (let i = 1; i < filhos.length; i += 1) {
      obterInOrdem(filhos[i], lista);
    }
    return lista;
  }
  obterInOrdem(no.esquerda, lista);
  lista.push(no.valor);
  obterInOrdem(no.direita, lista);
  return lista;
}

function obterPosOrdem(no, lista = []) {
  if (!no) return lista;
  for (const filho of obterFilhosNo(no)) {
    obterPosOrdem(filho, lista);
  }
  lista.push(no.valor);
  return lista;
}

function atualizarBotoesPercurso(habilitado) {
  btnPreOrdem.disabled = !habilitado;
  btnInOrdem.disabled = !habilitado;
  btnPosOrdem.disabled = !habilitado;
  btnLimpar.disabled = !habilitado;
}

function renderizarHistoricoPercursos() {
  const itens = Array.from(percursosExecutados.values());
  if (linhaAtivaTexto) {
    itens.push(linhaAtivaTexto);
  }

  if (itens.length === 0) {
    resultadoPercurso.textContent = raizAtual
      ? "Escolha um percurso para executar na árvore."
      : "Gere uma árvore para rodar os percursos.";
    return;
  }

  resultadoPercurso.innerHTML = itens.map((item) => `<div>${item}</div>`).join("");
}

function obterProfundidadeMaxima(no, profundidade = 0) {
  if (!no) return profundidade - 1;
  const filhos = obterFilhosNo(no);
  if (filhos.length === 0) return profundidade;
  return Math.max(
    ...filhos.map((filho) => obterProfundidadeMaxima(filho, profundidade + 1))
  );
}

function calcularPosicoes(raiz, largura, alturaPasso) {
  const nos = [];
  const arestas = [];

  function percorrer(no, profundidade, xMin, xMax, paiCoord) {
    if (!no) return;
    const x = (xMin + xMax) / 2;
    const y = 36 + profundidade * alturaPasso;

    if (paiCoord) {
      arestas.push({ x1: paiCoord.x, y1: paiCoord.y, x2: x, y2: y });
    }

    nos.push({ valor: no.valor, x, y });

    if (modoArvoreAtual === "ternaria") {
      const filhos = obterFilhosNo(no);
      const qtd = filhos.length;
      if (qtd > 0) {
        const larguraFaixa = (xMax - xMin) / qtd;
        filhos.forEach((filho, idx) => {
          const fMin = xMin + idx * larguraFaixa;
          const fMax = fMin + larguraFaixa;
          percorrer(filho, profundidade + 1, fMin, fMax, { x, y });
        });
      }
    } else {
      percorrer(no.esquerda, profundidade + 1, xMin, x, { x, y });
      percorrer(no.direita, profundidade + 1, x, xMax, { x, y });
    }
  }

  percorrer(raiz, 0, 24, largura - 24, null);
  return { nos, arestas };
}

function desenharArvore(raiz, noDestaque = null, visitados = []) {
  const largura = 820;
  const alturaPasso = 56;
  const profundidadeMax = Math.max(0, obterProfundidadeMaxima(raiz));
  const alturaSvg = Math.max(260, 72 + (profundidadeMax + 1) * alturaPasso);
  const { nos, arestas } = calcularPosicoes(raiz, largura, alturaPasso);

  const svgArestas = arestas
    .map(
      (a) =>
        `<line class="aresta" x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}" />`
    )
    .join("");

  const svgNos = nos
    .map((n) => {
      let classeExtra = "";
      if (n.valor === noDestaque) {
        classeExtra = " destaque";
      } else if (visitados.includes(n.valor)) {
        classeExtra = " visitado";
      }
      return `
        <g>
          <circle class="no-circulo${classeExtra}" cx="${n.x}" cy="${n.y}" r="18" />
          <text class="no-texto" x="${n.x}" y="${n.y}">${n.valor}</text>
        </g>
      `;
    })
    .join("");

  areaArvore.innerHTML = `
    <svg class="arvore-svg" style="height: ${alturaSvg}px;" viewBox="0 0 ${largura} ${alturaSvg}" aria-label="Visualização da árvore">
      ${svgArestas}
      ${svgNos}
    </svg>
  `;
}

function rodarPercurso(nome, ordemNos) {
  if (!raizAtual || ordemNos.length === 0) return;

  if (timerAnimacao) {
    clearInterval(timerAnimacao);
    timerAnimacao = null;
  }

  let passo = 0;
  desenharArvore(raizAtual, ordemNos[0], []);
  linhaAtivaTexto = `<strong>${nome}:</strong> ${ordemNos[0]}`;
  renderizarHistoricoPercursos();

  const concluirPercurso = () => {
    linhaAtivaTexto = "";
    percursosExecutados.set(
      nome,
      `<strong>${nome}:</strong> ${ordemNos.join(" → ")}`
    );
    desenharArvore(raizAtual, null, ordemNos);
    renderizarHistoricoPercursos();
  };

  if (ordemNos.length === 1) {
    concluirPercurso();
    return;
  }

  timerAnimacao = setInterval(() => {
    passo += 1;
    if (passo >= ordemNos.length) {
      clearInterval(timerAnimacao);
      timerAnimacao = null;
      concluirPercurso();
      return;
    }

    const noAtual = ordemNos[passo];
    const anteriores = ordemNos.slice(0, passo);
    const visiveis = ordemNos.slice(0, passo + 1);
    desenharArvore(raizAtual, noAtual, anteriores);
    linhaAtivaTexto = `<strong>${nome}:</strong> ${visiveis.join(" → ")}`;
    renderizarHistoricoPercursos();
  }, 600);
}

function aplicarTema(tema) {
  const ehEscuro = tema === "dark";
  if (ehEscuro) {
    document.documentElement.setAttribute("data-theme", "dark");
    btnTema.textContent = "☀️ Tema claro";
  } else {
    document.documentElement.removeAttribute("data-theme");
    btnTema.textContent = "🌙 Tema escuro";
  }
  try {
    localStorage.setItem("tema-arvore", tema);
  } catch (_) {
    // ignora caso o navegador bloqueie storage
  }
}

const temaSalvo = (() => {
  try {
    return localStorage.getItem("tema-arvore");
  } catch (_) {
    return null;
  }
})();

aplicarTema(temaSalvo === "dark" ? "dark" : "light");

btnTema.addEventListener("click", () => {
  const estaEscuro = document.documentElement.getAttribute("data-theme") === "dark";
  aplicarTema(estaEscuro ? "light" : "dark");
});

btnLimpar.addEventListener("click", () => {
  if (timerAnimacao) {
    clearInterval(timerAnimacao);
    timerAnimacao = null;
  }

  percursosExecutados.clear();
  linhaAtivaTexto = "";

  if (raizAtual) {
    desenharArvore(raizAtual, null, []);
  }

  renderizarHistoricoPercursos();
});

btnGerar.addEventListener("click", () => {
  if (timerAnimacao) {
    clearInterval(timerAnimacao);
    timerAnimacao = null;
  }

  percursosExecutados.clear();
  linhaAtivaTexto = "";
  modoArvoreAtual = selectTipoArvore.value;

  const { valores, erro, tipoEntrada } = interpretarEntrada(inputNumeros.value);

  if (erro) {
    raizAtual = null;
    tipoEntradaAtual = null;
    atualizarInfoArvore(null);
    atualizarAnaliseNiveis(null);
    popularSeletorNos(null);
    atualizarBotoesPercurso(false);
    areaArvore.innerHTML = erro;
    resultadoConsulta.textContent =
      "Gere uma árvore para consultar filhos, ascendentes, descendentes e irmãos.";
    renderizarHistoricoPercursos();
    return;
  }

  let raiz = null;
  const etapas = [];

  for (const valor of valores) {
    if (modoArvoreAtual === "bst") {
      raiz = inserirBST(raiz, valor);
    } else if (modoArvoreAtual === "binaria") {
      raiz = inserirBinariaComum(raiz, valor);
    } else {
      raiz = inserirTernaria(raiz, valor);
    }

    etapas.push({
      valor,
      snapshot: clonarArvore(raiz),
    });
  }

  raizAtual = raiz;
  tipoEntradaAtual = tipoEntrada;
  atualizarInfoArvore(raizAtual);
  atualizarAnaliseNiveis(raizAtual);
  popularSeletorNos(null);
  atualizarBotoesPercurso(false);
  resultadoConsulta.textContent = "Aguarde a conclusão da árvore para consultar nós...";
  resultadoPercurso.textContent = "Gerando árvore...";

  let indice = 0;
  desenharArvore(etapas[0].snapshot, etapas[0].valor);

  const finalizarGeracao = () => {
    desenharArvore(raizAtual, null);
    popularSeletorNos(raizAtual);
    atualizarBotoesPercurso(true);
    resultadoConsulta.textContent =
      "Selecione ou digite um nó que exista na árvore para consultar suas relações.";
    renderizarHistoricoPercursos();
  };

  if (etapas.length === 1) {
    finalizarGeracao();
    return;
  }

  timerAnimacao = setInterval(() => {
    indice += 1;
    if (indice >= etapas.length) {
      clearInterval(timerAnimacao);
      timerAnimacao = null;
      finalizarGeracao();
      return;
    }

    desenharArvore(etapas[indice].snapshot, etapas[indice].valor);
  }, 600);
});

selectNo.addEventListener("change", () => {
  if (!selectNo.value) return;
  inputNo.value = selectNo.value;
  consultarNo(selectNo.value);
});

btnConsultar.addEventListener("click", () => {
  const valorDigitado = inputNo.value.trim() || selectNo.value;
  if (!valorDigitado) {
    resultadoConsulta.innerHTML =
      `<span class="erro-texto">Selecione ou digite um valor de nó para consultar.</span>`;
    return;
  }
  consultarNo(valorDigitado);
});

inputNo.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault();
    btnConsultar.click();
  }
});

btnPreOrdem.addEventListener("click", () => {
  rodarPercurso("Pré-ordem", obterPreOrdem(raizAtual));
});

btnInOrdem.addEventListener("click", () => {
  rodarPercurso("In-ordem", obterInOrdem(raizAtual));
});

btnPosOrdem.addEventListener("click", () => {
  rodarPercurso("Pós-ordem", obterPosOrdem(raizAtual));
});