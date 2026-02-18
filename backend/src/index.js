const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const config = require('./config');
const logger = require('./utils/logger');
const { errorHandler } = require('./utils/errorHandler');

const authRoutes = require('./routes/auth');
const clothesRoutes = require('./routes/clothes');
const outfitRoutes = require('./routes/outfits');
const userRoutes = require('./routes/users');

const app = express();

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(logger.requestLogger);
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/clothes', clothesRoutes);
app.use('/api/outfits', outfitRoutes);
app.use('/api/users', userRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    env: config.server.env
  });
});

// API 文档入口
app.get('/api', (req, res) => {
  res.json({
    name: '女朋友专属橱窗 API',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': '用户注册',
        'POST /api/auth/login': '用户登录',
        'POST /api/auth/init': '初始化测试账号'
      },
      clothes: {
        'GET /api/clothes': '获取衣物列表',
        'POST /api/clothes': '添加衣物（需上传图片）',
        'PUT /api/clothes/:id': '更新衣物',
        'DELETE /api/clothes/:id': '删除衣物'
      },
      outfits: {
        'GET /api/outfits': '获取搭配列表',
        'POST /api/outfits': '创建搭配',
        'POST /api/outfits/generate': '自动生成搭配',
        'PUT /api/outfits/:id': '更新搭配',
        'DELETE /api/outfits/:id': '删除搭配'
      },
      users: {
        'GET /api/users/me': '获取当前用户信息',
        'PUT /api/users/me': '更新用户信息',
        'GET /api/users': '获取所有用户（管理员）',
        'GET /api/users/stats': '获取统计数据（管理员）',
        'DELETE /api/users/:id': '删除用户（管理员）'
      }
    }
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在', code: 'NOT_FOUND' });
});

// 错误处理
app.use(errorHandler);

// 数据库连接和服务启动
mongoose.connect(config.database.uri, config.database.options)
  .then(() => {
    logger.info('MongoDB 连接成功', { uri: config.database.uri.replace(/\/\/.*@/, '//***@') });
    
    app.listen(config.server.port, () => {
      logger.info(`服务器启动成功`, { 
        port: config.server.port, 
        env: config.server.env 
      });
    });
  })
  .catch(err => {
    logger.error('MongoDB 连接失败', { error: err.message });
    process.exit(1);
  });

// 优雅关闭
process.on('SIGTERM', () => {
  logger.info('收到 SIGTERM 信号，准备关闭服务');
  mongoose.connection.close();
  process.exit(0);
});
