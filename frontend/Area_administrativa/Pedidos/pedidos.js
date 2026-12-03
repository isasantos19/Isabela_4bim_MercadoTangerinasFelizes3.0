const URL_API = 'http://localhost:3001';

const STATUS_ENTREGA = [
    'Pendente',
    'Em preparação',
    'Saiu para entrega',
    'Entregue',
    'Cancelado'
];

const STATUS_RETIRADA = [
    'Pendente',
    'Em preparação',
    'Pronto para retirada',
    'Retirado',
    'Cancelado'
];

function ehPedidoEntrega(formaRecebimento) {
    return String(formaRecebimento || '').toLowerCase().includes('entrega');
}

async function inicializar() {
    await listarPedidos();
}

async function listarPedidos() {
    const pesquisa = document.getElementById('campoPesquisa').value.trim();
    const status = document.getElementById('filtroStatus').value;

    try {
        document.getElementById('mensagemLista').innerHTML = 'Buscando pedidos...';

        const url = `${URL_API}/pedidos-adm/listar?pesquisa=${encodeURIComponent(pesquisa)}&status=${encodeURIComponent(status)}`;
        const resposta = await fetch(url);
        const data = await resposta.json();

        if (!data.sucesso) {
            document.getElementById('mensagemLista').innerHTML = 'Erro ao carregar pedidos.';
            document.getElementById('outputSaida').innerHTML = '';
            return;
        }

        document.getElementById('mensagemLista').innerHTML =
            `${data.pedidos.length} pedido(s) encontrado(s).`;

        if (data.pedidos.length === 0) {
            document.getElementById('outputSaida').innerHTML =
                '<p>Nenhum pedido encontrado.</p>';
            return;
        }

        let html = '';

        for (let i = 0; i < data.pedidos.length; i++) {
            const pedido = data.pedidos[i];
            const classeBadge = obterClasseStatus(pedido.status_pedido);

            html += `
                <div class="pedido-card">
                    <div class="pedido-card-topo">
                        <strong>Pedido #${pedido.id_pedido}</strong>
                        <span class="status-badge ${classeBadge}">
                            ${escaparHTML(pedido.status_pedido)}
                        </span>
                    </div>

                    <span>Cliente: ${escaparHTML(pedido.nome_cliente)}</span>
                    <span>Data: ${formatarDataHora(pedido.data_pedido)}</span>
                    <span>Recebimento: ${escaparHTML(pedido.forma_recebimento)} | Pagamento: ${escaparHTML(pedido.forma_pagamento)}</span>
                    <span class="valor-destaque">Total: ${formatarMoeda(pedido.total_pedido)}</span>

                    <button onclick="visualizarPedido(${pedido.id_pedido})">
                        Gerenciar pedido
                    </button>
                </div>
            `;
        }

        document.getElementById('outputSaida').innerHTML = html;

    } catch (erro) {
        document.getElementById('mensagemLista').innerHTML =
            'Erro ao conectar com o servidor.';
        document.getElementById('outputSaida').innerHTML = '';
    }
}

async function visualizarPedido(id_pedido) {
    const painel = document.getElementById('dadosPedido');
    painel.innerHTML = '<p>Carregando detalhes do pedido...</p>';

    try {
        const resposta = await fetch(`${URL_API}/pedidos-adm/${id_pedido}`);
        const data = await resposta.json();

        if (!data.sucesso) {
            painel.innerHTML = `<p>${escaparHTML(data.mensagem)}</p>`;
            return;
        }

        const pedido = data.pedido;
        const itens = data.itens || [];
        const jaCancelado = pedido.status_pedido === 'Cancelado';
        const isEntrega = ehPedidoEntrega(pedido.forma_recebimento);

        // Monta apenas os status válidos para o tipo de recebimento (Entrega x Retirada)
        const listaStatus = isEntrega ? STATUS_ENTREGA : STATUS_RETIRADA;
        const opcoesStatusHTML = listaStatus.map(st => `
            <option value="${st}" ${pedido.status_pedido === st ? 'selected' : ''}>${st}</option>
        `).join('');

        // Bloco de entrega ou retirada na loja
        let blocoEndereco = `
            <div class="campo-detalhe">
                <strong>Modalidade de Recebimento</strong>
                <span>🏪 ${escaparHTML(pedido.forma_recebimento)} — Cliente retirará os produtos na loja.</span>
            </div>
        `;

        if (isEntrega && pedido.rua_entrega) {
            const comp = pedido.complemento_entrega ? ` - ${escaparHTML(pedido.complemento_entrega)}` : '';
            blocoEndereco = `
                <div class="campo-detalhe">
                    <strong>🚚 Endereço de Entrega (${escaparHTML(pedido.forma_recebimento)})</strong>
                    <span>
                        ${escaparHTML(pedido.rua_entrega)}, ${escaparHTML(pedido.numero_entrega)}${comp}<br>
                        ${escaparHTML(pedido.bairro_entrega)} — ${escaparHTML(pedido.cidade_entrega)}/${escaparHTML(pedido.estado_entrega)}<br>
                        CEP: ${escaparHTML(pedido.cep_entrega)}
                    </span>
                </div>
            `;
        }

        // Lista de itens comprados
        let htmlItens = '';
        for (let i = 0; i < itens.length; i++) {
            const item = itens[i];
            htmlItens += `
                <div class="item-linha">
                    <div class="item-info">
                        <strong>${escaparHTML(item.nome_produto)}</strong>
                        <small>${Number(item.quantidade)} ${escaparHTML(item.unidade_produto)} x ${formatarMoeda(item.preco_unitario)}</small>
                    </div>
                    <div class="item-subtotal">
                        ${formatarMoeda(item.subtotal)}
                    </div>
                </div>
            `;
        }

        painel.innerHTML = `
            <div class="caixa-status-acao">
                <label for="selectNovoStatus">
                    Status do Pedido #${pedido.id_pedido} (${isEntrega ? 'Entrega' : 'Retirada na loja'})
                </label>
                <div class="linha-acao-status">
                    <select id="selectNovoStatus" class="select-status" ${jaCancelado ? 'disabled' : ''}>
                        ${opcoesStatusHTML}
                    </select>

                    <button
                        type="button"
                        id="btnSalvarStatus"
                        class="btn-salvar-status"
                        ${jaCancelado ? 'disabled' : ''}
                        onclick="salvarStatusPedido(${pedido.id_pedido})"
                    >
                        Salvar e notificar
                    </button>
                </div>
                <p id="mensagemStatus" style="color: ${jaCancelado ? '#f8a5b2' : '#a4a4ae'};">
                    ${jaCancelado
                        ? 'Este pedido foi cancelado e os itens já retornaram ao estoque.'
                        : 'Ao salvar, o cliente recebe um e-mail automático com o novo status.'}
                </p>
            </div>

            <div class="campo-detalhe">
                <strong>Cliente</strong>
                <span>${escaparHTML(pedido.nome_cliente)} (CPF: ${formatarCpf(pedido.cpf_cliente)})</span>
            </div>

            <div class="campo-detalhe">
                <strong>Contato do Cliente</strong>
                <span>${escaparHTML(pedido.email_cliente)} | Tel: ${escaparHTML(pedido.telefone_cliente)}</span>
            </div>

            <div class="campo-detalhe">
                <strong>Data e Pagamento</strong>
                <span>${formatarDataHora(pedido.data_pedido)} — ${escaparHTML(pedido.forma_pagamento)}</span>
            </div>

            ${blocoEndereco}

            <div class="campo-detalhe">
                <strong>Valor Total do Pedido</strong>
                <span>${formatarMoeda(pedido.total_pedido)}</span>
            </div>

            <div class="lista-itens-pedido">
                <h3>Itens do Pedido (${itens.length})</h3>
                ${htmlItens}
            </div>
        `;

    } catch (erro) {
        painel.innerHTML = '<p>Erro ao carregar os detalhes do pedido.</p>';
    }
}

async function salvarStatusPedido(id_pedido) {
    const select = document.getElementById('selectNovoStatus');
    const botao = document.getElementById('btnSalvarStatus');
    const msg = document.getElementById('mensagemStatus');
    const novoStatus = select.value;

    if (novoStatus === 'Cancelado') {
        const confirmar = confirm('Tem certeza que deseja cancelar este pedido? Os produtos serão devolvidos ao estoque.');
        if (!confirmar) return;
    }

    botao.disabled = true;
    botao.textContent = 'Salvando...';

    try {
        const resposta = await fetch(`${URL_API}/pedidos-adm/${id_pedido}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status_pedido: novoStatus })
        });

        const data = await resposta.json();

        if (resposta.ok && data.sucesso) {
            await listarPedidos();
            await visualizarPedido(id_pedido);

            const msgAtualizada = document.getElementById('mensagemStatus');
            if (msgAtualizada) {
                msgAtualizada.style.color = '#86efac';
                msgAtualizada.textContent = data.mensagem;
            }
        } else {
            msg.style.color = '#ed536b';
            msg.textContent = data.mensagem || 'Não foi possível atualizar o status.';
            botao.disabled = false;
            botao.textContent = 'Salvar e notificar';
        }

    } catch (erro) {
        msg.style.color = '#ed536b';
        msg.textContent = 'Erro ao conectar com o servidor.';
        botao.disabled = false;
        botao.textContent = 'Salvar e notificar';
    }
}

function obterClasseStatus(status) {
    switch (status) {
        case 'Pendente':
            return 'status-pendente';
        case 'Em preparação':
            return 'status-preparacao';
        case 'Saiu para entrega':
        case 'Pronto para retirada':
            return 'status-entrega';
        case 'Entregue':
        case 'Retirado':
            return 'status-entregue';
        case 'Cancelado':
            return 'status-cancelado';
        default:
            return 'status-pendente';
    }
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function formatarDataHora(dataISO) {
    if (!dataISO) return 'Não informada';
    const data = new Date(dataISO);
    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatarCpf(cpf) {
    if (!cpf) return 'Não informado';
    const limpo = String(cpf).replace(/\D/g, '');
    if (limpo.length !== 11) return escaparHTML(cpf);
    return limpo.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

function escaparHTML(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}