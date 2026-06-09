const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');
const orderController = require('../controllers/order.controller');

/**
 * @swagger
 * tags:
 *   name: Pedidos
 *   description: Historial y gestión de pedidos
 */

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Listar pedidos del usuario
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Lista de pedidos
 */
router.get('/', protect, orderController.getUserOrders);

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Obtener detalle de un pedido
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Detalle del pedido
 */
router.get('/:id', protect, validate(orderController.idValidation), orderController.getOrderById);

module.exports = router;
