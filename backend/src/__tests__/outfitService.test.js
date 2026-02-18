/**
 * 搭配服务单元测试
 */
const { 
  generateOutfit, 
  calculateOutfitScore, 
  getColorScore,
  colorCompatibility 
} = require('../services/outfitService');

describe('OutfitService', () => {
  // 模拟衣物数据
  const mockClothes = [
    { _id: '1', name: '白色T恤', category: 'tops', color: 'white' },
    { _id: '2', name: '黑色牛仔裤', category: 'bottoms', color: 'black' },
    { _id: '3', name: '白色运动鞋', category: 'shoes', color: 'white' },
    { _id: '4', name: '红色连衣裙', category: 'dresses', color: 'red' },
    { _id: '5', name: '灰色外套', category: 'outerwear', color: 'gray' },
    { _id: '6', name: '米色手提包', category: 'accessories', color: 'beige' }
  ];

  describe('getColorScore', () => {
    test('完美搭配应返回100分', () => {
      expect(getColorScore('black', 'white')).toBe(100);
      expect(getColorScore('white', 'black')).toBe(100);
      expect(getColorScore('navy', 'white')).toBe(100);
    });

    test('良好搭配应返回80分', () => {
      expect(getColorScore('black', 'red')).toBe(80);
      expect(getColorScore('white', 'blue')).toBe(80);
    });

    test('中性搭配应返回60分', () => {
      expect(getColorScore('black', 'brown')).toBe(60);
    });

    test('未知颜色应返回默认分数', () => {
      expect(getColorScore('unknown', 'white')).toBe(50);
    });
  });

  describe('calculateOutfitScore', () => {
    test('单件衣物应返回0分', () => {
      expect(calculateOutfitScore([mockClothes[0]])).toBe(0);
    });

    test('两件衣物应计算正确分数', () => {
      const items = [
        { color: 'white' },
        { color: 'black' }
      ];
      expect(calculateOutfitScore(items)).toBe(100);
    });

    test('多件衣物应计算平均分数', () => {
      const items = [
        { color: 'white' },
        { color: 'black' },
        { color: 'gray' }
      ];
      const score = calculateOutfitScore(items);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe('generateOutfit', () => {
    test('衣物少于2件应抛出错误', () => {
      expect(() => generateOutfit([mockClothes[0]])).toThrow('需要至少2件衣物');
    });

    test('应生成包含多件衣物的搭配', () => {
      const result = generateOutfit(mockClothes);
      
      expect(result).toHaveProperty('items');
      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('type');
      expect(result.items.length).toBeGreaterThanOrEqual(2);
    });

    test('应返回有效的搭配分数', () => {
      const result = generateOutfit(mockClothes);
      
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });

    test('裙装搭配应包含裙子', () => {
      const dressOnly = [
        { _id: '1', category: 'dresses', color: 'red' },
        { _id: '2', category: 'shoes', color: 'black' }
      ];
      const result = generateOutfit(dressOnly);
      
      const hasDress = result.items.some(item => item.category === 'dresses');
      expect(hasDress).toBe(true);
    });

    test('分体搭配应包含上衣和下装', () => {
      const separates = [
        { _id: '1', category: 'tops', color: 'white' },
        { _id: '2', category: 'bottoms', color: 'black' },
        { _id: '3', category: 'shoes', color: 'white' }
      ];
      const result = generateOutfit(separates);
      
      const hasTop = result.items.some(item => item.category === 'tops');
      const hasBottom = result.items.some(item => item.category === 'bottoms');
      expect(hasTop || result.type === 'random').toBe(true);
      expect(hasBottom || result.type === 'random').toBe(true);
    });

    test('季节过滤应正常工作', () => {
      const seasonalClothes = [
        { _id: '1', category: 'tops', color: 'white', season: ['summer'] },
        { _id: '2', category: 'bottoms', color: 'black', season: ['summer'] },
        { _id: '3', category: 'outerwear', color: 'gray', season: ['winter'] }
      ];
      
      const result = generateOutfit(seasonalClothes, { season: 'summer' });
      expect(result.items.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('colorCompatibility', () => {
    test('应包含所有基本颜色', () => {
      const basicColors = ['black', 'white', 'gray', 'navy', 'blue', 'beige', 'brown', 'red', 'pink'];
      
      basicColors.forEach(color => {
        expect(colorCompatibility).toHaveProperty(color);
        expect(colorCompatibility[color]).toHaveProperty('perfect');
        expect(colorCompatibility[color]).toHaveProperty('good');
      });
    });
  });
});
