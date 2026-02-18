const jwt = require('jsonwebtoken');
const config = require('../config');
const { errors } = require('../utils/errorHandler');

/**
 * 用户认证中间件
 */
const auth = (req, res, next) => {
  const authHeader = req.header('Authorization');
  
  if (!authHeader) {
    return next(errors.unauthorized('请先登录'));
  }

  const token = authHeader.replace('Bearer ', '');
  
  if (!token) {
    return next(errors.unauthorized('请先登录'));
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(errors.unauthorized('登录已过期，请重新登录'));
    }
    return next(errors.unauthorized('无效的登录凭证'));
  }
};

/**
 * 管理员认证中间件
 */
const adminAuth = (req, res, next) => {
  auth(req, res, (err) => {
    if (err) return next(err);
    
    if (req.user.role !== 'admin') {
      return next(errors.forbidden('需要管理员权限'));
    }
    next();
  });
};

module.exports = { auth, adminAuth };
