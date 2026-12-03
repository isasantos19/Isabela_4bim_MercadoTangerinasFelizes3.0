
const { pool } = require('../../../database');
const bcrypt = require('bcryptjs');

const {
    gerarToken,
    gerarHashToken,
    definirExpiracao
} = require('../../../tokenConfirmacao');

const {
    enviarEmailConfirmacao
} = require('../../../email');

// =====================================================
// CADASTRAR CLIENTE
// =====================================================

exports.cadastrarCliente = async (req, res) => {
    const {
        nome_pessoa,
        email_pessoa,
        senha_pessoa,
        cpf_cliente,
        telefone_cliente,
        cep_cliente,
        rua_cliente,
        numero_cliente,
        complemento_cliente,
        bairro_cliente,
        cidade_cliente,
        estado_cliente
    } = req.body;

    if (
        !nome_pessoa || !email_pessoa || !senha_pessoa ||
        !cpf_cliente || !telefone_cliente || !cep_cliente ||
        !rua_cliente || !numero_cliente || !bairro_cliente ||
        !cidade_cliente || !estado_cliente
    ) {
        return res.status(400).json({
            mensagem: 'Preencha todos os campos obrigatórios.'
        });
    }

    if (!email_pessoa.includes('@') || !email_pessoa.includes('.')) {
        return res.status(400).json({
            mensagem: 'Informe um e-mail válido.'
        });
    }

    let cpf = '';

    for (let i = 0; i < cpf_cliente.length; i++) {
        if (cpf_cliente[i] >= '0' && cpf_cliente[i] <= '9') {
            cpf += cpf_cliente[i];
        }
    }

    let cep = '';

    for (let i = 0; i < cep_cliente.length; i++) {
        if (cep_cliente[i] >= '0' && cep_cliente[i] <= '9') {
            cep += cep_cliente[i];
        }
    }

    if (cpf.length !== 11) {
        return res.status(400).json({
            mensagem: 'O CPF deve possuir 11 números.'
        });
    }

    if (cep.length !== 8) {
        return res.status(400).json({
            mensagem: 'O CEP deve possuir 8 números.'
        });
    }

    if (
        nome_pessoa.length > 100 ||
        email_pessoa.length > 150 ||
        senha_pessoa.length > 255 ||
        telefone_cliente.length > 20 ||
        rua_cliente.length > 150 ||
        numero_cliente.length > 20 ||
        (complemento_cliente && complemento_cliente.length > 100) ||
        bairro_cliente.length > 100 ||
        cidade_cliente.length > 100 ||
        estado_cliente.length !== 2
    ) {
        return res.status(400).json({
            mensagem: 'Um ou mais campos possuem tamanho inválido.'
        });
    }

    let conexao;
    let transacaoIniciada = false;

    try {
        console.log('INÍCIO DO CADASTRO DE CLIENTE');

        conexao = await pool.connect();

        await conexao.query('BEGIN');
        transacaoIniciada = true;

        const senhaCriptografada = await bcrypt.hash(senha_pessoa, 10);

        const token = gerarToken();
        const hashToken = gerarHashToken(token);
        const expiracao = definirExpiracao();

        const resultadoPessoa = await conexao.query(
            `INSERT INTO PESSOA
            (
                nome_pessoa,
                email_pessoa,
                senha_pessoa,
                email_confirmado,
                token_confirmacao,
                token_confirmacao_expira
            )
            VALUES ($1, $2, $3, FALSE, $4, $5)
            RETURNING id_pessoa`,
            [
                nome_pessoa.trim(),
                email_pessoa.trim().toLowerCase(),
                senhaCriptografada,
                hashToken,
                expiracao
            ]
        );

        const idPessoa = resultadoPessoa.rows[0].id_pessoa;

        await conexao.query(
            `INSERT INTO CLIENTES
            (
                id_pessoa,
                cpf_cliente,
                telefone_cliente,
                cep_cliente,
                rua_cliente,
                numero_cliente,
                complemento_cliente,
                bairro_cliente,
                cidade_cliente,
                estado_cliente
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
                idPessoa,
                cpf,
                telefone_cliente,
                cep,
                rua_cliente.trim(),
                numero_cliente.trim(),
                complemento_cliente ? complemento_cliente.trim() : null,
                bairro_cliente.trim(),
                cidade_cliente.trim(),
                estado_cliente.trim().toUpperCase()
            ]
        );

        await conexao.query('COMMIT');
        transacaoIniciada = false;

        console.log('CADASTRO SALVO NO BANCO. ID:', idPessoa);

        const linkConfirmacao =
            `http://localhost:${process.env.PORT || 3001}/api/confirmacao/${token}`;

        console.log('1 - Chegou na etapa de envio do e-mail.');
        console.log('2 - Destinatário:', email_pessoa.trim().toLowerCase());

        try {
            console.log('3 - Chamando enviarEmailConfirmacao...');

            await enviarEmailConfirmacao(
                email_pessoa.trim().toLowerCase(),
                nome_pessoa.trim(),
                linkConfirmacao
            );

            console.log('4 - Envio concluído com sucesso.');

            return res.status(201).json({
                mensagem: 'Cadastro realizado! Enviamos um e-mail para confirmar seu endereço.',
                id_pessoa: idPessoa,
                email_enviado: true
            });

        } catch (erroEmail) {
            console.error('5 - Falha ao enviar confirmação:', erroEmail);

            return res.status(201).json({
                mensagem: 'Cadastro realizado, mas não foi possível enviar o e-mail de confirmação. Será necessário reenviá-lo.',
                id_pessoa: idPessoa,
                email_enviado: false
            });
        }

    } catch (error) {
        if (conexao && transacaoIniciada) {
            await conexao.query('ROLLBACK');
        }

        if (error.code === '23505') {
            return res.status(409).json({
                mensagem: 'Este e-mail ou CPF já está cadastrado.'
            });
        }

        console.error('Erro ao cadastrar cliente:', error);

        return res.status(500).json({
            mensagem: 'Não foi possível realizar o cadastro.'
        });

    } finally {
        if (conexao) {
            conexao.release();
        }
    }
};


// =====================================================
// REENVIAR CONFIRMAÇÃO PARA CLIENTE JÁ CADASTRADO
// =====================================================

exports.reenviarConfirmacao = async (req, res) => {
    const { email_pessoa } = req.body;

    if (!email_pessoa || !email_pessoa.includes('@')) {
        return res.status(400).json({
            mensagem: 'Informe um e-mail válido.'
        });
    }

    let conexao;

    try {
        console.log('SOLICITAÇÃO DE REENVIO DE CONFIRMAÇÃO');

        conexao = await pool.connect();

        const email = email_pessoa.trim().toLowerCase();

        // Procura somente pessoas que também possuem cadastro de cliente
        const resultado = await conexao.query(
            `SELECT
                P.id_pessoa,
                P.nome_pessoa,
                P.email_pessoa,
                P.email_confirmado
            FROM PESSOA P
            INNER JOIN CLIENTES C
                ON C.id_pessoa = P.id_pessoa
            WHERE LOWER(P.email_pessoa) = $1`,
            [email]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensagem: 'Não foi encontrada uma conta de cliente com esse e-mail.'
            });
        }

        const cliente = resultado.rows[0];

        if (cliente.email_confirmado) {
            return res.status(400).json({
                mensagem: 'Este e-mail já foi confirmado. Não é necessário reenviar a confirmação.'
            });
        }

        // Gera um novo token para a conta existente
        const token = gerarToken();
        const hashToken = gerarHashToken(token);
        const expiracao = definirExpiracao();

        // Atualiza somente os dados de confirmação
        await conexao.query(
            `UPDATE PESSOA
            SET
                token_confirmacao = $1,
                token_confirmacao_expira = $2
            WHERE id_pessoa = $3
            AND email_confirmado = FALSE`,
            [
                hashToken,
                expiracao,
                cliente.id_pessoa
            ]
        );

        const linkConfirmacao =
            `http://localhost:${process.env.PORT || 3001}/api/confirmacao/${token}`;

        console.log('Conta pendente encontrada:', cliente.id_pessoa);
        console.log('Enviando novo e-mail para:', cliente.email_pessoa);

        await enviarEmailConfirmacao(
            cliente.email_pessoa,
            cliente.nome_pessoa,
            linkConfirmacao
        );

        console.log('REENVIO CONCLUÍDO COM SUCESSO.');

        return res.status(200).json({
            mensagem: 'Um novo e-mail de confirmação foi enviado com sucesso.',
            email_enviado: true
        });

    } catch (error) {
        console.error('Erro ao reenviar confirmação:', error);

        return res.status(500).json({
            mensagem: 'Não foi possível reenviar o e-mail de confirmação.'
        });

    } finally {
        if (conexao) {
            conexao.release();
        }
    }
};
