/**
 * 搭配推荐服务
 * 基于多维度规则的智能搭配算法
 */

// 颜色搭配规则（扩展版）
const colorCompatibility = {
  black: { perfect: ['white', 'gray', 'beige'], good: ['red', 'pink', 'blue', 'navy'], neutral: ['brown', 'green'] },
  white: { perfect: ['black', 'navy', 'gray'], good: ['blue', 'red', 'pink', 'beige'], neutral: ['brown', 'green', 'any'] },
  gray: { perfect: ['white', 'black', 'pink'], good: ['blue', 'navy', 'red'], neutral: ['beige', 'brown'] },
  navy: { perfect: ['white', 'beige', 'gray'], good: ['pink', 'red', 'brown'], neutral: ['black', 'blue'] },
  blue: { perfect: ['white', 'beige', 'gray'], good: ['brown', 'navy', 'pink'], neutral: ['black', 'green'] },
  beige: { perfect: ['white', 'brown', 'navy'], good: ['black', 'blue', 'gray'], neutral: ['pink', 'green'] },
  brown: { perfect: ['white', 'beige', 'blue'], good: ['gray', 'navy', 'green'], neutral: ['black', 'pink'] },
  red: { perfect: ['white', 'black', 'gray'], good: ['navy', 'beige', 'blue'], neutral: ['brown'] },
  pink: { perfect: ['white', 'gray', 'navy'], good: ['black', 'beige', 'blue'], neutral: ['brown'] },
  green: { perfect: ['white', 'beige', 'brown'], good: ['gray', 'navy', 'black'], neutral: ['blue'] },
  yellow: { perfect: ['white', 'navy', 'gray'], good: ['black', 'blue', 'brown'], neutral: ['beige'] },
  purple: { perfect: ['white', 'gray', 'black'], good: ['beige', 'pink', 'navy'], neutral: ['blue'] },
  orange: { perfect: ['white', 'navy', 'brown'], good: ['black', 'beige', 'blue'], neutral: ['gray'] }
};

// 风格搭配规则
const styleRules = {
  casual: ['tops', 'bottoms', 'shoes'],
  formal: ['tops', 'bottoms', 'shoes', 'accessories'],
  dress: ['dresses', 'shoes', 'accessories']
};

// 季节权重
const seasonWeight = {
  spring: { outerwear: 0.3, tops: 0.8, dresses: 0.7 },
  summer: { outerwear: 0.1, tops: 1.0, dresses: 1.0 },
  autumn: { outerwear: 0.6, tops: 0.8, dresses: 0.5 },
  winter: { outerwear: 1.0, tops: 0.6, dresses: 0.3 }
};

/**
 * 计算两个颜色的搭配分数
 */
function getColorScore(color1, color2) {
  const rules = colorCompatibility[color1];
  if (!rules) return 50;
  
  if (rules.perfect.includes(color2)) return 100;
  if (rules.good.includes(color2)) return 80;
  if (rules.neutral.includes(color2) || rules.neutral.includes('any')) return 60;
  return 40;
}

/**
 * 计算整套搭配的综合分数
 */
function calculateOutfitScore(items) {
  if (items.length < 2) return 0;
  
  let totalScore = 0;
  let comparisons = 0;
  
  // 计算所有单品之间的颜色搭配分数
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      totalScore += getColorScore(items[i].color, items[j].color);
      comparisons++;
    }
  }
  
  return comparisons > 0 ? Math.round(totalScore / comparisons) : 0;
}

/**
 * 智能搭配生成
 */
function generateOutfit(clothes, options = {}) {
  const { season = null, occasion = 'casual' } = options;
  
  if (clothes.length < 2) {
    throw new Error('需要至少2件衣物才能生成搭配');
  }

  // 按类别分组
  const byCategory = {
    tops: clothes.filter(c => c.category === 'tops'),
    bottoms: clothes.filter(c => c.category === 'bottoms'),
    dresses: clothes.filter(c => c.category === 'dresses'),
    outerwear: clothes.filter(c => c.category === 'outerwear'),
    shoes: clothes.filter(c => c.category === 'shoes'),
    accessories: clothes.filter(c => c.category === 'accessories')
  };

  // 根据季节过滤
  if (season) {
    Object.keys(byCategory).forEach(cat => {
      byCategory[cat] = byCategory[cat].filter(item => 
        !item.season || item.season.length === 0 || item.season.includes(season)
      );
    });
  }

  const candidates = [];

  // 策略1: 裙装搭配
  if (byCategory.dresses.length > 0) {
    byCategory.dresses.forEach(dress => {
      const outfit = [dress];
      
      // 找最搭配的鞋子
      if (byCategory.shoes.length > 0) {
        const bestShoe = findBestMatch(dress, byCategory.shoes);
        if (bestShoe) outfit.push(bestShoe);
      }
      
      // 可选配饰
      if (byCategory.accessories.length > 0 && Math.random() > 0.5) {
        const bestAcc = findBestMatch(dress, byCategory.accessories);
        if (bestAcc) outfit.push(bestAcc);
      }

      if (outfit.length >= 2) {
        candidates.push({
          items: outfit,
          score: calculateOutfitScore(outfit),
          type: 'dress'
        });
      }
    });
  }

  // 策略2: 上下装搭配
  if (byCategory.tops.length > 0 && byCategory.bottoms.length > 0) {
    byCategory.tops.forEach(top => {
      // 找最搭配的下装
      const bestBottom = findBestMatch(top, byCategory.bottoms);
      if (!bestBottom) return;

      const outfit = [top, bestBottom];

      // 找最搭配的鞋子
      if (byCategory.shoes.length > 0) {
        const bestShoe = findBestMatchForOutfit(outfit, byCategory.shoes);
        if (bestShoe) outfit.push(bestShoe);
      }

      // 季节性外套
      if (byCategory.outerwear.length > 0 && (season === 'autumn' || season === 'winter' || Math.random() > 0.7)) {
        const bestOuter = findBestMatchForOutfit(outfit, byCategory.outerwear);
        if (bestOuter) outfit.push(bestOuter);
      }

      candidates.push({
        items: outfit,
        score: calculateOutfitScore(outfit),
        type: 'separates'
      });
    });
  }

  if (candidates.length === 0) {
    // 降级策略：随机组合
    const available = clothes.slice(0, Math.min(3, clothes.length));
    return {
      items: available,
      score: calculateOutfitScore(available),
      type: 'random'
    };
  }

  // 按分数排序，选择最佳或随机选择高分搭配
  candidates.sort((a, b) => b.score - a.score);
  
  // 从前3个高分搭配中随机选择，增加多样性
  const topCandidates = candidates.slice(0, Math.min(3, candidates.length));
  const selected = topCandidates[Math.floor(Math.random() * topCandidates.length)];

  return selected;
}

/**
 * 找到与目标单品最搭配的物品
 */
function findBestMatch(target, items) {
  if (items.length === 0) return null;
  
  let bestItem = null;
  let bestScore = -1;

  items.forEach(item => {
    const score = getColorScore(target.color, item.color);
    // 添加随机因素增加多样性
    const adjustedScore = score + Math.random() * 10;
    if (adjustedScore > bestScore) {
      bestScore = adjustedScore;
      bestItem = item;
    }
  });

  return bestItem;
}

/**
 * 找到与整套搭配最协调的物品
 */
function findBestMatchForOutfit(outfit, items) {
  if (items.length === 0) return null;

  let bestItem = null;
  let bestScore = -1;

  items.forEach(item => {
    let totalScore = 0;
    outfit.forEach(outfitItem => {
      totalScore += getColorScore(outfitItem.color, item.color);
    });
    const avgScore = totalScore / outfit.length + Math.random() * 10;
    
    if (avgScore > bestScore) {
      bestScore = avgScore;
      bestItem = item;
    }
  });

  return bestItem;
}

module.exports = {
  generateOutfit,
  calculateOutfitScore,
  getColorScore,
  colorCompatibility
};
