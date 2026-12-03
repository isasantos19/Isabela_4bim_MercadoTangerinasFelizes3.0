const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { query } = require('../database');
const { enviarEmailRecuperacaoSenha } = require('../email');

// 1. Envia o e-mail com o link de recuperação
async function solicitarRecuperacao(req, res) {
    const { email_pessoa } = req.body;

    if (!email_pessoa) {
        return res.status(400).json({ mensagem: 'Informe o e-mail cadastrado.' });
    }

    try {
        const busca = await query(
            'SELECT id_pessoa, nome_pessoa, email_pessoa FROM pessoa WHERE email_pessoa = $1',
            [email_pessoa.trim()]
        );

        // Resposta neutra por segurança caso o e-mail não exista
        if (busca.rows.length === 0) {
            return res.status(200).json({
                mensagem: 'Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.'
            });
        }

        const pessoa = busca.rows[0];
        const token = crypto.randomBytes(32).toString('hex');
        const expiraEm = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

        // Invalida tokens anteriores não usados
        await query(
            'UPDATE recuperacao_senha SET usado = TRUE WHERE id_pessoa = $1 AND usado = FALSE',
            [pessoa.id_pessoa]
        );

        // Grava o novo token no banco
        await query(
            'INSERT INTO recuperacao_senha (id_pessoa, token, expira_em) VALUES ($1, $2, $3)',
            [pessoa.id_pessoa, token, expiraEm]
        );

        // Link para a tela de redefinição no Live Server (porta 5501)
        const linkRecuperacao = `http://127.0.0.1:5501/frontend/Cliente/Acesso%20e%20Cadastro/redefinir_senha/redefinir_senha.HTML?token=${token}`;

        await enviarEmailRecuperacaoSenha(pessoa.email_pessoa, pessoa.nome_pessoa, linkRecuperacao);

        return res.status(200).json({
            mensagem: 'Enviamos um link de recuperação para o seu e-mail! Verifique sua caixa de entrada ou spam.'
        });

    } catch (erro) {
        console.error('Erro ao solicitar recuperação de senha:', erro);
        return res.status(500).json({ mensagem: 'Erro ao enviar e-mail de recuperação.' });
    }
}

// 2. Valida o token e atualiza a senha no banco
async function redefinirSenha(req, res) {
    const { token, nova_senha } = req.body;

    if (!token || !nova_senha) {
        return res.status(400).json({ mensagem: 'Token e nova senha são obrigatórios.' });
    }

    if (nova_senha.length < 6) {
        return res.status(400).json({ mensagem: 'A nova senha deve ter pelo menos 6 caracteres.' });
    }

    try {
        const buscaToken = await query(
            `SELECT id_recuperacao, id_pessoa, expira_em, usado
             FROM recuperacao_senha
             WHERE token = $1`,
            [token]
        );

        if (buscaToken.rows.length === 0) {
            return res.status(400).json({ mensagem: 'Link de recuperação inválido.' });
        }

        const registro = buscaToken.rows[0];

        if (registro.usado) {
            return res.status(400).json({ mensagem: 'Este link já foi utilizado. Solicite um novo.' });
        }

        if (new Date() > new Date(registro.expira_em)) {
            return res.status(400).json({ mensagem: 'Este link expirou. Solicite um novo na tela de login.' });
        }

        const senhaHash = await bcrypt.hash(nova_senha, 10);

        await query(
            'UPDATE pessoa SET senha_pessoa = $1 WHERE id_pessoa = $2',
            [senhaHash, registro.id_pessoa]
        );

        await query(
            'UPDATE recuperacao_senha SET usado = TRUE WHERE id_recuperacao = $1',
            [registro.id_recuperacao]
        );

        return res.status(200).json({ mensagem: 'Senha redefinida com sucesso!' });

    } catch (erro) {
        console.error('Erro ao redefinir senha:', erro);
        return res.status(500).json({ mensagem: 'Erro interno ao redefinir a senha.' });
    }
}

module.exports = {
    solicitarRecuperacao,
    redefinirSenha
};