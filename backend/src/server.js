const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');
const logger = require('./utils/logger');

const startServer = async () => {
  await connectDB();

  app.listen(env.PORT, () => {
    logger.info(`Servidor ejecutándose en el puerto ${env.PORT}`);
    logger.info(`Documentación Swagger disponible en http://localhost:${env.PORT}/api-docs`);
  });
};

startServer();
