const { param } = require('express-validator');
const orderService = require('../services/order.service');
const apiResponse = require('../utils/apiResponse');

const idValidation = [param('id').isMongoId().withMessage('ID de pedido inválido')];

const getUserOrders = async (req, res, next) => {
  try {
    const result = await orderService.getUserOrders(req.user._id, req.query);
    apiResponse(res, 200, 'Pedidos obtenidos correctamente', result.orders, result.meta);
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id, req.user._id);
    apiResponse(res, 200, 'Pedido obtenido correctamente', order);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserOrders,
  getOrderById,
  idValidation,
};
