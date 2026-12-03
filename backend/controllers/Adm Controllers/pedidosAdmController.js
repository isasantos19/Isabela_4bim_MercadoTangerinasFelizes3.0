const { query, pool } = require('../../database');
const { enviarEmailStatusPedido } = require('../../email');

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

// Lista todos os pedidos (com filtro opcional por status e pesquisa)
exports.listarPedidos = async (req, res) => {
    const pesquisa = (req.query.pesquisa || '').trim();
    const status = (req.query.status || '').trim();

    try {
        const condicoes = [];
        const valores = [];

        if (status && status !== 'Todos') {
            valores.push(status);
            condicoes.push(`PEDIDOS.status_pedido = $${valores.length}`);
        }

        if (pesquisa) {
            valores.push(`%${pesquisa}%`);
            const idx = valores.length;
            condicoes.push(`(
                CAST(PEDIDOS.id_pedido AS TEXT) ILIKE $${idx}
                OR PESSOA.nome_pessoa ILIKE $${idx}
                OR PESSOA.email_pessoa ILIKE $${idx}
                OR CLIENTES.cpf_cliente ILIKE $${idx}
            )`);
        }

        const whereSQL = condicoes.length > 0
            ? `WHERE ${condicoes.join(' AND ')}`
            : '';

        const resultado = await query(
            `SELECT
                PEDIDOS.id_pedido,
                PEDIDOS.data_pedido,
                PEDIDOS.status_pedido,
                PEDIDOS.forma_recebimento,
                PEDIDOS.forma_pagamento,
                PEDIDOS.total_pedido,
                CLIENTES.id_cliente,
                CLIENTES.cpf_cliente,
                CLIENTES.telefone_cliente,
                PESSOA.nome_pessoa AS nome_cliente,
                PESSOA.email_pessoa AS email_cliente
            FROM PEDIDOS
            INNER JOIN CLIENTES
                ON PEDIDOS.id_cliente = CLIENTES.id_cliente
            INNER JOIN PESSOA
                ON CLIENTES.id_pessoa = PESSOA.id_pessoa
            ${whereSQL}
            ORDER BY PEDIDOS.data_pedido DESC, PEDIDOS.id_pedido DESC`,
            valores
        );

        return res.status(200).json({
            sucesso: true,
            pedidos: resultado.rows
        });

    } catch (error) {
        console.error('Erro ao listar pedidos:', error);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Não foi possível carregar os pedidos.'
        });
    }
};

// Busca os detalhes completos de um pedido e seus itens
exports.buscarPedidoPorId = async (req, res) => {
    const idPedido = Number(req.params.id_pedido);

    if (!Number.isInteger(idPedido) || idPedido <= 0) {
        return res.status(400).json({
            sucesso: false,
            mensagem: 'ID do pedido inválido.'
        });
    }

    try {
        const pedidoResultado = await query(
            `SELECT
                PEDIDOS.*,
                CLIENTES.cpf_cliente,
                CLIENTES.telefone_cliente,
                PESSOA.nome_pessoa AS nome_cliente,
                PESSOA.email_pessoa AS email_cliente
            FROM PEDIDOS
            INNER JOIN CLIENTES
                ON PEDIDOS.id_cliente = CLIENTES.id_cliente
            INNER JOIN PESSOA
                ON CLIENTES.id_pessoa = PESSOA.id_pessoa
            WHERE PEDIDOS.id_pedido = $1`,
            [idPedido]
        );

        if (pedidoResultado.rows.length === 0) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Pedido não encontrado.'
            });
        }

        const itensResultado = await query(
            `SELECT
                ITENS_PEDIDO.id_produto,
                ITENS_PEDIDO.quantidade,
                ITENS_PEDIDO.preco_unitario,
                ITENS_PEDIDO.subtotal,
                PRODUTOS.nome_produto,
                PRODUTOS.unidade_produto
            FROM ITENS_PEDIDO
            INNER JOIN PRODUTOS
                ON ITENS_PEDIDO.id_produto = PRODUTOS.id_produto
            WHERE ITENS_PEDIDO.id_pedido = $1
            ORDER BY PRODUTOS.nome_produto ASC`,
            [idPedido]
        );

        return res.status(200).json({
            sucesso: true,
            pedido: pedidoResultado.rows[0],
            itens: itensResultado.rows
        });

    } catch (error) {
        console.error('Erro ao buscar detalhes do pedido:', error);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Não foi possível carregar os detalhes do pedido.'
        });
    }
};

// Atualiza o status do pedido, devolve estoque se cancelado e notifica por e-mail
exports.atualizarStatusPedido = async (req, res) => {
    const idPedido = Number(req.params.id_pedido);
    const { status_pedido } = req.body;

    if (!Number.isInteger(idPedido) || idPedido <= 0) {
        return res.status(400).json({
            sucesso: false,
            mensagem: 'ID do pedido inválido.'
        });
    }

    let conexao;

    try {
        conexao = await pool.connect();
        await conexao.query('BEGIN');

        const atual = await conexao.query(
            `SELECT
                PEDIDOS.id_pedido,
                PEDIDOS.status_pedido,
                PEDIDOS.forma_recebimento,
                PEDIDOS.total_pedido,
                PESSOA.nome_pessoa AS nome_cliente,
                PESSOA.email_pessoa AS email_cliente
             FROM PEDIDOS
             INNER JOIN CLIENTES
                ON PEDIDOS.id_cliente = CLIENTES.id_cliente
             INNER JOIN PESSOA
                ON CLIENTES.id_pessoa = PESSOA.id_pessoa
             WHERE PEDIDOS.id_pedido = $1
             FOR UPDATE OF PEDIDOS`,
            [idPedido]
        );

        if (atual.rows.length === 0) {
            await conexao.query('ROLLBACK');
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Pedido não encontrado.'
            });
        }

        const pedidoAtual = atual.rows[0];
        const statusPermitidos = ehPedidoEntrega(pedidoAtual.forma_recebimento)
            ? STATUS_ENTREGA
            : STATUS_RETIRADA;

        if (!statusPermitidos.includes(status_pedido)) {
            await conexao.query('ROLLBACK');
            return res.status(400).json({
                sucesso: false,
                mensagem: `O status "${status_pedido}" não se aplica a pedidos de ${pedidoAtual.forma_recebimento}.`
            });
        }

        if (pedidoAtual.status_pedido === 'Cancelado' && status_pedido !== 'Cancelado') {
            await conexao.query('ROLLBACK');
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Não é possível reativar um pedido já cancelado.'
            });
        }

        // Se está cancelando agora, devolve os produtos ao estoque
        if (status_pedido === 'Cancelado' && pedidoAtual.status_pedido !== 'Cancelado') {
            const itens = await conexao.query(
                `SELECT id_produto, quantidade
                 FROM ITENS_PEDIDO
                 WHERE id_pedido = $1`,
                [idPedido]
            );

            for (const item of itens.rows) {
                await conexao.query(
                    `UPDATE ESTOQUE
                     SET quantidade = quantidade + $1,
                         data_atualizacao = CURRENT_DATE
                     WHERE id_produto = $2`,
                    [item.quantidade, item.id_produto]
                );
            }
        }

        const atualizado = await conexao.query(
            `UPDATE PEDIDOS
             SET status_pedido = $1
             WHERE id_pedido = $2
             RETURNING id_pedido, status_pedido`,
            [status_pedido, idPedido]
        );

        await conexao.query('COMMIT');

        // Envia notificação por e-mail ao cliente (sem falhar a operação caso o e-mail atrase)
        let emailEnviado = false;
        if (pedidoAtual.email_cliente) {
            try {
                await enviarEmailStatusPedido(
                    pedidoAtual.email_cliente,
                    pedidoAtual.nome_cliente,
                    idPedido,
                    status_pedido,
                    pedidoAtual.forma_recebimento,
                    pedidoAtual.total_pedido
                );
                emailEnviado = true;
            } catch (erroEmail) {
                console.error('Aviso: status salvo, mas falhou ao enviar e-mail:', erroEmail);
            }
        }

        const avisoEmail = emailEnviado
            ? ' E-mail enviado ao cliente!'
            : '';

        return res.status(200).json({
            sucesso: true,
            mensagem: `Status atualizado para "${status_pedido}".${avisoEmail}`,
            pedido: atualizado.rows[0]
        });

    } catch (error) {
        if (conexao) {
            await conexao.query('ROLLBACK');
        }
        console.error('Erro ao atualizar status do pedido:', error);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Não foi possível atualizar o status do pedido.'
        });
    } finally {
        if (conexao) {
            conexao.release();
        }
    }
};