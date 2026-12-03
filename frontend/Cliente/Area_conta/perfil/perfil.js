const linkPerfil = document.getElementById("link_perfil");
const linkDados = document.getElementById("link_dados");
const linkCompras = document.getElementById("link_compras");
const botaoSenha = document.getElementById("botao_senha");
const botaoSair = document.getElementById("botao_sair");

const cartaoDados = document.getElementById("cartao_dados");
const cartaoCompras = document.getElementById("cartao_compras");
const cartaoSenha = document.getElementById("cartao_senha");

const painelInicio = document.getElementById("painel_inicio");
const areaConteudo = document.getElementById("area_conteudo");

// =========================================
// CONTROLE DA BARRA LATERAL (RECOLHER / MOBILE)
// =========================================

const btnToggleSidebar = document.getElementById("btn_toggle_sidebar");
const btnMobileSidebar = document.getElementById("btn_mobile_sidebar");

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

// =========================================
// DATA ATUAL E DADOS DO USUÁRIO
// =========================================

const dataAtual = document.getElementById("data_atual");

if (dataAtual) {
    dataAtual.textContent = new Date().toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

const nomeUsuario = sessionStorage.getItem("nome_pessoa");
const tituloBoasVindas = document.getElementById("titulo_boas_vindas");

if (tituloBoasVindas && nomeUsuario) {
    tituloBoasVindas.textContent = "Bem-vindo(a), " + nomeUsuario + "!";
}

if (botaoSair) {
    botaoSair.addEventListener("click", function () {
        sessionStorage.clear();
        window.location.href = "../../../Menu/menu.HTML";
    });
}

// =========================================
// NAVEGAÇÃO ENTRE ABAS
// =========================================

function mostrarAba(nome) {
    painelInicio.style.display = "none";
    areaConteudo.style.display = "block";

    for (let i = 0; i < areaConteudo.children.length; i++) {
        areaConteudo.children[i].style.display = "none";
    }

    document.querySelectorAll(".item_menu").forEach(function (item) {
        item.classList.remove("selecionado");
    });

    if (nome === "dados" && linkDados) {
        linkDados.classList.add("selecionado");
    }

    if ((nome === "compras" || nome === "detalhes") && linkCompras) {
        linkCompras.classList.add("selecionado");
    }

    if (nome === "senha" && botaoSenha) {
        botaoSenha.classList.add("selecionado");
    }

    if (window.innerWidth <= 768) {
        document.body.classList.remove("sidebar-mobile-aberta");
    }
}

// Carrega uma página dentro da área central
async function carregarAba(link, nome) {
    mostrarAba(nome);

    let painelExistente = document.getElementById("painel_" + nome);

    if (painelExistente) {
        painelExistente.style.display = "block";
        return;
    }

    try {
        let resposta = await fetch(link.href);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar página.");
        }

        let html = await resposta.text();
        let documento = new DOMParser().parseFromString(html, "text/html");
        let secao = documento.querySelector("main section") || documento.querySelector("main");

        if (!secao) {
            throw new Error("Conteúdo não encontrado.");
        }

        let painel = document.createElement("div");
        painel.id = "painel_" + nome;

        if (nome === "dados" || nome === "senha") {
            painel.className = "formulario_dados";
        } else {
            painel.className = "historico_compras";
        }

        painel.innerHTML = secao.innerHTML;
        areaConteudo.appendChild(painel);

        let enderecoScript = new URL(link.href);
        enderecoScript.pathname = enderecoScript.pathname.replace(/\.HTML$/i, ".js");
        enderecoScript.search = "";
        enderecoScript.hash = "";

        let script = document.createElement("script");
        script.src = enderecoScript.href;

        document.body.appendChild(script);

    } catch (erro) {
        areaConteudo.innerHTML = "<p>Não foi possível carregar esta área.</p>";
    }
}

// Carrega os detalhes do pedido dentro do perfil
async function carregarDetalhes(link) {
    mostrarAba("detalhes");

    let painelExistente = document.getElementById("painel_detalhes");

    if (painelExistente) {
        painelExistente.style.display = "block";
        return;
    }

    try {
        let endereco = new URL(link.href);
        let idPedido = endereco.searchParams.get("id_pedido");

        let resposta = await fetch(endereco.href);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar pedido.");
        }

        let html = await resposta.text();
        let documento = new DOMParser().parseFromString(html, "text/html");
        let conteudo = documento.querySelector("main");

        if (!conteudo) {
            throw new Error("Conteúdo não encontrado.");
        }

        let painel = document.createElement("div");
        painel.id = "painel_detalhes";
        painel.className = "detalhes_pedido";
        painel.dataset.idPedido = idPedido;

        painel.innerHTML = conteudo.innerHTML;

        let linksVoltar = painel.querySelectorAll("a");

        linksVoltar.forEach(function (item) {
            if (item.textContent.toLowerCase().includes("voltar")) {
                item.href = "#";
                item.dataset.voltarCompras = "sim";
            }
        });

        areaConteudo.appendChild(painel);

        let enderecoScript = new URL("detalhar_pedido.js", endereco.href);

        let script = document.createElement("script");
        script.src = enderecoScript.href;

        document.body.appendChild(script);

    } catch (erro) {
        let mensagem = document.createElement("p");
        mensagem.textContent = "Não foi possível carregar os detalhes do pedido.";
        areaConteudo.appendChild(mensagem);
    }
}

// Meu perfil
if (linkPerfil) {
    linkPerfil.addEventListener("click", function (event) {
        event.preventDefault();

        painelInicio.style.display = "block";
        areaConteudo.style.display = "none";

        document.querySelectorAll(".item_menu").forEach(function (item) {
            item.classList.remove("selecionado");
        });

        linkPerfil.classList.add("selecionado");

        if (window.innerWidth <= 768) {
            document.body.classList.remove("sidebar-mobile-aberta");
        }
    });
}

// Meus dados (menu e cartão)
if (linkDados) {
    linkDados.addEventListener("click", function (event) {
        event.preventDefault();
        carregarAba(linkDados, "dados");
    });
}
if (cartaoDados) {
    cartaoDados.addEventListener("click", function (event) {
        event.preventDefault();
        carregarAba(cartaoDados, "dados");
    });
}

// Minhas compras (menu e cartão)
if (linkCompras) {
    linkCompras.addEventListener("click", function (event) {
        event.preventDefault();
        carregarAba(linkCompras, "compras");
    });
}
if (cartaoCompras) {
    cartaoCompras.addEventListener("click", function (event) {
        event.preventDefault();
        carregarAba(cartaoCompras, "compras");
    });
}

// Alterar senha (menu e cartão)
if (botaoSenha) {
    botaoSenha.addEventListener("click", function (event) {
        event.preventDefault();
        carregarAba(botaoSenha, "senha");
    });
}
if (cartaoSenha) {
    cartaoSenha.addEventListener("click", function (event) {
        event.preventDefault();
        carregarAba(cartaoSenha, "senha");
    });
}

// Cliques nos links internos das abas
areaConteudo.addEventListener("click", function (event) {
    let link = event.target.closest("a");

    if (!link) return;

    if (link.href.includes("detalhar_pedido")) {
        event.preventDefault();
        carregarDetalhes(link);
        return;
    }

    if (link.dataset.voltarCompras === "sim") {
        event.preventDefault();

        let painelDetalhes = document.getElementById("painel_detalhes");
        if (painelDetalhes) painelDetalhes.style.display = "none";

        let painelCompras = document.getElementById("painel_compras");
        if (painelCompras) {
            mostrarAba("compras");
            painelCompras.style.display = "block";
        }
    }
});