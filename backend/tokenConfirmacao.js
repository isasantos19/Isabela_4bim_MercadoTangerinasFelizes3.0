
const crypto = require('crypto');

// Gera um token aleatório e seguro
function gerarToken() {
    return crypto.randomBytes(32).toString('hex');
}

// Cria o hash do token
function gerarHashToken(token) {
    return crypto.createHash('sha256')
        .update(token)
        .digest('hex');
}

// Define a validade do token: 24 horas
function definirExpiracao() {
    return new Date(Date.now() + 24 * 60 * 60 * 1000);
}

module.exports = {
    gerarToken,
    gerarHashToken,
    definirExpiracao
};
