require('dotenv').config();

const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');
const logger = require('../utils/logger');

const categoriesData = [
  { name: 'Smartphones', slug: 'smartphones', description: 'Teléfonos móviles inteligentes' },
  { name: 'Portátiles', slug: 'portatiles', description: 'Ordenadores portátiles' },
  { name: 'Auriculares', slug: 'auriculares', description: 'Auriculares y cascos' },
  { name: 'Tablets', slug: 'tablets', description: 'Tablets táctiles' },
  { name: 'Monitores', slug: 'monitores', description: 'Pantallas y monitores' },
  { name: 'Periféricos', slug: 'perifericos', description: 'Teclados, ratones y accesorios' },
  { name: 'Televisores', slug: 'televisores', description: 'Smart TVs y televisores' },
  { name: 'Cámaras', slug: 'camaras', description: 'Cámaras fotográficas y de vídeo' },
];

const productsData = [
  {
    sku: 'IPH15-128-BLK',
    name: 'iPhone 15 128GB Negro',
    brand: 'Apple',
    categorySlug: 'smartphones',
    price: 909,
    stock: 25,
    description: 'El iPhone 15 llega con Dynamic Island, cámara de 48 MP y conector USB-C.',
    voiceFriendlyDescription:
      'iPhone 15 en color negro con 128 gigas de almacenamiento y cámara de 48 megapíxeles.',
    keywords: ['iphone', 'apple', 'móvil', 'smartphone', 'teléfono', 'ios'],
    specs: { color: 'Negro', memory: '128 GB', screen: '6.1 pulgadas', battery: '3349 mAh' },
    images: ['https://images.unsplash.com/photo-1696446701796-da61225697cc?w=400&h=400&fit=crop'],
  },
  {
    sku: 'S24-256-GRY',
    name: 'Samsung Galaxy S24 256GB Gris',
    brand: 'Samsung',
    categorySlug: 'smartphones',
    price: 859,
    stock: 18,
    description: 'Galaxy S24 con IA integrada, pantalla AMOLED de 120 Hz y gran rendimiento.',
    voiceFriendlyDescription:
      'Samsung Galaxy S24 en gris con 256 gigas, pantalla de 120 hercios e inteligencia artificial.',
    keywords: ['samsung', 'galaxy', 's24', 'móvil', 'android', 'teléfono'],
    specs: { color: 'Gris', memory: '256 GB', screen: '6.2 pulgadas', battery: '4000 mAh' },
    images: ['https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop'],
  },
  {
    sku: 'PIX8-128-OBS',
    name: 'Google Pixel 8 128GB Obsidiana',
    brand: 'Google',
    categorySlug: 'smartphones',
    price: 799,
    stock: 12,
    description: 'Fotografía computacional avanzada y 7 años de actualizaciones.',
    voiceFriendlyDescription:
      'Google Pixel 8 en color obsidiana con 128 gigas y la mejor cámara con inteligencia artificial.',
    keywords: ['google', 'pixel', 'pixel 8', 'móvil', 'android', 'teléfono'],
    specs: { color: 'Obsidiana', memory: '128 GB', screen: '6.2 pulgadas', battery: '4575 mAh' },
    images: ['https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop'],
  },
  {
    sku: 'MBA13-M3-SLV',
    name: 'MacBook Air 13" M3 Plata',
    brand: 'Apple',
    categorySlug: 'portatiles',
    price: 1299,
    stock: 10,
    description: 'Ultraligero con el potente chip M3 y hasta 18 horas de batería.',
    voiceFriendlyDescription:
      'MacBook Air de 13 pulgadas con chip M3 en color plata, ligera y con gran batería.',
    keywords: ['macbook', 'apple', 'portátil', 'ordenador', 'm3', 'laptop'],
    specs: { color: 'Plata', processor: 'Apple M3', memory: '8 GB', storage: '256 GB SSD' },
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca4?w=400&h=400&fit=crop'],
  },
  {
    sku: 'XPS15-RTX4050',
    name: 'Dell XPS 15 RTX 4050',
    brand: 'Dell',
    categorySlug: 'portatiles',
    price: 1899,
    stock: 7,
    description: 'Portátil premium con pantalla OLED y gráfica NVIDIA RTX 4050.',
    voiceFriendlyDescription:
      'Dell XPS 15 con pantalla OLED y tarjeta gráfica RTX 4050, ideal para creativos.',
    keywords: ['dell', 'xps', 'portátil', 'ordenador', 'laptop', 'rtx'],
    specs: { color: 'Negro', processor: 'Intel Core i7', memory: '16 GB', storage: '512 GB SSD' },
    images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&h=400&fit=crop'],
  },
  {
    sku: 'LENOVO-T14-G5',
    name: 'Lenovo ThinkPad T14 Gen 5',
    brand: 'Lenovo',
    categorySlug: 'portatiles',
    price: 1199,
    stock: 15,
    description: 'Portátil empresarial robusto con teclado legendario y gran durabilidad.',
    voiceFriendlyDescription:
      'Lenovo ThinkPad T14, portátil profesional con teclado cómodo y gran resistencia.',
    keywords: ['lenovo', 'thinkpad', 'portátil', 'ordenador', 'laptop', 'negocio'],
    specs: { color: 'Negro', processor: 'AMD Ryzen 7', memory: '16 GB', storage: '512 GB SSD' },
    images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop'],
  },
  {
    sku: 'APODS-PRO2-WHT',
    name: 'AirPods Pro 2',
    brand: 'Apple',
    categorySlug: 'auriculares',
    price: 279,
    stock: 40,
    description: 'Cancelación activa de ruido adaptativa y audio espacial personalizado.',
    voiceFriendlyDescription:
      'AirPods Pro 2 con cancelación de ruido activa y audio espacial.',
    keywords: ['airpods', 'apple', 'auriculares', 'cascos', 'inalámbricos', 'bluetooth'],
    specs: { color: 'Blanco', connectivity: 'Bluetooth 5.3', battery: '6 horas' },
    images: ['https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400&h=400&fit=crop'],
  },
  {
    sku: 'WH-1000XM5-BLK',
    name: 'Sony WH-1000XM5 Negro',
    brand: 'Sony',
    categorySlug: 'auriculares',
    price: 399,
    stock: 22,
    description: 'La mejor cancelación de ruido del mercado con sonido de alta fidelidad.',
    voiceFriendlyDescription:
      'Auriculares Sony WH-1000XM5 en negro con la mejor cancelación de ruido.',
    keywords: ['sony', 'wh-1000xm5', 'auriculares', 'cascos', 'diadema', 'noise cancelling'],
    specs: { color: 'Negro', connectivity: 'Bluetooth 5.2', battery: '30 horas' },
    images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=400&fit=crop'],
  },
  {
    sku: 'BOSE-QC45-WHT',
    name: 'Bose QuietComfort 45',
    brand: 'Bose',
    categorySlug: 'auriculares',
    price: 329,
    stock: 16,
    description: 'Confort todo el día con cancelación de ruido de renombre mundial.',
    voiceFriendlyDescription:
      'Bose QuietComfort 45, auriculares cómodos con cancelación de ruido Bose.',
    keywords: ['bose', 'quietcomfort', 'auriculares', 'cascos', 'diadema', 'viaje'],
    specs: { color: 'Blanco', connectivity: 'Bluetooth 5.1', battery: '24 horas' },
    images: ['https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=400&fit=crop'],
  },
  {
    sku: 'IPAD-AIR5-BLU',
    name: 'iPad Air 11" M2 Azul',
    brand: 'Apple',
    categorySlug: 'tablets',
    price: 749,
    stock: 14,
    description: 'Potencia del chip M2 en un diseño ultrafino y cinco colores vibrantes.',
    voiceFriendlyDescription:
      'iPad Air de 11 pulgadas con chip M2 en color azul, potente y fino.',
    keywords: ['ipad', 'apple', 'tablet', 'm2', 'pantalla táctil'],
    specs: { color: 'Azul', processor: 'Apple M2', memory: '128 GB', screen: '11 pulgadas' },
    images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=400&fit=crop'],
  },
  {
    sku: 'TAB-S9-FE-GRY',
    name: 'Samsung Galaxy Tab S9 FE Gris',
    brand: 'Samsung',
    categorySlug: 'tablets',
    price: 449,
    stock: 20,
    description: 'Tablet versátil con S Pen incluido y resistencia al agua IP68.',
    voiceFriendlyDescription:
      'Samsung Galaxy Tab S9 FE en gris con S Pen incluido y resistencia al agua.',
    keywords: ['samsung', 'galaxy tab', 'tablet', 's pen', 'android'],
    specs: { color: 'Gris', memory: '128 GB', screen: '10.9 pulgadas', battery: '8000 mAh' },
    images: ['https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=400&h=400&fit=crop'],
  },
  {
    sku: 'DELL-U2723QE',
    name: 'Dell UltraSharp U2723QE 27"',
    brand: 'Dell',
    categorySlug: 'monitores',
    price: 589,
    stock: 9,
    description: 'Monitor 4K USB-C con panel IPS Black y amplia gama de colores.',
    voiceFriendlyDescription:
      'Monitor Dell UltraSharp de 27 pulgadas 4K con panel IPS Black.',
    keywords: ['dell', 'monitor', 'pantalla', '4k', 'ultrasharp', 'usb-c'],
    specs: { size: '27 pulgadas', resolution: '4K UHD', panel: 'IPS Black' },
    images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=400&fit=crop'],
  },
  {
    sku: 'LG-27GP850-B',
    name: 'LG UltraGear 27GP850-B 27"',
    brand: 'LG',
    categorySlug: 'monitores',
    price: 349,
    stock: 13,
    description: 'Monitor gaming QHD con 165 Hz, 1 ms y compatibilidad NVIDIA G-SYNC.',
    voiceFriendlyDescription:
      'Monitor gaming LG UltraGear de 27 pulgadas QHD a 165 hercios.',
    keywords: ['lg', 'monitor', 'pantalla', 'gaming', 'qhd', '165hz'],
    specs: { size: '27 pulgadas', resolution: 'QHD', refreshRate: '165 Hz' },
    images: ['https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=400&h=400&fit=crop'],
  },
  {
    sku: 'MX-KEYS-S-BLK',
    name: 'Logitech MX Keys S',
    brand: 'Logitech',
    categorySlug: 'perifericos',
    price: 119,
    stock: 30,
    description: 'Teclado inalámbrico retroiluminado con teclas de bajo perfil.',
    voiceFriendlyDescription:
      'Teclado inalámbrico Logitech MX Keys S retroiluminado y confortable.',
    keywords: ['logitech', 'teclado', 'mx keys', 'inalámbrico', 'productividad'],
    specs: { color: 'Negro', connectivity: 'Bluetooth / USB receptor', layout: 'QWERTY' },
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop'],
  },
  {
    sku: 'MX-MASTER-3S',
    name: 'Logitech MX Master 3S',
    brand: 'Logitech',
    categorySlug: 'perifericos',
    price: 109,
    stock: 35,
    description: 'Ratón ergonómico premium con scroll electromagnético y clics silenciosos.',
    voiceFriendlyDescription:
      'Ratón Logitech MX Master 3S ergonómico con scroll electromagnético.',
    keywords: ['logitech', 'ratón', 'mx master', 'inalámbrico', 'productividad'],
    specs: { color: 'Gris', connectivity: 'Bluetooth / USB receptor', dpi: '8000' },
    images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop'],
  },
  {
    sku: 'GPRO-X-KBD',
    name: 'Logitech G Pro X Teclado Gaming',
    brand: 'Logitech',
    categorySlug: 'perifericos',
    price: 149,
    stock: 21,
    description: 'Teclado mecánico compacto diseñado para esports con switches intercambiables.',
    voiceFriendlyDescription:
      'Teclado gaming Logitech G Pro X mecánico y compacto para esports.',
    keywords: ['logitech', 'teclado', 'g pro', 'gaming', 'mecánico', 'esports'],
    specs: { color: 'Negro', connectivity: 'USB', switches: 'GX Blue' },
    images: ['https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400&h=400&fit=crop'],
  },
  {
    sku: 'LG-OLED48-C4',
    name: 'LG OLED C4 48"',
    brand: 'LG',
    categorySlug: 'televisores',
    price: 1299,
    stock: 6,
    description: 'Televisor OLED 4K con procesador α9 AI y frecuencia de 144 Hz.',
    voiceFriendlyDescription:
      'Televisor LG OLED C4 de 48 pulgadas 4K con procesador inteligente.',
    keywords: ['lg', 'televisor', 'tv', 'oled', '4k', 'smart tv'],
    specs: { size: '48 pulgadas', resolution: '4K', panel: 'OLED', refreshRate: '144 Hz' },
    images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=400&fit=crop'],
  },
  {
    sku: 'SONY-BRAVIA-7-55',
    name: 'Sony Bravia 7 55"',
    brand: 'Sony',
    categorySlug: 'televisores',
    price: 1499,
    stock: 5,
    description: 'Mini LED con brillo excepcional y sonido cinematico.',
    voiceFriendlyDescription:
      'Televisor Sony Bravia 7 de 55 pulgadas Mini LED con gran brillo.',
    keywords: ['sony', 'televisor', 'tv', 'bravia', 'mini led', '4k'],
    specs: { size: '55 pulgadas', resolution: '4K', panel: 'Mini LED' },
    images: ['https://images.unsplash.com/photo-1577979749830-f1d742b96791?w=400&h=400&fit=crop'],
  },
  {
    sku: 'FUJI-X100VI-SLV',
    name: 'Fujifilm X100VI Plata',
    brand: 'Fujifilm',
    categorySlug: 'camaras',
    price: 1599,
    stock: 4,
    description: 'Cámara compacta premium con sensor de 40 MP y simulaciones de película.',
    voiceFriendlyDescription:
      'Cámara Fujifilm X100VI en plata, compacta premium con 40 megapíxeles.',
    keywords: ['fujifilm', 'cámara', 'x100', 'compacta', 'fotografía'],
    specs: { color: 'Plata', sensor: '40 MP', lens: '23 mm f/2' },
    images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop'],
  },
  {
    sku: 'GOPRO-HERO12-BLK',
    name: 'GoPro HERO12 Black',
    brand: 'GoPro',
    categorySlug: 'camaras',
    price: 349,
    stock: 18,
    description: 'Cámara de acción con vídeo 5.3K, estabilización HyperSmooth 6.0.',
    voiceFriendlyDescription:
      'Cámara de acción GoPro HERO12 Black con vídeo 5.3K y gran estabilización.',
    keywords: ['gopro', 'cámara', 'hero', 'acción', 'deportes', 'aventura'],
    specs: { color: 'Negro', video: '5.3K', stabilization: 'HyperSmooth 6.0' },
    images: ['https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=400&h=400&fit=crop'],
  },
];

const seed = async () => {
  try {
    await connectDB();

    // Limpiar colecciones
    await Category.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({ role: { $ne: 'admin' } });

    // Insertar categorías
    const categories = await Category.insertMany(categoriesData);
    const categoryMap = categories.reduce((map, cat) => {
      map[cat.slug] = cat._id;
      return map;
    }, {});

    // Mapear productos con ObjectId de categoría
    const productsToInsert = productsData.map((p) => ({
      ...p,
      category: categoryMap[p.categorySlug],
    }));

    await Product.insertMany(productsToInsert);

    logger.info(`Seed completado: ${categories.length} categorías y ${productsToInsert.length} productos insertados.`);
    process.exit(0);
  } catch (error) {
    logger.error('Error en el seed:', error.message);
    process.exit(1);
  }
};

seed();
