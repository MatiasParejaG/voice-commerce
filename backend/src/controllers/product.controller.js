const { body, param } = require('express-validator');
const productService = require('../services/product.service');
const apiResponse = require('../utils/apiResponse');

const createValidation = [
  body('sku').trim().notEmpty().withMessage('El SKU es obligatorio'),
  body('name').trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('brand').trim().notEmpty().withMessage('La marca es obligatoria'),
  body('category').trim().notEmpty().withMessage('La categoría es obligatoria'),
  body('price').isFloat({ min: 0 }).withMessage('El precio debe ser mayor o igual a 0'),
  body('stock').isInt({ min: 0 }).withMessage('El stock debe ser mayor o igual a 0'),
];

const idValidation = [param('id').isMongoId().withMessage('ID de producto inválido')];

const getAll = async (req, res, next) => {
  try {
    const result = await productService.getAll(req.query);
    apiResponse(res, 200, 'Productos obtenidos correctamente', result.products, result.meta);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const product = await productService.getById(req.params.id);
    apiResponse(res, 200, 'Producto obtenido correctamente', product);
  } catch (error) {
    next(error);
  }
};

const search = async (req, res, next) => {
  try {
    const result = await productService.search(req.query);
    apiResponse(res, 200, 'Búsqueda realizada correctamente', result.products, result.meta);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const product = await productService.create(req.body);
    apiResponse(res, 201, 'Producto creado correctamente', product);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getById,
  search,
  create,
  createValidation,
  idValidation,
};
