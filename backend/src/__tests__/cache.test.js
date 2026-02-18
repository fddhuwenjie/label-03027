/**
 * 缓存工具单元测试
 */
const { cache } = require('../utils/cache');

describe('MemoryCache', () => {
  beforeEach(() => {
    cache.clear();
  });

  describe('set and get', () => {
    test('应能设置和获取缓存', () => {
      cache.set('test-key', { data: 'test' });
      const result = cache.get('test-key');
      
      expect(result).toEqual({ data: 'test' });
    });

    test('不存在的键应返回null', () => {
      const result = cache.get('non-existent');
      expect(result).toBeNull();
    });

    test('过期的缓存应返回null', async () => {
      cache.set('expire-key', 'value', 0.1); // 0.1秒过期
      
      await new Promise(resolve => setTimeout(resolve, 150));
      
      const result = cache.get('expire-key');
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    test('应能删除指定缓存', () => {
      cache.set('delete-key', 'value');
      cache.delete('delete-key');
      
      expect(cache.get('delete-key')).toBeNull();
    });
  });

  describe('deleteByPrefix', () => {
    test('应能按前缀删除缓存', () => {
      cache.set('user:1:profile', 'data1');
      cache.set('user:1:settings', 'data2');
      cache.set('user:2:profile', 'data3');
      cache.set('other:key', 'data4');

      cache.deleteByPrefix('user:1');

      expect(cache.get('user:1:profile')).toBeNull();
      expect(cache.get('user:1:settings')).toBeNull();
      expect(cache.get('user:2:profile')).toEqual('data3');
      expect(cache.get('other:key')).toEqual('data4');
    });
  });

  describe('generateKey', () => {
    test('应生成一致的缓存键', () => {
      const key1 = cache.generateKey('prefix', { a: 1, b: 2 });
      const key2 = cache.generateKey('prefix', { a: 1, b: 2 });
      
      expect(key1).toBe(key2);
    });

    test('不同参数应生成不同的键', () => {
      const key1 = cache.generateKey('prefix', { a: 1 });
      const key2 = cache.generateKey('prefix', { a: 2 });
      
      expect(key1).not.toBe(key2);
    });
  });

  describe('stats', () => {
    test('应返回正确的统计信息', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      const stats = cache.stats();
      
      expect(stats.size).toBe(2);
      expect(stats.ttl).toBeGreaterThan(0);
    });
  });

  describe('clear', () => {
    test('应清空所有缓存', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      cache.clear();
      
      expect(cache.stats().size).toBe(0);
    });
  });
});
