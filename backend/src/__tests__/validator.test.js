/**
 * 校验工具单元测试
 */
const { validators } = require('../utils/validator');

describe('Validators', () => {
  describe('isEmail', () => {
    test('有效邮箱应返回true', () => {
      expect(validators.isEmail('test@example.com')).toBe(true);
      expect(validators.isEmail('user.name@domain.co')).toBe(true);
      expect(validators.isEmail('user+tag@example.org')).toBe(true);
    });

    test('无效邮箱应返回false', () => {
      expect(validators.isEmail('invalid')).toBe(false);
      expect(validators.isEmail('invalid@')).toBe(false);
      expect(validators.isEmail('@domain.com')).toBe(false);
      expect(validators.isEmail('user@.com')).toBe(false);
      expect(validators.isEmail('')).toBe(false);
    });
  });

  describe('isValidPassword', () => {
    test('6位及以上密码应返回true', () => {
      expect(validators.isValidPassword('123456')).toBe(true);
      expect(validators.isValidPassword('password123')).toBe(true);
      expect(validators.isValidPassword('abcdefghij')).toBe(true);
    });

    test('少于6位密码应返回false', () => {
      expect(validators.isValidPassword('12345')).toBe(false);
      expect(validators.isValidPassword('abc')).toBe(false);
      expect(validators.isValidPassword('')).toBe(false);
    });

    test('非字符串应返回false', () => {
      expect(validators.isValidPassword(123456)).toBe(false);
      expect(validators.isValidPassword(null)).toBe(false);
      expect(validators.isValidPassword(undefined)).toBe(false);
    });
  });

  describe('isValidName', () => {
    test('2-20字符的名称应返回true', () => {
      expect(validators.isValidName('张三')).toBe(true);
      expect(validators.isValidName('John')).toBe(true);
      expect(validators.isValidName('A very long username')).toBe(true);
    });

    test('少于2字符应返回false', () => {
      expect(validators.isValidName('A')).toBe(false);
      expect(validators.isValidName('')).toBe(false);
    });

    test('超过20字符应返回false', () => {
      expect(validators.isValidName('A'.repeat(21))).toBe(false);
    });

    test('空白字符应被trim后判断', () => {
      expect(validators.isValidName('  AB  ')).toBe(true);
      expect(validators.isValidName('   ')).toBe(false);
    });
  });

  describe('isValidObjectId', () => {
    test('有效ObjectId应返回true', () => {
      expect(validators.isValidObjectId('507f1f77bcf86cd799439011')).toBe(true);
      expect(validators.isValidObjectId('000000000000000000000000')).toBe(true);
    });

    test('无效ObjectId应返回false', () => {
      expect(validators.isValidObjectId('invalid')).toBe(false);
      expect(validators.isValidObjectId('507f1f77bcf86cd79943901')).toBe(false); // 23位
      expect(validators.isValidObjectId('507f1f77bcf86cd7994390111')).toBe(false); // 25位
      expect(validators.isValidObjectId('')).toBe(false);
    });
  });

  describe('isValidCategory', () => {
    test('有效分类应返回true', () => {
      const validCategories = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'];
      validCategories.forEach(cat => {
        expect(validators.isValidCategory(cat)).toBe(true);
      });
    });

    test('无效分类应返回false', () => {
      expect(validators.isValidCategory('invalid')).toBe(false);
      expect(validators.isValidCategory('TOPS')).toBe(false);
      expect(validators.isValidCategory('')).toBe(false);
    });
  });

  describe('isValidColor', () => {
    test('有效颜色应返回true', () => {
      const validColors = ['black', 'white', 'gray', 'navy', 'blue', 'beige', 'brown', 'red', 'pink', 'green'];
      validColors.forEach(color => {
        expect(validators.isValidColor(color)).toBe(true);
      });
    });

    test('无效颜色应返回false', () => {
      expect(validators.isValidColor('invalid')).toBe(false);
      expect(validators.isValidColor('BLACK')).toBe(false);
      expect(validators.isValidColor('')).toBe(false);
    });
  });

  describe('isValidSeason', () => {
    test('有效季节数组应返回true', () => {
      expect(validators.isValidSeason(['spring'])).toBe(true);
      expect(validators.isValidSeason(['spring', 'summer'])).toBe(true);
      expect(validators.isValidSeason(['spring', 'summer', 'autumn', 'winter'])).toBe(true);
      expect(validators.isValidSeason([])).toBe(true);
    });

    test('无效季节应返回false', () => {
      expect(validators.isValidSeason(['invalid'])).toBe(false);
      expect(validators.isValidSeason(['Spring'])).toBe(false);
      expect(validators.isValidSeason('spring')).toBe(false); // 非数组
    });
  });
});
