const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'VoiceCommerce API',
      version: '1.0.0',
      description:
        'API RESTful para un ecommerce de tecnología orientado a la integración con Voice Commerce.',
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/voice/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = specs;
