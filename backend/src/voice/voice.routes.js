const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');
const voiceController = require('./voice.controller');

/**
 * @swagger
 * tags:
 *   name: Voz
 *   description: Endpoints preparados para la integración con Voice Commerce
 */

/**
 * @swagger
 * /voice/intent:
 *   post:
 *     summary: Ejecutar una intención de voz parseada
 *     tags: [Voz]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [intent]
 *             properties:
 *               intent:
 *                 type: string
 *                 enum: [search_product, add_to_cart, remove_from_cart, get_cart_summary, checkout]
 *               entities:
 *                 type: object
 *     responses:
 *       200:
 *         description: Intención procesada
 */
router.post(
  '/intent',
  protect,
  validate(voiceController.intentValidation),
  voiceController.processIntent
);

/**
 * @swagger
 * /voice/search:
 *   post:
 *     summary: Búsqueda conversacional de productos
 *     tags: [Voz]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [q]
 *             properties:
 *               q:
 *                 type: string
 *     responses:
 *       200:
 *         description: Resultados de búsqueda con mensaje para voz
 */
router.post('/search', validate(voiceController.searchValidation), voiceController.voiceSearch);

/**
 * @swagger
 * /voice/cart-summary:
 *   get:
 *     summary: Resumen del carrito en formato listo para voz
 *     tags: [Voz]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Resumen del carrito
 */
router.get('/cart-summary', protect, voiceController.getCartSummary);

module.exports = router;
