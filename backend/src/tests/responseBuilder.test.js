const responseBuilder = require('../voice/responseBuilder');

describe('responseBuilder', () => {
  it('debería generar respuesta de búsqueda con productos', () => {
    const products = [
      { name: 'Producto A', price: 100 },
      { name: 'Producto B', price: 200 },
    ];
    const meta = { total: 2 };

    const result = responseBuilder.buildSearchResponse(products, meta);

    expect(result.message).toContain('Producto A');
    expect(result.message).toContain('100 euros');
    expect(result.data.products.length).toBe(2);
  });

  it('debería generar respuesta de carrito con items', () => {
    const cart = {
      items: [
        {
          product: { name: 'iPhone' },
          quantity: 1,
        },
        {
          product: { name: 'AirPods' },
          quantity: 2,
        },
      ],
      totalAmount: 1200,
    };

    const result = responseBuilder.buildCartResponse(cart);

    expect(result.message).toContain('3 artículos');
    expect(result.message).toContain('iPhone');
    expect(result.message).toContain('AirPods');
    expect(result.message).toContain('1200.00 euros');
  });

  it('debería generar respuesta de carrito vacío', () => {
    const result = responseBuilder.buildCartResponse({ items: [] });

    expect(result.message).toContain('vacío');
  });

  it('debería generar respuesta de checkout', () => {
    const order = {
      orderNumber: 'VC-123',
      totalAmount: 500,
    };

    const result = responseBuilder.buildCheckoutResponse(order);

    expect(result.message).toContain('VC-123');
    expect(result.message).toContain('500.00 euros');
  });
});
