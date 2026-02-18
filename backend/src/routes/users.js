const express = require('express');
const User = require('../models/User');
const Clothes = require('../models/Clothes');
const Outfit = require('../models/Outfit');
const { auth, adminAuth } = require('../middleware/auth');
const logger = require('../utils/logger');
const { asyncHandler, errors } = require('../utils/errorHandler');
const { validators } = require('../utils/validator');

const router = express.Router();

/**
 * @api {get} /api/users/me 获取当前用户信息
 */
router.get('/me', auth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  
  if (!user) {
    throw errors.notFound('用户不存在');
  }

  const [clothesCount, outfitsCount] = await Promise.all([
    Clothes.countDocuments({ userId: req.user.id }),
    Outfit.countDocuments({ userId: req.user.id })
  ]);

  res.json({ 
    ...user.toObject(), 
    clothesCount, 
    outfitsCount 
  });
}));

/**
 * @api {put} /api/users/me 更新当前用户信息
 * @apiBody {String} [name] 用户名
 * @apiBody {String} [avatar] 头像URL
 */
router.put('/me', auth, asyncHandler(async (req, res) => {
  const { name, avatar } = req.body;
  const updates = {};

  if (name !== undefined) {
    if (!validators.isValidName(name)) {
      throw errors.badRequest('用户名长度需要在2-20个字符之间');
    }
    updates.name = name.trim();
  }

  if (avatar !== undefined) {
    updates.avatar = avatar;
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    updates,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw errors.notFound('用户不存在');
  }

  logger.info('更新用户信息', { userId: user._id });
  res.json(user);
}));

/**
 * @api {get} /api/users 获取所有用户（管理员）
 */
router.get('/', adminAuth, asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  
  const query = {};
  if (search) {
    query.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') }
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  // 获取每个用户的统计数据
  const usersWithStats = await Promise.all(users.map(async (user) => {
    const [clothesCount, outfitsCount] = await Promise.all([
      Clothes.countDocuments({ userId: user._id }),
      Outfit.countDocuments({ userId: user._id })
    ]);
    return { 
      ...user.toObject(), 
      clothesCount, 
      outfitsCount 
    };
  }));

  const total = await User.countDocuments(query);

  res.json({
    users: usersWithStats,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
}));

/**
 * @api {get} /api/users/stats 获取统计数据（管理员）
 */
router.get('/stats', adminAuth, asyncHandler(async (req, res) => {
  const [totalUsers, totalClothes, totalOutfits] = await Promise.all([
    User.countDocuments(),
    Clothes.countDocuments(),
    Outfit.countDocuments()
  ]);

  const recentUsers = await User.find()
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(5);

  // 按分类统计衣物
  const clothesByCategory = await Clothes.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]);

  // 按颜色统计衣物
  const clothesByColor = await Clothes.aggregate([
    { $group: { _id: '$color', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);

  res.json({ 
    totalUsers, 
    totalClothes, 
    totalOutfits, 
    recentUsers,
    clothesByCategory,
    clothesByColor
  });
}));

/**
 * @api {delete} /api/users/:id 删除用户（管理员）
 */
router.delete('/:id', adminAuth, asyncHandler(async (req, res) => {
  if (!validators.isValidObjectId(req.params.id)) {
    throw errors.badRequest('无效的ID格式');
  }

  const user = await User.findById(req.params.id);
  
  if (!user) {
    throw errors.notFound('用户不存在');
  }

  if (user.role === 'admin') {
    throw errors.forbidden('不能删除管理员账号');
  }

  // 删除用户的所有数据
  await Promise.all([
    Clothes.deleteMany({ userId: req.params.id }),
    Outfit.deleteMany({ userId: req.params.id }),
    User.findByIdAndDelete(req.params.id)
  ]);

  logger.info('删除用户', { 
    adminId: req.user.id, 
    deletedUserId: req.params.id 
  });

  res.json({ message: '用户已删除' });
}));

module.exports = router;
