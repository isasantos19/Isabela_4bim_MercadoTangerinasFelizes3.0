
const express = require('express');
const router = express.Router();

const clienteController = require('../../controllers/Adm Controllers/clientesController');

// CONSULTA DE CLIENTES

router.get('/listar', clienteController.listarClientes);
router.get('/:id', clienteController.obterCliente);

module.exports = router;
