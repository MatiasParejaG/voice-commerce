const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate');
const { protect, requireAdmin } = require('../middlewares/auth');
const categoryController = require('../controllers/category.controller');

/**
 * @swagger
 * tags:
 *   name: Categorías
 *   description: Gestión de categorías de productos
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Listar todas las categorías
 *     tags: [Categorías]
 *     responses:
 *       200:
 *         description: Lista de categorías
 */
router.get('/', categoryController.getAll);

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Crear una categoría (admin)
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, slug]
 *             properties:
 *               name:
 *                 type: string
 *               slug:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Categoría creada
 */
router.post(
  '/',
  protect,
  requireAdmin,
  validate(categoryController.createValidation),
  categoryController.create
);

module.exports = router;
