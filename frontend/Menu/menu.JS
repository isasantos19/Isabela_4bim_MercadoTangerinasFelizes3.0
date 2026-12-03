let listaProdutos = document.getElementById("lista_produtos");
let listaCategorias = document.getElementById("lista_categorias");
let mensagemProdutos = document.getElementById("mensagem_produtos");

let formPesquisa = document.getElementById("form_pesquisa");
let campoPesquisa = document.getElementById("pesquisa");

let produtos = [];
let categoriaSelecionada = "";

let enderecoAPI = "http://localhost:3001";

let tempoNotificacao;
let tempoCarrossel;

// =========================================
// CONTROLE DO MENU LATERAL (SIDEBAR)
// =========================================

const btnToggleSidebar = document.getElementById("btn_toggle_sidebar");
const btnMobileSidebar = document.getElementById("btn_mobile_sidebar");
const sidebarItens = document.querySelectorAll(".sidebar-item[data-secao]");

// Garante que o menu inicia EXPANDIDO ao abrir a página
document.body.classList.remove("sidebar-recolhida");

if (btnToggleSidebar) {
    btnToggleSidebar.addEventListener("click", function () {
        if (window.innerWidth <= 768) {
            document.body.classList.toggle("sidebar-mobile-aberta");
            return;
        }

        const estaRecolhida = document.body.classList.toggle("sidebar-recolhida");
        btnToggleSidebar.setAttribute("aria-expanded", String(!estaRecolhida));
    });
}

if (btnMobileSidebar) {
    btnMobileSidebar.addEventListener("click", function () {
        document.body.classList.toggle("sidebar-mobile-aberta");
    });
}

// Destaca o item ativo ao clicar na barra lateral
sidebarItens.forEach(function (item) {
    item.addEventListener("click", function () {
        sidebarItens.forEach(function (el) {
            el.classList.remove("ativo");
        });
        item.classList.add("ativo");

        if (window.innerWidth <= 768) {
            document.body.classList.remove("sidebar-mobile-aberta");
        }
    });
});

// =========================================
// IDENTIFICAR ADMINISTRADOR (APENAS NO MENU LATERAL)
// =========================================

let grupoAdmSidebar = document.getElementById("grupo_adm_sidebar");
let permissaoAdm = sessionStorage.getItem("permissao_adm");

if (grupoAdmSidebar && permissaoAdm === "true") {
    grupoAdmSidebar.style.display = "flex";
}

// =========================================
// IDENTIFICAR USUÁRIO E ACESSAR PERFIL
// =========================================

let linkPerfil = document.getElementById("link_perfil");
let nomePerfil = document.getElementById("nome_perfil");

let linkPerfilSidebar = document.getElementById("link_perfil_sidebar");

let btnSairConta = document.getElementById("btn_sair_conta");
let textoSairConta = document.getElementById("texto_sair_conta");

let idPessoa = sessionStorage.getItem("id_pessoa");
let nomePessoa = sessionStorage.getItem("nome_pessoa");

const urlLogin = "../Cliente/Acesso e Cadastro/login/login.HTML";
const urlPerfil = "../Cliente/Area_conta/perfil/perfil.HTML";

if (idPessoa) {
    const textoNome = nomePessoa || "Minha conta";

    if (linkPerfil && nomePerfil) {
        linkPerfil.href = urlPerfil;
        nomePerfil.textContent = textoNome;
        linkPerfil.title = "Acessar meu perfil";
        linkPerfil.setAttribute("aria-label", "Acessar meu perfil");
    }

    if (linkPerfilSidebar) {
        linkPerfilSidebar.href = urlPerfil;
        linkPerfilSidebar.title = "Acessar meu perfil";
    }

    if (btnSairConta && textoSairConta) {
        textoSairConta.textContent = "Sair da conta";
        btnSairConta.addEventListener("click", function (event) {
            event.preventDefault();
            sessionStorage.clear();
            window.location.reload();
        });
    }
} else {
    if (linkPerfil && nomePerfil) {
        linkPerfil.href = urlLogin;
        nomePerfil.textContent = "Entrar";
    }

    if (linkPerfilSidebar) {
        linkPerfilSidebar.href = urlLogin;
    }
}

// =========================================
// CARROSSEL AUTOMÁTICO
// =========================================

let imagensCarrossel = document.querySelectorAll('input[name="carrossel"]');
let imagemAtual = 0;

function trocarImagem() {
    if (imagensCarrossel.length === 0) return;

    imagemAtual++;
    if (imagemAtual >= imagensCarrossel.length) {
        imagemAtual = 0;
    }

    imagensCarrossel[imagemAtual].checked = true;
}

function iniciarCarrossel() {
    if (imagensCarrossel.length === 0) return;

    clearInterval(tempoCarrossel);
    tempoCarrossel = setInterval(function () {
        trocarImagem();
    }, 5000);
}

for (let i = 0; i < imagensCarrossel.length; i++) {
    imagensCarrossel[i].addEventListener("change", function () {
        if (imagensCarrossel[i].checked) {
            imagemAtual = i;
            iniciarCarrossel();
        }
    });
}

iniciarCarrossel();

// =========================================
// NOTIFICAÇÃO
// =========================================

let notificacao = document.createElement("div");
notificacao.textContent = "Produto adicionado ao carrinho!";
notificacao.style.position = "fixed";
notificacao.style.bottom = "25px";
notificacao.style.right = "25px";
notificacao.style.backgroundColor = "#c9192e";
notificacao.style.color = "#ffffff";
notificacao.style.padding = "16px 22px";
notificacao.style.borderRadius = "10px";
notificacao.style.boxShadow = "0 3px 15px rgba(0, 0, 0, 0.25)";
notificacao.style.fontSize = "14px";
notificacao.style.fontWeight = "bold";
notificacao.style.zIndex = "1000";
notificacao.style.display = "none";

document.body.appendChild(notificacao);

function exibirNotificacao() {
    notificacao.style.display = "block";
    clearTimeout(tempoNotificacao);

    tempoNotificacao = setTimeout(function () {
        notificacao.style.display = "none";
    }, 3000);
}

// =========================================
// CARRINHO TEMPORÁRIO
// =========================================

async function obterIdentificadorCarrinho() {
    let identificador = localStorage.getItem("identificador_carrinho");

    if (identificador) {
        let verificacao = await fetch(
            enderecoAPI + "/api/carrinho/visitante/" + identificador
        );

        if (verificacao.ok) {
            return identificador;
        }

        if (verificacao.status === 404) {
            localStorage.removeItem("identificador_carrinho");
            identificador = null;
        } else {
            throw new Error("Não foi possível verificar o carrinho.");
        }
    }

    let resposta = await fetch(enderecoAPI + "/api/carrinho", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({})
    });

    let dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.mensagem || "Não foi possível criar o carrinho.");
    }

    identificador = dados.carrinho.identificador_temporario;
    localStorage.setItem("identificador_carrinho", identificador);

    return identificador;
}

async function adicionarAoCarrinho(idProduto) {
    try {
        let identificador = await obterIdentificadorCarrinho();

        let resposta = await fetch(
            enderecoAPI + "/api/carrinho/visitante/" + identificador + "/itens",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id_produto: idProduto,
                    quantidade: 1
                })
            }
        );

        let dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Não foi possível adicionar o produto.");
            return;
        }

        exibirNotificacao();
    } catch (erro) {
        alert("Não foi possível conectar ao servidor.");
    }
}

// =========================================
// CATEGORIAS E PRODUTOS
// =========================================

function escolherIcone(nomeCategoria) {
    let nome = nomeCategoria.toLowerCase();

    if (nome.includes("fruta")) return "🍎";
    if (nome.includes("verdura") || nome.includes("legume")) return "🥬";
    if (nome.includes("carne")) return "🥩";
    if (nome.includes("bebida")) return "🥤";
    if (nome.includes("padaria") || nome.includes("pão")) return "🍞";
    if (nome.includes("laticínio") || nome.includes("laticinio")) return "🧀";
    if (nome.includes("mercearia")) return "🛒";
    if (nome.includes("limpeza")) return "🧽";

    return "🛍️";
}

async function carregarProdutos() {
    mensagemProdutos.textContent = "Carregando produtos...";
    listaProdutos.innerHTML = "";

    let resposta = await fetch(enderecoAPI + "/api/produtos");

    if (!resposta.ok) {
        mensagemProdutos.textContent = "Não foi possível carregar os produtos.";
        return;
    }

    let dados = await resposta.json();
    produtos = dados.produtos;

    carregarCategorias();
    filtrarProdutos();
}

function carregarCategorias() {
    listaCategorias.innerHTML = "";

    let botaoTodos = criarBotaoCategoria("Todos", "", "🛒");
    listaCategorias.appendChild(botaoTodos);

    let categorias = [];

    for (let i = 0; i < produtos.length; i++) {
        let existe = false;

        for (let j = 0; j < categorias.length; j++) {
            if (categorias[j].id_categoria === produtos[i].id_categoria) {
                existe = true;
            }
        }

        if (!existe) {
            categorias.push({
                id_categoria: produtos[i].id_categoria,
                nome_categoria: produtos[i].nome_categoria
            });
        }
    }

    for (let i = 0; i < categorias.length; i++) {
        let icone = escolherIcone(categorias[i].nome_categoria);

        let botao = criarBotaoCategoria(
            categorias[i].nome_categoria,
            categorias[i].id_categoria,
            icone
        );

        listaCategorias.appendChild(botao);
    }
}

function criarBotaoCategoria(nome, id, icone) {
    let botao = document.createElement("button");
    botao.type = "button";
    botao.classList.add("categoria");

    if (String(id) === "") {
        botao.classList.add("ativa");
    }

    botao.dataset.categoria = id;

    let imagem = document.createElement("span");
    imagem.classList.add("icone_categoria");
    imagem.textContent = icone;

    let texto = document.createElement("span");
    texto.classList.add("nome_categoria");
    texto.textContent = nome;

    botao.appendChild(imagem);
    botao.appendChild(texto);

    botao.addEventListener("click", function () {
        selecionarCategoria(id, botao);
    });

    return botao;
}

function selecionarCategoria(idCategoria, botaoSelecionado) {
    categoriaSelecionada = String(idCategoria);

    let botoes = listaCategorias.querySelectorAll(".categoria");

    for (let i = 0; i < botoes.length; i++) {
        botoes[i].classList.remove("ativa");
    }

    botaoSelecionado.classList.add("ativa");

    filtrarProdutos();
}

function filtrarProdutos() {
    let nomePesquisa = campoPesquisa.value.toLowerCase().trim();
    let resultado = [];

    for (let i = 0; i < produtos.length; i++) {
        let nomeProduto = produtos[i].nome_produto.toLowerCase();
        let nomeCorresponde = nomeProduto.includes(nomePesquisa);

        let categoriaCorresponde =
            categoriaSelecionada === "" ||
            String(produtos[i].id_categoria) === categoriaSelecionada;

        if (nomeCorresponde && categoriaCorresponde) {
            resultado.push(produtos[i]);
        }
    }

    exibirProdutos(resultado);
}

function exibirProdutos(lista) {
    listaProdutos.innerHTML = "";

    if (lista.length === 0) {
        mensagemProdutos.textContent = "Nenhum produto encontrado.";
        return;
    }

    mensagemProdutos.textContent = "";

    for (let i = 0; i < lista.length; i++) {
        let produto = lista[i];

        let artigo = document.createElement("article");
        let imagem = document.createElement("img");

        if (produto.imagem_produto) {
            if (/^https?:\/\//i.test(produto.imagem_produto)) {
                imagem.src = produto.imagem_produto;
            } else {
                imagem.src = enderecoAPI + "/imagens/" + produto.imagem_produto;
            }
        } else {
            imagem.src = enderecoAPI + "/imagens/silhueta.png";
        }

        imagem.onerror = function () {
            this.onerror = null;
            this.src = enderecoAPI + "/imagens/silhueta.png";
        };

        imagem.alt = produto.nome_produto;

        let nome = document.createElement("h4");
        nome.textContent = produto.nome_produto;

        let preco = document.createElement("p");
        preco.textContent =
            "Preço: R$ " +
            Number(produto.preco_produto).toFixed(2).replace(".", ",");

        let unidade = document.createElement("p");
        unidade.textContent = "Unidade: " + produto.unidade_produto;

        let botaoAdicionar = document.createElement("button");
        botaoAdicionar.type = "button";
        botaoAdicionar.classList.add("botao_adicionar");
        botaoAdicionar.textContent = "Adicionar ao carrinho";

        botaoAdicionar.addEventListener("click", function () {
            adicionarAoCarrinho(produto.id_produto);
        });

        artigo.appendChild(imagem);
        artigo.appendChild(nome);
        artigo.appendChild(preco);
        artigo.appendChild(unidade);
        artigo.appendChild(botaoAdicionar);

        listaProdutos.appendChild(artigo);
    }
}

formPesquisa.addEventListener("submit", function (event) {
    event.preventDefault();
    filtrarProdutos();
});

async function iniciarPagina() {
    try {
        await carregarProdutos();
    } catch (erro) {
        mensagemProdutos.textContent = "Não foi possível conectar ao servidor.";
    }
}

iniciarPagina();