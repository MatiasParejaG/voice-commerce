const request = require('supertest');
const app = require('../app');
const Category = require('../models/Category');
const Product = require('../models/Product');

describe('Product Endpoints', () => {
  let categoryId;

  beforeEach(async () => {
    const category = await Category.create({
      name: 'Smartphones',
      slug: 'smartphones',
    });
    categoryId = category._id.toString();

    await Product.create({
      sku: 'TEST-001',
      name: 'iPhone Test',
      brand: 'Apple',
      category: categoryId,
      price: 999,
      stock: 10,
      description: 'Teléfono de prueba',
      voiceFriendlyDescription: 'iPhone Test por 999 euros.',
      keywords: ['iphone', 'apple', 'móvil'],
    });

    await Product.create({
      sku: 'TEST-002',
      name: 'Samsung Galaxy Test',
      brand: 'Samsung',
      category: categoryId,
      price: 899,
      stock: 15,
      description: 'Teléfono Samsung de prueba',
      voiceFriendlyDescription: 'Samsung Galaxy Test por 899 euros.',
      keywords: ['samsung', 'galaxy', 'móvil'],
    });
  });

  describe('GET /api/v1/products', () => {
    it('debería listar productos paginados', async () => {
      const res = await request(app).get('/api/v1/products').expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(2);
      expect(res.body.meta.total).toBe(2);
    });

    it('debería filtrar por marca', async () => {
      const res = await request(app)
        .get('/api/v1/products?brand=Apple')
        .expect(200);

      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].brand).toBe('Apple');
    });
  });

  describe('GET /api/v1/products/search', () => {
    it('debería buscar productos por texto', async () => {
      const res = await request(app)
        .get('/api/v1/products/search?q=iphone')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('debería rechazar búsquedas sin término', async () => {
      const res = await request(app)
        .get('/api/v1/products/search')
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/products/:id', () => {
    it('debería obtener detalle de un producto', async () => {
      const product = await Product.findOne({ sku: 'TEST-001' });
      const res = await request(app)
        .get(`/api/v1/products/${product._id}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('iPhone Test');
    });
  });
});
