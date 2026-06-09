const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');
const cartController = require('../controllers/cart.controller');

/**
 * @swagger
 * tags:
 *   name: Carrito
 *   description: Gestión del carrito de compras
 */

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Ver carrito del usuario
 *     tags: [Carrito]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Carrito obtenido
 */
router.get('/', protect, cartController.getCart);

/**
 * @swagger
 * /cart/items:
 *   post:
 *     summary: Añadir producto al carrito
 *     tags: [Carrito]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId]
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 default: 1
 *     responses:
 *       200:
 *         description: Producto añadido
 */
router.post(
  '/items',
  protect,
  validate(cartController.addItemValidation),
  cartController.addItem
);

/**
 * @swagger
 * /cart/items/{productId}:
 *   patch:
 *     summary: Actualizar cantidad de un producto
 *     tags: [Carrito]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Cantidad actualizada
 */
router.patch(
  '/items/:productId',
  protect,
  validate(cartController.updateItemValidation),
  cartController.updateItem
);

/**
 * @swagger
 * /cart/items/{productId}:
 *   delete:
 *     summary: Eliminar producto del carrito
 *     tags: [Carrito]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Producto eliminado
 */
router.delete(
  '/items/:productId',
  protect,
  validate(cartController.productIdParamValidation),
  cartController.removeItem
);

/**
 * @swagger
 * /cart:
 *   delete:
 *     summary: Vaciar carrito
 *     tags: [Carrito]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Carrito vaciado
 */
router.delete('/', protect, cartController.clearCart);

module.exports = router;
