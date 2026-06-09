const { body, param } = require('express-validator');
const cartService = require('../services/cart.service');
const apiResponse = require('../utils/apiResponse');

const addItemValidation = [
  body('productId').isMongoId().withMessage('ID de producto inválido'),
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La cantidad debe ser un entero mayor o igual a 1'),
];

const updateItemValidation = [
  param('productId').isMongoId().withMessage('ID de producto inválido'),
  body('quantity').isInt({ min: 1 }).withMessage('La cantidad debe ser al menos 1'),
];

const productIdParamValidation = [
  param('productId').isMongoId().withMessage('ID de producto inválido'),
];

const getCart = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user._id);
    apiResponse(res, 200, 'Carrito obtenido correctamente', cart);
  } catch (error) {
    next(error);
  }
};

const addItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const cart = await cartService.addItem(req.user._id, productId, Number(quantity));
    apiResponse(res, 200, 'Producto añadido al carrito', cart);
  } catch (error) {
    next(error);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await cartService.updateItem(
      req.user._id,
      req.params.productId,
      Number(quantity)
    );
    apiResponse(res, 200, 'Cantidad actualizada', cart);
  } catch (error) {
    next(error);
  }
};

const removeItem = async (req, res, next) => {
  try {
    const cart = await cartService.removeItem(req.user._id, req.params.productId);
    apiResponse(res, 200, 'Producto eliminado del carrito', cart);
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await cartService.clearCart(req.user._id);
    apiResponse(res, 200, 'Carrito vaciado', cart);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  addItemValidation,
  updateItemValidation,
  productIdParamValidation,
};
