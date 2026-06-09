const { body } = require('express-validator');
const productService = require('../services/product.service');
const cartService = require('../services/cart.service');
const intentMapper = require('./intentMapper');
const responseBuilder = require('./responseBuilder');
const apiResponse = require('../utils/apiResponse');

const intentValidation = [
  body('intent').trim().notEmpty().withMessage('La intención es obligatoria'),
];

const searchValidation = [
  body('q').trim().notEmpty().withMessage('El término de búsqueda es obligatorio'),
];

const processIntent = async (req, res, next) => {
  try {
    const result = await intentMapper.handleIntent(req.user, req.body);
    apiResponse(res, 200, result.message, result.data);
  } catch (error) {
    next(error);
  }
};

const voiceSearch = async (req, res, next) => {
  try {
    const result = await productService.search({ q: req.body.q });
    const voiceResponse = responseBuilder.buildSearchResponse(
      result.products,
      result.meta
    );
    apiResponse(res, 200, voiceResponse.message, voiceResponse.data);
  } catch (error) {
    next(error);
  }
};

const getCartSummary = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user._id);
    const voiceResponse = responseBuilder.buildCartResponse(cart);
    apiResponse(res, 200, voiceResponse.message, voiceResponse.data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  processIntent,
  voiceSearch,
  getCartSummary,
  intentValidation,
  searchValidation,
};
