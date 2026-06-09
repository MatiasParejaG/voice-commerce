const { AppError } = require('../utils/errors');

const notFound = (req, res, next) => {
  next(new AppError(`Ruta no encontrada: ${req.originalUrl}`, 404, 'NOT_FOUND'));
};

module.exports = notFound;
