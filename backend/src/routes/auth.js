const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');
const logger = require('../utils/logger');
const { asyncHandler, errors } = require('../utils/errorHandler');
const { validate } = require('../utils/validator');

const router = express.Router();

// 注册校验规则
const registerSchema = {
  email: { required: true, type: 'email' },
  password: { required: true, type: 'password' },
  name: { required: true, type: 'name' }
};

// 登录校验规则
const loginSchema = {
  email: { required: true },
  password: { required: true }
};

/**
 * @api {post} /api/auth/register 用户注册
 * @apiBody {String} email 邮箱
 * @apiBody {String} password 密码（至少6位）
 * @apiBody {String} name 用户名（2-20字符）
 */
router.post('/register', validate(registerSchema), asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    throw errors.conflict('该邮箱已被注册');
  }

  const user = new User({ 
    email: email.toLowerCase(), 
    password, 
    name: name.trim() 
  });
  await user.save();

  logger.info('新用户注册', { userId: user._id, email: user.email });

  const token = jwt.sign(
    { id: user._id, role: user.role }, 
    config.jwt.secret, 
    { expiresIn: config.jwt.expiresIn }
  );

  res.status(201).json({ 
    token, 
    user: { 
      id: user._id, 
      email: user.email, 
      name: user.name, 
      role: user.role 
    } 
  });
}));

/**
 * @api {post} /api/auth/login 用户登录
 * @apiBody {String} email 邮箱
 * @apiBody {String} password 密码
 */
router.post('/login', validate(loginSchema), asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw errors.unauthorized('邮箱或密码错误');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw errors.unauthorized('邮箱或密码错误');
  }

  logger.info('用户登录', { userId: user._id, email: user.email });

  const token = jwt.sign(
    { id: user._id, role: user.role }, 
    config.jwt.secret, 
    { expiresIn: config.jwt.expiresIn }
  );

  res.json({ 
    token, 
    user: { 
      id: user._id, 
      email: user.email, 
      name: user.name, 
      role: user.role 
    } 
  });
}));

/**
 * @api {post} /api/auth/init 初始化测试账号（仅开发环境）
 */
router.post('/init', asyncHandler(async (req, res) => {
  if (config.server.env !== 'development') {
    throw errors.forbidden('此接口仅在开发环境可用');
  }

  let created = [];

  const adminExists = await User.findOne({ email: 'admin' });
  if (!adminExists) {
    await new User({ 
      email: 'admin', 
      password: 'admin123', 
      name: 'Admin', 
      role: 'admin' 
    }).save();
    created.push('admin');
  }

  const demoExists = await User.findOne({ email: 'demo@example.com' });
  if (!demoExists) {
    await new User({ 
      email: 'demo@example.com', 
      password: 'demo123', 
      name: 'Demo User' 
    }).save();
    created.push('demo@example.com');
  }

  logger.info('初始化测试账号', { created });
  res.json({ message: '初始化完成', created });
}));

module.exports = router;
