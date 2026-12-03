
const URL_API = 'http://localhost:3001';

async function inicializar() {
    await listar();
}

async function pesquisarClientes() {
    await listar();
}

async function listar() {

    const pesquisa = document.getElementById("campoPesquisa").value.trim();

    try {

        document.getElementById("mensagemLista").innerHTML =
            "Buscando clientes...";

        const resposta = await fetch(
            `${URL_API}/clientes/listar?pesquisa=${encodeURIComponent(pesquisa)}`
        );

        const data = await resposta.json();

        if (!data.sucesso) {
            document.getElementById("mensagemLista").innerHTML =
                "Erro ao carregar clientes.";

            document.getElementById("outputSaida").innerHTML = "";
            return;
        }

        document.getElementById("mensagemLista").innerHTML =
            `${data.clientes.length} cliente(s) encontrado(s).`;

        let texto = "";

        for (let i = 0; i < data.clientes.length; i++) {

            const cliente = data.clientes[i];

            const status = cliente.status_cliente
                ? "Ativo"
                : "Inativo";

            const classeStatus = cliente.status_cliente
                ? "status-ativo"
                : "status-inativo";

            texto += `
                <div class="cliente-cadastrado">

                    <strong>${escaparHTML(cliente.nome_cliente)}</strong>

                    <span>
                        ID: ${cliente.id_cliente}
                    </span>

                    <span>
                        E-mail: ${escaparHTML(cliente.email_cliente)}
                    </span>

                    <span>
                        CPF: ${formatarCpf(cliente.cpf_cliente)}
                    </span>

                    <div class="status-cliente ${classeStatus}">
                        ${status}
                    </div>

                    <button onclick="visualizarCliente(${cliente.id_cliente})">
                        Visualizar dados
                    </button>

                </div>
            `;
        }

        if (data.clientes.length === 0) {
            texto = `
                <p>Nenhum cliente encontrado.</p>
            `;
        }

        document.getElementById("outputSaida").innerHTML = texto;

    } catch (erro) {

        document.getElementById("mensagemLista").innerHTML =
            "Erro ao conectar com o servidor.";

        document.getElementById("outputSaida").innerHTML = "";

    }
}

async function visualizarCliente(id_cliente) {

    try {

        const resposta = await fetch(`${URL_API}/clientes/${id_cliente}`);
        const data = await resposta.json();

        if (!data.sucesso) {
            document.getElementById("dadosCliente").innerHTML =
                `<p class="mensagem-vazia">${escaparHTML(data.mensagem)}</p>`;
            return;
        }

        const cliente = data.cliente;

        document.getElementById("dadosCliente").innerHTML = `

            <div class="campo-detalhe">
                <strong>ID do Cliente</strong>
                <span>${cliente.id_cliente}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Nome</strong>
                <span>${escaparHTML(cliente.nome_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>E-mail</strong>
                <span>${escaparHTML(cliente.email_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>CPF</strong>
                <span>${formatarCpf(cliente.cpf_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Telefone</strong>
                <span>${escaparHTML(cliente.telefone_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>CEP</strong>
                <span>${escaparHTML(cliente.cep_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Rua</strong>
                <span>${escaparHTML(cliente.rua_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Número</strong>
                <span>${escaparHTML(cliente.numero_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Complemento</strong>
                <span>${escaparHTML(cliente.complemento_cliente || "Não informado")}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Bairro</strong>
                <span>${escaparHTML(cliente.bairro_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Cidade</strong>
                <span>${escaparHTML(cliente.cidade_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Estado</strong>
                <span>${escaparHTML(cliente.estado_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Situação do cadastro</strong>
                <span>${cliente.status_cliente ? "Ativo" : "Inativo"}</span>
            </div>

        `;

    } catch (erro) {

        document.getElementById("dadosCliente").innerHTML =
            `<p class="mensagem-vazia">Erro ao buscar os dados do cliente.</p>`;

    }
}

function formatarCpf(cpf) {

    if (!cpf) {
        return "Não informado";
    }

    cpf = String(cpf).replace(/\D/g, "");

    if (cpf.length !== 11) {
        return escaparHTML(cpf);
    }

    return cpf.replace(
        /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
        "$1.$2.$3-$4"
    );
}

function escaparHTML(valor) {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}
