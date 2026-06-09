const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { AppError } = require('../utils/errors');

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `VC-${timestamp}-${random}`;
};

const checkout = async (user, { paymentMethod = 'simulated', shippingAddress, notes }) => {
  const cart = await Cart.findOne({ user: user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    throw new AppError('El carrito está vacío', 400, 'EMPTY_CART');
  }

  // Validar stock y construir items del pedido
  const orderItems = [];
  for (const cartItem of cart.items) {
    const product = cartItem.product;

    if (!product.isActive) {
      throw new AppError(
        `El producto ${product.name} ya no está disponible`,
        400,
        'PRODUCT_NOT_AVAILABLE'
      );
    }

    if (product.stock < cartItem.quantity) {
      throw new AppError(
        `Stock insuficiente para ${product.name}. Disponibles: ${product.stock}`,
        400,
        'INSUFFICIENT_STOCK'
      );
    }

    // Descontar stock
    product.stock -= cartItem.quantity;
    await product.save();

    orderItems.push({
      productSnapshot: {
        sku: product.sku,
        name: product.name,
        brand: product.brand,
        price: cartItem.unitPrice,
        image: product.images && product.images[0] ? product.images[0] : null,
      },
      quantity: cartItem.quantity,
    });
  }

  const totalAmount = orderItems.reduce(
    (sum, item) => sum + item.productSnapshot.price * item.quantity,
    0
  );

  // Dirección de envío (opcional para prototipo)
  let finalAddress = shippingAddress;
  if (!finalAddress) {
    const defaultAddress = user.shippingAddresses?.find((addr) => addr.isDefault);
    finalAddress = defaultAddress || user.shippingAddresses?.[0] || {
      street: 'Dirección de prueba (prototipo)',
      city: 'Ciudad',
      zip: '00000',
      country: 'España',
    };
  }

  const order = await Order.create({
    user: user._id,
    orderNumber: generateOrderNumber(),
    items: orderItems,
    shippingAddress: finalAddress,
    totalAmount,
    status: 'pending',
    paymentMethod,
    notes: notes || '',
  });

  // Vaciar carrito
  cart.items = [];
  await cart.save();

  return order;
};

module.exports = {
  checkout,
};
