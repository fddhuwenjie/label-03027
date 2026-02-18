/**
 * 应用配置管理
 */
require('dotenv').config();

const config = {
  // 服务器配置
  server: {
    port: parseInt(process.env.PORT, 10) || 3000,
    env: process.env.NODE_ENV || 'development'
  },

  // 数据库配置
  database: {
    uri: process.env.MONGO_URI || 'mongodb://localhost:27017/wardrobe',
    options: {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    }
  },

  // JWT配置
  jwt: {
    secret: process.env.JWT_SECRET || 'wardrobe-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },

  // 上传配置
  upload: {
    maxSize: parseInt(process.env.UPLOAD_MAX_SIZE, 10) || 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    directory: process.env.UPLOAD_DIR || 'uploads'
  },

  // 日志配置
  log: {
    level: process.env.LOG_LEVEL || 'info'
  }
};

module.exports = config;
