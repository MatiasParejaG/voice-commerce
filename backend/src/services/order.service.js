const Order = require('../models/Order');
const { AppError } = require('../utils/errors');

const getUserOrders = async (userId, queryParams = {}) => {
  const page = Math.max(Number(queryParams.page) || 1, 1);
  const limit = Math.min(Math.max(Number(queryParams.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const filter = { user: userId };
  if (queryParams.status) {
    filter.status = queryParams.status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getOrderById = async (orderId, userId) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) {
    throw new AppError('Pedido no encontrado', 404, 'ORDER_NOT_FOUND');
  }
  return order;
};

module.exports = {
  getUserOrders,
  getOrderById,
};
