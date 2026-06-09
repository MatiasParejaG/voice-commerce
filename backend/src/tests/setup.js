const mongoose = require('mongoose');
const connectDB = require('../config/db');

beforeAll(async () => {
  await connectDB();
  // Limpiar todas las colecciones antes de comenzar los tests
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});

afterEach(async () => {
  // Limpiar colecciones después de cada test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});
