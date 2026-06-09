require('dotenv').config();

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 3000,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/voicecommerce',
  JWT_SECRET: process.env.JWT_SECRET || 'defaultsecret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
};
