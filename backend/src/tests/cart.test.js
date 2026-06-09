const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const bcrypt = require('bcryptjs');

describe('Cart Endpoints', () => {
  let token;
  let productId;

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    await User.create({
      email: 'cartuser@example.com',
      passwordHash,
      firstName: 'Cart',
      lastName: 'User',
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'cartuser@example.com',
      password: 'password123',
    });

    token = loginRes.body.data.token;

    const category = await Category.create({
      name: 'Tablets',
      slug: 'tablets',
    });

    const product = await Product.create({
      sku: 'CART-001',
      name: 'iPad Test',
      brand: 'Apple',
      category: category._id,
      price: 699,
      stock: 5,
      voiceFriendlyDescription: 'iPad Test por 699 euros.',
    });

    productId = product._id.toString();
  });

  describe('POST /api/v1/cart/items', () => {
    it('debería añadir un producto al carrito', async () => {
      const res = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId, quantity: 2 })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBe(1);
      expect(res.body.data.itemCount).toBe(2);
    });

    it('debería rechitar stock insuficiente', async () => {
      const res = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId, quantity: 100 })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/cart', () => {
    it('debería devolver el carrito del usuario', async () => {
      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${token}`)
        .send({ productId, quantity: 1 });

      const res = await request(app)
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBe(1);
    });
  });
});
