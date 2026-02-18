const express = require('express');
const Outfit = require('../models/Outfit');
const Clothes = require('../models/Clothes');
const { auth } = require('../middleware/auth');
const logger = require('../utils/logger');
const { asyncHandler, errors } = require('../utils/errorHandler');
const { validators } = require('../utils/validator');
const outfitService = require('../services/outfitService');

const router = express.Router();

/**
 * @api {get} /api/outfits 获取搭配列表
 * @apiQuery {String} [favorite] 是否收藏
 */
router.get('/', auth, asyncHandler(async (req, res) => {
  const { favorite } = req.query;
  const query = { userId: req.user.id };

  if (favorite === 'true') {
    query.favorite = true;
  }

  const outfits = await Outfit.find(query)
    .populate('clothes')
    .sort({ createdAt: -1 });

  res.json(outfits);
}));

/**
 * @api {get} /api/outfits/:id 获取单个搭配
 */
router.get('/:id', auth, asyncHandler(async (req, res) => {
  if (!validators.isValidObjectId(req.params.id)) {
    throw errors.badRequest('无效的ID格式');
  }

  const outfit = await Outfit.findOne({ 
    _id: req.params.id, 
    userId: req.user.id 
  }).populate('clothes');

  if (!outfit) {
    throw errors.notFound('搭配不存在');
  }

  res.json(outfit);
}));

/**
 * @api {post} /api/outfits/generate 自动生成搭配
 * @apiBody {String} [season] 季节（spring/summer/autumn/winter）
 * @apiBody {String} [occasion] 场合（casual/formal/dress）
 */
router.post('/generate', auth, asyncHandler(async (req, res) => {
  const { season, occasion } = req.body;

  // 获取用户所有衣物
  const clothes = await Clothes.find({ userId: req.user.id });

  if (clothes.length < 2) {
    throw errors.badRequest('需要至少2件衣物才能生成搭配');
  }

  // 使用搭配服务生成推荐
  const result = outfitService.generateOutfit(clothes, { season, occasion });

  // 创建搭配记录
  const outfit = new Outfit({
    userId: req.user.id,
    name: `自动搭配 ${new Date().toLocaleDateString('zh-CN')}`,
    clothes: result.items.map(c => c._id),
    occasion: occasion || 'casual',
    season: season ? [season] : [],
    aiGenerated: true
  });

  await outfit.save();
  await outfit.populate('clothes');

  logger.info('生成搭配', { 
    userId: req.user.id, 
    outfitId: outfit._id,
    score: result.score,
    type: result.type
  });

  res.status(201).json({
    ...outfit.toObject(),
    matchScore: result.score,
    matchType: result.type
  });
}));

/**
 * @api {post} /api/outfits 手动创建搭配
 * @apiBody {String} name 搭配名称
 * @apiBody {Array} clothes 衣物ID数组
 * @apiBody {String} [occasion] 场合
 * @apiBody {Array} [season] 季节数组
 */
router.post('/', auth, asyncHandler(async (req, res) => {
  const { name, clothes, occasion, season } = req.body;

  if (!name || !name.trim()) {
    throw errors.badRequest('请输入搭配名称');
  }

  if (!Array.isArray(clothes) || clothes.length < 2) {
    throw errors.badRequest('请选择至少2件衣物');
  }

  // 验证所有衣物ID
  for (const id of clothes) {
    if (!validators.isValidObjectId(id)) {
      throw errors.badRequest('无效的衣物ID');
    }
  }

  // 验证衣物是否属于当前用户
  const userClothes = await Clothes.find({ 
    _id: { $in: clothes }, 
    userId: req.user.id 
  });

  if (userClothes.length !== clothes.length) {
    throw errors.badRequest('部分衣物不存在或不属于当前用户');
  }

  const outfit = new Outfit({
    userId: req.user.id,
    name: name.trim(),
    clothes,
    occasion: occasion || 'casual',
    season: season || []
  });

  await outfit.save();
  await outfit.populate('clothes');

  logger.info('创建搭配', { userId: req.user.id, outfitId: outfit._id });
  res.status(201).json(outfit);
}));

/**
 * @api {put} /api/outfits/:id 更新搭配
 */
router.put('/:id', auth, asyncHandler(async (req, res) => {
  if (!validators.isValidObjectId(req.params.id)) {
    throw errors.badRequest('无效的ID格式');
  }

  const allowedUpdates = ['name', 'clothes', 'occasion', 'season', 'favorite'];
  const updates = {};

  allowedUpdates.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const outfit = await Outfit.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    updates,
    { new: true, runValidators: true }
  ).populate('clothes');

  if (!outfit) {
    throw errors.notFound('搭配不存在');
  }

  logger.info('更新搭配', { userId: req.user.id, outfitId: outfit._id });
  res.json(outfit);
}));

/**
 * @api {delete} /api/outfits/:id 删除搭配
 */
router.delete('/:id', auth, asyncHandler(async (req, res) => {
  if (!validators.isValidObjectId(req.params.id)) {
    throw errors.badRequest('无效的ID格式');
  }

  const outfit = await Outfit.findOneAndDelete({ 
    _id: req.params.id, 
    userId: req.user.id 
  });

  if (!outfit) {
    throw errors.notFound('搭配不存在');
  }

  logger.info('删除搭配', { userId: req.user.id, outfitId: outfit._id });
  res.json({ message: '删除成功' });
}));

module.exports = router;
