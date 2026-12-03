const express = require('express');
const router = express.Router();

// Ajuste o caminho abaixo se a sua pasta de controllers tiver outro nome
const { alterarSenha } = require('../../../controllers/Clientes Controllers/Area_conta/alterar_senhaController');

router.put('/:id_pessoa', alterarSenha);

module.exports = router;