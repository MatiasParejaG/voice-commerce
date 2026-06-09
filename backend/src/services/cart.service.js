const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { AppError } = require('../utils/errors');

const populateCartItems = [
  {
    path: 'items.product',
    select: 'sku name brand price stock voiceFriendlyDescription images isActive',
  },
];

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate(populateCartItems);

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate(populateCartItems);
  }

  return cart;
};

const getCart = async (userId) => {
  return await getOrCreateCart(userId);
};

const addItem = async (userId, productId, quantity) => {
  if (quantity < 1) {
    throw new AppError('La cantidad debe ser al menos 1', 400, 'INVALID_QUANTITY');
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Producto no encontrado', 404, 'PRODUCT_NOT_FOUND');
  }

  if (product.stock < quantity) {
    throw new AppError(
      `Stock insuficiente. Disponibles: ${product.stock}`,
      400,
      'INSUFFICIENT_STOCK'
    );
  }

  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  const existingItemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (existingItemIndex >= 0) {
    const newQuantity = cart.items[existingItemIndex].quantity + quantity;
    if (product.stock < newQuantity) {
      throw new AppError(
        `Stock insuficiente. Disponibles: ${product.stock}`,
        400,
        'INSUFFICIENT_STOCK'
      );
    }
    cart.items[existingItemIndex].quantity = newQuantity;
    cart.items[existingItemIndex].unitPrice = product.price;
  } else {
    cart.items.push({
      product: productId,
      quantity,
      unitPrice: product.price,
    });
  }

  await cart.save();
  return await Cart.findById(cart._id).populate(populateCartItems);
};

const updateItem = async (userId, productId, quantity) => {
  if (quantity < 1) {
    throw new AppError('La cantidad debe ser al menos 1', 400, 'INVALID_QUANTITY');
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Producto no encontrado', 404, 'PRODUCT_NOT_FOUND');
  }

  if (product.stock < quantity) {
    throw new AppError(
      `Stock insuficiente. Disponibles: ${product.stock}`,
      400,
      'INSUFFICIENT_STOCK'
    );
  }

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw new AppError('Carrito no encontrado', 404, 'CART_NOT_FOUND');
  }

  const item = cart.items.find((item) => item.product.toString() === productId);
  if (!item) {
    throw new AppError('Producto no está en el carrito', 404, 'ITEM_NOT_IN_CART');
  }

  item.quantity = quantity;
  item.unitPrice = product.price;

  await cart.save();
  return await Cart.findById(cart._id).populate(populateCartItems);
};

const removeItem = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw new AppError('Carrito no encontrado', 404, 'CART_NOT_FOUND');
  }

  const initialLength = cart.items.length;
  cart.items = cart.items.filter((item) => item.product.toString() !== productId);

  if (cart.items.length === initialLength) {
    throw new AppError('Producto no está en el carrito', 404, 'ITEM_NOT_IN_CART');
  }

  await cart.save();
  return await Cart.findById(cart._id).populate(populateCartItems);
};

const clearCart = async (userId) => {
  const cart = await Cart.findOneAndUpdate(
    { user: userId },
    { items: [] },
    { new: true }
  ).populate(populateCartItems);

  if (!cart) {
    throw new AppError('Carrito no encontrado', 404, 'CART_NOT_FOUND');
  }

  return cart;
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
};
