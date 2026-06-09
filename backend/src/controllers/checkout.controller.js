const { body } = require('express-validator');
const checkoutService = require('../services/checkout.service');
const apiResponse = require('../utils/apiResponse');

const checkoutValidation = [
  body('paymentMethod')
    .optional()
    .isIn(['cash_on_delivery', 'bank_transfer', 'simulated'])
    .withMessage('Método de pago no válido'),
];

const checkout = async (req, res, next) => {
  try {
    const order = await checkoutService.checkout(req.user, req.body);
    apiResponse(
      res,
      201,
      `Pedido ${order.orderNumber} creado correctamente. Pago simulado pendiente.`,
      order
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkout,
  checkoutValidation,
};
