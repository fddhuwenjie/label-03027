/**
 * 简单的内存缓存实现
 * 生产环境建议使用 Redis
 */
const logger = require('./logger');

class MemoryCache {
  constructor() {
    this.cache = new Map();
    this.ttl = parseInt(process.env.CACHE_TTL, 10) || 300; // 默认5分钟
    
    // 定期清理过期缓存
    setInterval(() => this.cleanup(), 60000);
  }

  /**
   * 生成缓存键
   */
  generateKey(prefix, params) {
    return `${prefix}:${JSON.stringify(params)}`;
  }

  /**
   * 获取缓存
   */
  get(key) {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    logger.debug('缓存命中', { key });
    return item.value;
  }

  /**
   * 设置缓存
   */
  set(key, value, ttl = this.ttl) {
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttl * 1000
    });
    logger.debug('缓存设置', { key, ttl });
  }

  /**
   * 删除缓存
   */
  delete(key) {
    this.cache.delete(key);
  }

  /**
   * 按前缀删除缓存
   */
  deleteByPrefix(prefix) {
    let count = 0;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
        count++;
      }
    }
    logger.debug('批量删除缓存', { prefix, count });
  }

  /**
   * 清理过期缓存
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug('清理过期缓存', { count: cleaned });
    }
  }

  /**
   * 清空所有缓存
   */
  clear() {
    this.cache.clear();
    logger.info('缓存已清空');
  }

  /**
   * 获取缓存统计
   */
  stats() {
    return {
      size: this.cache.size,
      ttl: this.ttl
    };
  }
}

// 缓存中间件
const cacheMiddleware = (prefix, ttl) => {
  return (req, res, next) => {
    // 只缓存 GET 请求
    if (req.method !== 'GET') {
      return next();
    }

    const key = cache.generateKey(prefix, {
      url: req.originalUrl,
      userId: req.user?.id
    });

    const cached = cache.get(key);
    if (cached) {
      return res.json(cached);
    }

    // 重写 res.json 以缓存响应
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      if (res.statusCode === 200) {
        cache.set(key, data, ttl);
      }
      return originalJson(data);
    };

    next();
  };
};

const cache = new MemoryCache();

module.exports = { cache, cacheMiddleware };
