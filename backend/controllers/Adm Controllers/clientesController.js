
const { query } = require('../../database');

// LISTAR E PESQUISAR CLIENTES

exports.listarClientes = async (req, res) => {

    try {

        const pesquisa = String(req.query.pesquisa || '').trim();
        const cpfPesquisa = pesquisa.replace(/\D/g, '');

        const result = await query(

            `SELECT
                C.id_cliente,
                P.nome_pessoa AS nome_cliente,
                P.email_pessoa AS email_cliente,
                C.cpf_cliente,
                C.telefone_cliente,
                C.status_cliente

            FROM CLIENTES C

            INNER JOIN PESSOA P
                ON C.id_pessoa = P.id_pessoa

            WHERE
                P.permissao_adm = FALSE
                AND (
                    $1 = ''
                    OR P.nome_pessoa ILIKE '%' || $1 || '%'
                    OR P.email_pessoa ILIKE '%' || $1 || '%'
                    OR (
                        $2 <> ''
                        AND REGEXP_REPLACE(C.cpf_cliente, '[^0-9]', '', 'g')
                            LIKE '%' || $2 || '%'
                    )
                )

            ORDER BY P.nome_pessoa`,

            [pesquisa, cpfPesquisa]

        );

        res.json({
            sucesso: true,
            clientes: result.rows
        });

    } catch (error) {

        console.error('Erro ao listar clientes:', error);

        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro interno ao consultar clientes.'
        });

    }

};


// VISUALIZAR UM CLIENTE

exports.obterCliente = async (req, res) => {

    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'ID do cliente inválido.'
            });
        }

        const result = await query(

            `SELECT
                C.id_cliente,
                P.nome_pessoa AS nome_cliente,
                P.email_pessoa AS email_cliente,
                C.cpf_cliente,
                C.telefone_cliente,
                C.cep_cliente,
                C.rua_cliente,
                C.numero_cliente,
                C.complemento_cliente,
                C.bairro_cliente,
                C.cidade_cliente,
                C.estado_cliente,
                C.status_cliente

            FROM CLIENTES C

            INNER JOIN PESSOA P
                ON C.id_pessoa = P.id_pessoa

            WHERE
                C.id_cliente = $1
                AND P.permissao_adm = FALSE`,

            [id]

        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Cliente não encontrado.'
            });
        }

        res.json({
            sucesso: true,
            cliente: result.rows[0]
        });

    } catch (error) {

        console.error('Erro ao consultar cliente:', error);

        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro interno ao consultar cliente.'
        });

    }

};
