
const express = require('express');
const router = express.Router();

const confirmacaoController = require('../controllers/confirmacaoController');

// Confirma o e-mail através do token
router.get('/:token', confirmacaoController.confirmarEmail);

module.exports = router;
