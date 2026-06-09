const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { protect, requireAdmin } = require('../middlewares/auth');
const productController = require('../controllers/product.controller');

/**
 * @swagger
 * tags:
 *   name: Productos
 *   description: Catálogo de productos de tecnología
 */

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Listar productos
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: brand
 *         schema: { type: string }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Lista paginada de productos
 */
router.get('/', productController.getAll);

/**
 * @swagger
 * /products/search:
 *   get:
 *     summary: Buscar productos por texto (optimizado para voz)
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string }
 *         description: Término de búsqueda (puede ser nombre, marca o palabras clave)
 *     responses:
 *       200:
 *         description: Resultados de búsqueda
 */
router.get('/search', productController.search);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Obtener detalle de un producto
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Detalle del producto
 */
router.get('/:id', validate(productController.idValidation), productController.getById);

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Crear un producto (admin)
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Producto creado
 */
router.post(
  '/',
  protect,
  requireAdmin,
  validate(productController.createValidation),
  productController.create
);

module.exports = router;
