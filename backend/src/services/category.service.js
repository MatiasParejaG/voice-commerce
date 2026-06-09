const Category = require('../models/Category');
const { AppError } = require('../utils/errors');

const getAll = async () => {
  return await Category.find().sort({ name: 1 });
};

const getBySlug = async (slug) => {
  const category = await Category.findOne({ slug });
  if (!category) {
    throw new AppError('Categoría no encontrada', 404, 'CATEGORY_NOT_FOUND');
  }
  return category;
};

const create = async (data) => {
  return await Category.create(data);
};

module.exports = {
  getAll,
  getBySlug,
  create,
};
