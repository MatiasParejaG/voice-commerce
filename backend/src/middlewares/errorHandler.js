const logger = require('../utils/logger');

const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';
  let code = err.code || 'INTERNAL_ERROR';

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join('. ');
  }

  // CastError de Mongoose (ObjectId inválido)
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `El valor proporcionado para ${err.path} no es válido`;
  }

  // Error de duplicado de MongoDB
  if (err.code && err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_VALUE';
    const field = Object.keys(err.keyValue)[0];
    message = `El valor proporcionado para ${field} ya existe`;
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Token inválido';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Token expirado';
  }

  logger.error(`${code}: ${message}`, { stack: err.stack });

  const response = {
    success: false,
    message,
    code,
  };

  if (err.details) {
    response.details = err.details;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
