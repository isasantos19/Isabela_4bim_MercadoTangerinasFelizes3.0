
const { pool } = require('../../database');
const bcrypt = require('bcryptjs');

const {
    gerarToken,
    gerarHashToken,
    definirExpiracao
} = require('../../tokenConfirmacao');

const {
    enviarEmailConfirmacao
} = require('../../email');

// Verifica se quem está realizando a ação é administrador confirmado
async function verificarAdministrador(email, senha) {
    const resultado = await pool.query(
        `SELECT
            id_pessoa,
            senha_pessoa,
            permissao_adm,
            email_confirmado
         FROM PESSOA
         WHERE email_pessoa = $1`,
        [email.trim().toLowerCase()]
    );

    if (resultado.rows.length === 0) {
        return false;
    }

    const administrador = resultado.rows[0];

    if (
        administrador.permissao_adm !== true ||
        administrador.email_confirmado !== true
    ) {
        return false;
    }

    const senhaCorreta = await bcrypt.compare(
        senha,
        administrador.senha_pessoa
    );

    return senhaCorreta;
}

// Cadastra um novo administrador
exports.cadastrarAdministrador = async (req, res) => {
    const {
        email_adm,
        senha_adm,
        nome_pessoa,
        email_pessoa,
        senha_pessoa
    } = req.body;

    if (
        !email_adm || !senha_adm ||
        !nome_pessoa || !email_pessoa || !senha_pessoa
    ) {
        return res.status(400).json({
            mensagem: 'Preencha todos os campos.'
        });
    }

    if (
        !email_pessoa.includes('@') ||
        !email_pessoa.includes('.')
    ) {
        return res.status(400).json({
            mensagem: 'Informe um e-mail válido.'
        });
    }

    if (
        nome_pessoa.length > 100 ||
        email_pessoa.length > 150 ||
        senha_pessoa.length > 255
    ) {
        return res.status(400).json({
            mensagem: 'Um ou mais campos possuem tamanho inválido.'
        });
    }

    try {
        // Verifica se o administrador responsável está autorizado
        const autorizado = await verificarAdministrador(
            email_adm,
            senha_adm
        );

        if (!autorizado) {
            return res.status(403).json({
                mensagem: 'Apenas um administrador confirmado e autorizado pode cadastrar outro administrador.'
            });
        }

        // Criptografa a senha do novo administrador
        const senhaCriptografada = await bcrypt.hash(
            senha_pessoa,
            10
        );

        // Gera o token de confirmação
        const token = gerarToken();
        const hashToken = gerarHashToken(token);
        const expiracao = definirExpiracao();

        // Cadastra o novo administrador com e-mail pendente
        const resultado = await pool.query(
            `INSERT INTO PESSOA
                (
                    nome_pessoa,
                    email_pessoa,
                    senha_pessoa,
                    permissao_adm,
                    email_confirmado,
                    token_confirmacao,
                    token_confirmacao_expira
                )
             VALUES ($1, $2, $3, TRUE, FALSE, $4, $5)
             RETURNING id_pessoa, nome_pessoa, email_pessoa`,
            [
                nome_pessoa.trim(),
                email_pessoa.trim().toLowerCase(),
                senhaCriptografada,
                hashToken,
                expiracao
            ]
        );

        const administrador = resultado.rows[0];

        // Cria o link de confirmação
        const linkConfirmacao =
            `http://localhost:${process.env.PORT || 3001}/api/confirmacao/${token}`;

        // Envia o e-mail de confirmação
        try {
            await enviarEmailConfirmacao(
                administrador.email_pessoa,
                administrador.nome_pessoa,
                linkConfirmacao
            );

            return res.status(201).json({
                mensagem: 'Administrador cadastrado! Enviamos um e-mail para confirmar o endereço.',
                administrador,
                email_enviado: true
            });

        } catch (erroEmail) {
            console.error('Falha ao enviar confirmação:', erroEmail);

            return res.status(201).json({
                mensagem: 'Administrador cadastrado, mas não foi possível enviar o e-mail de confirmação. Será necessário reenviá-lo.',
                administrador,
                email_enviado: false
            });
        }

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        console.error('Erro ao cadastrar administrador:', error);

        return res.status(500).json({
            mensagem: 'Não foi possível cadastrar o administrador.'
        });
    }
};

// Lista os administradores cadastrados
exports.listarAdministradores = async (req, res) => {
    const { email_adm, senha_adm } = req.body;

    if (!email_adm || !senha_adm) {
        return res.status(400).json({
            mensagem: 'Informe o e-mail e a senha do administrador.'
        });
    }

    try {
        const autorizado = await verificarAdministrador(
            email_adm,
            senha_adm
        );

        if (!autorizado) {
            return res.status(403).json({
                mensagem: 'Acesso não autorizado.'
            });
        }

        const resultado = await pool.query(
            `SELECT id_pessoa, nome_pessoa, email_pessoa
             FROM PESSOA
             WHERE permissao_adm = TRUE
             ORDER BY nome_pessoa`
        );

        return res.status(200).json({
            administradores: resultado.rows
        });

    } catch (error) {
        console.error('Erro ao listar administradores:', error);

        return res.status(500).json({
            mensagem: 'Não foi possível listar os administradores.'
        });
    }
};
