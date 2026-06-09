const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const bcrypt = require('bcryptjs');

describe('Voice Endpoints', () => {
  let token;
  let productId;

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);
    await User.create({
      email: 'voiceuser@example.com',
      passwordHash,
      firstName: 'Voice',
      lastName: 'User',
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'voiceuser@example.com',
      password: 'password123',
    });

    token = loginRes.body.data.token;

    const category = await Category.create({
      name: 'Auriculares',
      slug: 'auriculares',
    });

    const product = await Product.create({
      sku: 'VOICE-001',
      name: 'Auriculares Sony Test',
      brand: 'Sony',
      category: category._id,
      price: 199,
      stock: 20,
      voiceFriendlyDescription: 'Auriculares Sony Test por 199 euros.',
      keywords: ['sony', 'auriculares', 'cascos'],
    });

    productId = product._id.toString();
  });

  describe('POST /api/v1/voice/search', () => {
    it('debería devolver resultados con mensaje para voz', async () => {
      const res = await request(app)
        .post('/api/v1/voice/search')
        .send({ q: 'Sony' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('Sony');
      expect(res.body.data.products.length).toBeGreaterThanOrEqual(1);
    });

    it('debería rechazar búsquedas sin término', async () => {
      const res = await request(app)
        .post('/api/v1/voice/search')
        .send({})
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/voice/cart-summary', () => {
    it('debería devolver resumen del carrito con mensaje para voz', async () => {
      await Cart.create({
        user: (await User.findOne({ email: 'voiceuser@example.com' }))._id,
        items: [
          {
            product: productId,
            quantity: 1,
            unitPrice: 199,
          },
        ],
      });

      const res = await request(app)
        .get('/api/v1/voice/cart-summary')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('Auriculares Sony Test');
      expect(res.body.message).toContain('199');
    });

    it('debería indicar carrito vacío', async () => {
      const res = await request(app)
        .get('/api/v1/voice/cart-summary')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('vacío');
    });
  });

  describe('POST /api/v1/voice/intent', () => {
    it('debería procesar intención de añadir al carrito', async () => {
      const res = await request(app)
        .post('/api/v1/voice/intent')
        .set('Authorization', `Bearer ${token}`)
        .send({
          intent: 'add_to_cart',
          entities: { productId, quantity: 1 },
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('Auriculares Sony Test');
    });

    it('debería procesar intención de búsqueda', async () => {
      const res = await request(app)
        .post('/api/v1/voice/intent')
        .set('Authorization', `Bearer ${token}`)
        .send({
          intent: 'search_product',
          entities: { query: 'auriculares' },
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.products.length).toBeGreaterThanOrEqual(1);
    });
  });
});
