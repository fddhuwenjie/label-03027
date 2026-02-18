/**
 * 输入校验工具
 */

const validators = {
  // 邮箱校验
  isEmail: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // 密码强度校验（至少6位）
  isValidPassword: (password) => {
    return typeof password === 'string' && password.length >= 6;
  },

  // 用户名校验（2-20字符）
  isValidName: (name) => {
    return typeof name === 'string' && name.trim().length >= 2 && name.trim().length <= 20;
  },

  // MongoDB ObjectId 校验
  isValidObjectId: (id) => {
    return /^[0-9a-fA-F]{24}$/.test(id);
  },

  // 衣物分类校验
  isValidCategory: (category) => {
    const validCategories = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'];
    return validCategories.includes(category);
  },

  // 颜色校验
  isValidColor: (color) => {
    const validColors = ['black', 'white', 'gray', 'navy', 'blue', 'beige', 'brown', 'red', 'pink', 'green', 'yellow', 'purple', 'orange'];
    return validColors.includes(color);
  },

  // 季节校验
  isValidSeason: (season) => {
    const validSeasons = ['spring', 'summer', 'autumn', 'winter'];
    return Array.isArray(season) && season.every(s => validSeasons.includes(s));
  }
};

// 校验中间件生成器
const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} 是必填项`);
        continue;
      }

      if (value !== undefined && value !== null && value !== '') {
        if (rules.type === 'email' && !validators.isEmail(value)) {
          errors.push(`${field} 格式不正确`);
        }
        if (rules.type === 'password' && !validators.isValidPassword(value)) {
          errors.push(`${field} 至少需要6个字符`);
        }
        if (rules.type === 'name' && !validators.isValidName(value)) {
          errors.push(`${field} 长度需要在2-20个字符之间`);
        }
        if (rules.type === 'category' && !validators.isValidCategory(value)) {
          errors.push(`${field} 不是有效的分类`);
        }
        if (rules.type === 'color' && !validators.isValidColor(value)) {
          errors.push(`${field} 不是有效的颜色`);
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    next();
  };
};

module.exports = { validators, validate };
