const express = require('express');
const router = express.Router();

const pedidosAdmController = require('../../controllers/Adm Controllers/pedidosAdmController');

// Lista todos os pedidos
router.get('/listar', pedidosAdmController.listarPedidos);

// Consulta detalhes e itens de um pedido
router.get('/:id_pedido', pedidosAdmController.buscarPedidoPorId);

// Atualiza o status do pedido
router.patch('/:id_pedido/status', pedidosAdmController.atualizarStatusPedido);

module.exports = router;