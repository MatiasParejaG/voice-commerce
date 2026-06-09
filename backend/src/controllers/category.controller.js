const { body } = require('express-validator');
const categoryService = require('../services/category.service');
const apiResponse = require('../utils/apiResponse');

const createValidation = [
  body('name').trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('slug').trim().notEmpty().withMessage('El slug es obligatorio'),
];

const getAll = async (req, res, next) => {
  try {
    const categories = await categoryService.getAll();
    apiResponse(res, 200, 'Categorías obtenidas correctamente', categories);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const category = await categoryService.create(req.body);
    apiResponse(res, 201, 'Categoría creada correctamente', category);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  create,
  createValidation,
};
