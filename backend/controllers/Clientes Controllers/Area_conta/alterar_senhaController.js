const bcrypt = require('bcrypt');
const { query } = require('../../../database');

async function alterarSenha(req, res) {
    try {
        const { id_pessoa } = req.params;
        const { senha_atual, nova_senha } = req.body;

        if (!id_pessoa) {
            return res.status(400).json({ mensagem: 'Usuário não identificado.' });
        }

        if (!senha_atual || !nova_senha) {
            return res.status(400).json({ mensagem: 'Informe a senha atual e a nova senha.' });
        }

        if (nova_senha.length < 6) {
            return res.status(400).json({ mensagem: 'A nova senha deve ter pelo menos 6 caracteres.' });
        }

        // 1. Busca a senha atual no banco
        const resultado = await query(
            'SELECT senha_pessoa FROM PESSOA WHERE id_pessoa = $1',
            [id_pessoa]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
        }

        const senhaBanco = resultado.rows[0].senha_pessoa;

        // 2. Verifica se a senha atual confere (suporta hash bcrypt ou texto simples de teste)
        let senhaValida = false;
        if (senhaBanco.startsWith('$2b$') || senhaBanco.startsWith('$2a$')) {
            senhaValida = await bcrypt.compare(senha_atual, senhaBanco);
        } else {
            senhaValida = (senha_atual === senhaBanco);
        }

        if (!senhaValida) {
            return res.status(401).json({ mensagem: 'A senha atual está incorreta.' });
        }

        // 3. Criptografa a nova senha e atualiza na tabela PESSOA
        const novaSenhaHash = await bcrypt.hash(nova_senha, 10);

        await query(
            'UPDATE PESSOA SET senha_pessoa = $1 WHERE id_pessoa = $2',
            [novaSenhaHash, id_pessoa]
        );

        return res.status(200).json({ mensagem: 'Senha alterada com sucesso!' });

    } catch (error) {
        console.error('Erro ao alterar senha:', error);
        return res.status(500).json({ mensagem: 'Erro interno no servidor ao alterar a senha.' });
    }
}

module.exports = { alterarSenha };