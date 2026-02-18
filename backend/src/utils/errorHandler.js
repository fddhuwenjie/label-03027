/**
 * 统一错误处理
 */
const logger = require('./logger');

// 自定义错误类
class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// 常用错误
const errors = {
  badRequest: (message = '请求参数错误') => new AppError(message, 400, 'BAD_REQUEST'),
  unauthorized: (message = '未授权访问') => new AppError(message, 401, 'UNAUTHORIZED'),
  forbidden: (message = '禁止访问') => new AppError(message, 403, 'FORBIDDEN'),
  notFound: (message = '资源不存在') => new AppError(message, 404, 'NOT_FOUND'),
  conflict: (message = '资源冲突') => new AppError(message, 409, 'CONFLICT'),
  internal: (message = '服务器内部错误') => new AppError(message, 500, 'INTERNAL_ERROR')
};

// 错误处理中间件
const errorHandler = (err, req, res, next) => {
  // 记录错误日志
  logger.error(err.message, {
    stack: err.stack,
    path: req.path,
    method: req.method,
    body: req.body,
    userId: req.user?.id
  });

  // Mongoose 验证错误
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      error: messages[0],
      code: 'VALIDATION_ERROR'
    });
  }

  // Mongoose 重复键错误
  if (err.code === 11000) {
    return res.status(409).json({
      error: '该记录已存在',
      code: 'DUPLICATE_ERROR'
    });
  }

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: '无效的令牌',
      code: 'INVALID_TOKEN'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: '令牌已过期',
      code: 'TOKEN_EXPIRED'
    });
  }

  // 自定义错误
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code
    });
  }

  // 未知错误
  res.status(500).json({
    error: '服务器内部错误',
    code: 'INTERNAL_ERROR'
  });
};

// 异步处理包装器
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = { AppError, errors, errorHandler, asyncHandler };
