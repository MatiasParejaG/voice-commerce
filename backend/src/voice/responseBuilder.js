/**
 * Construye respuestas optimizadas para interfaces de voz.
 * Todas las respuestas incluyen un `message` legible para TTS.
 */

const buildSearchResponse = (products, meta) => {
  if (!products || products.length === 0) {
    return {
      message: 'No he encontrado productos que coincidan con tu búsqueda.',
      data: { products: [], meta },
    };
  }

  const productNames = products
    .slice(0, 3)
    .map((p) => `${p.name} a ${p.price} euros`)
    .join(', ');

  const moreText =
    meta.total > 3 ? ` Hay ${meta.total} resultados en total.` : '';

  return {
    message: `He encontrado ${meta.total} productos. Los primeros son: ${productNames}.${moreText}`,
    data: { products, meta },
  };
};

const buildCartResponse = (cart) => {
  const items = cart.items || [];

  if (items.length === 0) {
    return {
      message: 'Tu carrito está vacío.',
      data: cart,
    };
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.totalAmount || 0;

  const itemDescriptions = items.map((item) => {
    const name = item.product?.name || item.productSnapshot?.name || 'producto';
    const qty = item.quantity;
    return qty > 1 ? `${qty} unidades de ${name}` : name;
  });

  return {
    message: `Tu carrito tiene ${itemCount} artículos: ${itemDescriptions.join(
      ', '
    )}. El total es ${total.toFixed(2)} euros.`,
    data: cart,
  };
};

const buildAddToCartResponse = (cart, productName, quantity) => {
  const total = cart.totalAmount || 0;
  const qtyText = quantity > 1 ? `${quantity} unidades de ${productName}` : productName;

  return {
    message: `He añadido ${qtyText} al carrito. El total ahora es ${total.toFixed(
      2
    )} euros.`,
    data: cart,
  };
};

const buildCheckoutResponse = (order) => {
  return {
    message: `Pedido confirmado con número ${order.orderNumber}. El total es ${order.totalAmount.toFixed(
      2
    )} euros.`,
    data: order,
  };
};

const buildChoiceResponse = (products, query) => {
  const names = products
    .slice(0, 3)
    .map((p, i) => `${i + 1}, ${p.name} a ${p.price} euros`)
    .join('. ');
  return {
    message: `He encontrado varios productos para "${query}". Dime cuál quieres: ${names}.`,
    data: { products: products.slice(0, 5), query },
  };
};

const buildErrorResponse = (message) => {
  return {
    message: message || 'Ha ocurrido un error. Por favor, inténtalo de nuevo.',
    data: null,
  };
};

module.exports = {
  buildSearchResponse,
  buildCartResponse,
  buildAddToCartResponse,
  buildCheckoutResponse,
  buildChoiceResponse,
  buildErrorResponse,
};
