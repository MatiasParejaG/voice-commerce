const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const bcrypt = require('bcryptjs');

describe('Checkout Endpoints', () => {
  let token;
  let productId;

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    await User.create({
      email: 'checkout@example.com',
      passwordHash,
      firstName: 'Checkout',
      lastName: 'User',
      shippingAddresses: [
        {
          street: 'Calle Falsa 123',
          city: 'Madrid',
          zip: '28001',
          country: 'España',
          isDefault: true,
        },
      ],
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'checkout@example.com',
      password: 'password123',
    });

    token = loginRes.body.data.token;

    const category = await Category.create({
      name: 'Auriculares',
      slug: 'auriculares',
    });

    const product = await Product.create({
      sku: 'CHK-001',
      name: 'AirPods Test',
      brand: 'Apple',
      category: category._id,
      price: 199,
      stock: 10,
      voiceFriendlyDescription: 'AirPods Test por 199 euros.',
    });

    productId = product._id.toString();
  });

  describe('POST /api/v1/checkout', () => {
    it('debería crear un pedido desde el carrito', async () => {
      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId, quantity: 2 });

      const res = await request(app)
        .post('/api/v1/checkout')
        .set('Authorization', `Bearer ${token}`)
        .send({ paymentMethod: 'simulated' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toBeDefined();
      expect(res.body.data.totalAmount).toBe(398);
      expect(res.body.data.status).toBe('pending');
    });

    it('debería rechazar checkout con carrito vacío', async () => {
      const res = await request(app)
        .post('/api/v1/checkout')
        .set('Authorization', `Bearer ${token}`)
        .send({ paymentMethod: 'simulated' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });
});
