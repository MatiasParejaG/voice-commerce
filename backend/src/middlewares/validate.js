const { validationResult } = require('express-validator');
const { AppError } = require('../utils/errors');

const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const extractedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    const error = new AppError(
      'Errores de validación en los datos enviados',
      400,
      'VALIDATION_ERROR'
    );
    error.details = extractedErrors;

    next(error);
  };
};

module.exports = validate;
