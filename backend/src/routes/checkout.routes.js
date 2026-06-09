const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');
const checkoutController = require('../controllers/checkout.controller');

/**
 * @swagger
 * tags:
 *   name: Checkout
 *   description: Proceso de confirmación de compra
 */

/**
 * @swagger
 * /checkout:
 *   post:
 *     summary: Confirmar compra y crear pedido
 *     tags: [Checkout]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash_on_delivery, bank_transfer, simulated]
 *                 default: simulated
 *               shippingAddress:
 *                 type: object
 *                 properties:
 *                   street: { type: string }
 *                   city: { type: string }
 *                   zip: { type: string }
 *                   country: { type: string }
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Pedido creado
 *       400:
 *         description: Carrito vacío o stock insuficiente
 */
router.post(
  '/',
  protect,
  validate(checkoutController.checkoutValidation),
  checkoutController.checkout
);

module.exports = router;
