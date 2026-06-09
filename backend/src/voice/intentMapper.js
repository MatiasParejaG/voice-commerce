const productService = require('../services/product.service');
const cartService = require('../services/cart.service');
const checkoutService = require('../services/checkout.service');
const responseBuilder = require('./responseBuilder');

/**
 * Mapea intenciones de voz normalizadas a acciones del backend.
 *
 * Formato esperado:
 * {
 *   intent: 'search_product' | 'add_to_cart' | 'get_cart_summary' | 'checkout' | 'remove_from_cart',
 *   entities: { ... }
 * }
 */

const handleIntent = async (user, { intent, entities = {} }) => {
  switch (intent) {
    case 'search_product': {
      const q = entities.product || entities.query || entities.brand || '';
      const result = await productService.search({ q });
      return responseBuilder.buildSearchResponse(result.products, result.meta);
    }

    case 'add_to_cart': {
      let productId = entities.productId;
      const quantity = Number(entities.quantity) || 1;

      // Si no hay productId pero hay query, buscar productos por nombre
      if (!productId && entities.query) {
        const searchResult = await productService.search({ q: entities.query });
        if (!searchResult.products || searchResult.products.length === 0) {
          return responseBuilder.buildErrorResponse(
            `No he encontrado ningún producto similar a "${entities.query}".`
          );
        }
        if (searchResult.products.length === 1) {
          productId = searchResult.products[0]._id.toString();
        } else {
          // Múltiples resultados: preguntar al usuario cuál quiere
          return responseBuilder.buildChoiceResponse(
            searchResult.products,
            entities.query
          );
        }
      }

      if (!productId) {
        return responseBuilder.buildErrorResponse(
          'Necesito saber qué producto quieres añadir al carrito.'
        );
      }

      const cart = await cartService.addItem(user._id, productId, quantity);
      const addedItem = cart.items.find(
        (item) => item.product && item.product._id.toString() === productId
      );
      const productName = addedItem?.product?.name || 'el producto';
      return responseBuilder.buildAddToCartResponse(cart, productName, quantity);
    }

    case 'remove_from_cart': {
      const productId = entities.productId;
      if (!productId) {
        return responseBuilder.buildErrorResponse(
          'Necesito saber qué producto quieres eliminar del carrito.'
        );
      }
      const cart = await cartService.removeItem(user._id, productId);
      return responseBuilder.buildCartResponse(cart);
    }

    case 'get_cart_summary': {
      const cart = await cartService.getCart(user._id);
      return responseBuilder.buildCartResponse(cart);
    }

    case 'checkout': {
      const order = await checkoutService.checkout(user, {
        paymentMethod: entities.paymentMethod || 'simulated',
      });
      return responseBuilder.buildCheckoutResponse(order);
    }

    default:
      return responseBuilder.buildErrorResponse(
        'No he entendido la acción que me pides. Puedes buscar productos, añadir al carrito o consultar tu carrito.'
      );
  }
};

module.exports = {
  handleIntent,
};
