const Product = require('../models/Product');
const { AppError } = require('../utils/errors');

const buildSearchQuery = (queryParams) => {
  const query = { isActive: true };

  if (queryParams.q) {
    query.$text = { $search: queryParams.q };
  }

  if (queryParams.brand) {
    query.brand = new RegExp(queryParams.brand, 'i');
  }

  if (queryParams.category) {
    query.category = queryParams.category;
  }

  if (queryParams.minPrice || queryParams.maxPrice) {
    query.price = {};
    if (queryParams.minPrice) query.price.$gte = Number(queryParams.minPrice);
    if (queryParams.maxPrice) query.price.$lte = Number(queryParams.maxPrice);
  }

  return query;
};

const getAll = async (queryParams = {}) => {
  const page = Math.max(Number(queryParams.page) || 1, 1);
  const limit = Math.min(Math.max(Number(queryParams.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const query = buildSearchQuery(queryParams);
  const sortField = queryParams.sortBy || 'createdAt';
  const sortOrder = queryParams.order === 'asc' ? 1 : -1;

  let sortOption = {};
  if (queryParams.q) {
    sortOption = { score: { $meta: 'textScore' } };
  } else {
    sortOption[sortField] = sortOrder;
  }

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate('category', 'name slug')
      .lean(),
    Product.countDocuments(query),
  ]);

  return {
    products,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getById = async (id) => {
  const product = await Product.findById(id).populate('category', 'name slug');
  if (!product) {
    throw new AppError('Producto no encontrado', 404, 'PRODUCT_NOT_FOUND');
  }
  return product;
};

const search = async (queryParams) => {
  if (!queryParams.q || queryParams.q.trim().length === 0) {
    throw new AppError('Debe proporcionar un término de búsqueda', 400, 'MISSING_QUERY');
  }

  return await getAll(queryParams);
};

const create = async (data) => {
  return await Product.create(data);
};

module.exports = {
  getAll,
  getById,
  search,
  create,
};
