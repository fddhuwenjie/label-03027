const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Clothes = require('../models/Clothes');
const config = require('../config');
const logger = require('../utils/logger');
const { auth } = require('../middleware/auth');
const { asyncHandler, errors } = require('../utils/errorHandler');
const { validators } = require('../utils/validator');
const { processImage } = require('../utils/imageProcessor');
const { cache, cacheMiddleware } = require('../utils/cache');

const router = express.Router();

// 使用配置的上传目录，支持绝对路径和相对路径
const uploadsDir = path.isAbsolute(config.upload.directory) 
  ? config.upload.directory 
  : path.join(__dirname, '../..', config.upload.directory);

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (config.upload.allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型，请上传 JPG、PNG 或 WebP 格式的图片'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: config.upload.maxSize }
});

/**
 * @api {get} /api/clothes 获取衣物列表
 * @apiQuery {String} [category] 分类筛选
 * @apiQuery {String} [season] 季节筛选
 * @apiQuery {String} [favorite] 是否收藏
 */
router.get('/', auth, cacheMiddleware('clothes', 60), asyncHandler(async (req, res) => {
  const { category, season, favorite, color } = req.query;
  const query = { userId: req.user.id };

  if (category && validators.isValidCategory(category)) {
    query.category = category;
  }
  if (season) {
    query.season = season;
  }
  if (favorite === 'true') {
    query.favorite = true;
  }
  if (color && validators.isValidColor(color)) {
    query.color = color;
  }

  const clothes = await Clothes.find(query).sort({ createdAt: -1 });
  res.json(clothes);
}));

/**
 * @api {get} /api/clothes/:id 获取单个衣物
 */
router.get('/:id', auth, asyncHandler(async (req, res) => {
  if (!validators.isValidObjectId(req.params.id)) {
    throw errors.badRequest('无效的ID格式');
  }

  const clothes = await Clothes.findOne({ 
    _id: req.params.id, 
    userId: req.user.id 
  });

  if (!clothes) {
    throw errors.notFound('衣物不存在');
  }

  res.json(clothes);
}));

/**
 * @api {post} /api/clothes 添加衣物
 * @apiBody {File} image 衣物图片
 * @apiBody {String} name 名称
 * @apiBody {String} category 分类
 * @apiBody {String} color 颜色
 * @apiBody {String} [season] 季节（JSON数组）
 * @apiBody {String} [tags] 标签（JSON数组）
 * @apiBody {String} [brand] 品牌
 */
router.post('/', auth, upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) {
    throw errors.badRequest('请上传衣物图片');
  }

  const { name, category, color, season, tags, brand } = req.body;

  // 校验必填字段
  if (!name || !name.trim()) {
    throw errors.badRequest('请输入衣物名称');
  }
  if (!validators.isValidCategory(category)) {
    throw errors.badRequest('请选择有效的分类');
  }
  if (!validators.isValidColor(color)) {
    throw errors.badRequest('请选择有效的颜色');
  }

  // 解析 JSON 字段
  let parsedSeason = [];
  let parsedTags = [];
  
  try {
    if (season) parsedSeason = JSON.parse(season);
    if (tags) parsedTags = JSON.parse(tags);
  } catch (e) {
    logger.warn('解析 JSON 字段失败', { season, tags });
  }

  const clothes = new Clothes({
    userId: req.user.id,
    name: name.trim(),
    category,
    color,
    season: parsedSeason,
    tags: parsedTags,
    brand: brand?.trim() || '',
    image: `/uploads/${req.file.filename}`
  });

  await clothes.save();

  // 异步压缩图片（不阻塞响应）
  const imagePath = path.join(uploadsDir, req.file.filename);
  processImage(imagePath).catch(err => {
    logger.warn('图片压缩失败', { error: err.message });
  });

  // 清除用户衣物缓存
  cache.deleteByPrefix(`clothes:{"url":"/api/clothes","userId":"${req.user.id}"}`);

  logger.info('添加衣物', { userId: req.user.id, clothesId: clothes._id });

  res.status(201).json(clothes);
}));

/**
 * @api {put} /api/clothes/:id 更新衣物
 */
router.put('/:id', auth, asyncHandler(async (req, res) => {
  if (!validators.isValidObjectId(req.params.id)) {
    throw errors.badRequest('无效的ID格式');
  }

  const allowedUpdates = ['name', 'category', 'color', 'season', 'tags', 'brand', 'favorite'];
  const updates = {};

  allowedUpdates.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  // 校验更新字段
  if (updates.category && !validators.isValidCategory(updates.category)) {
    throw errors.badRequest('无效的分类');
  }
  if (updates.color && !validators.isValidColor(updates.color)) {
    throw errors.badRequest('无效的颜色');
  }

  const clothes = await Clothes.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    updates,
    { new: true, runValidators: true }
  );

  if (!clothes) {
    throw errors.notFound('衣物不存在');
  }

  // 清除缓存
  cache.deleteByPrefix(`clothes:{"url":"/api/clothes","userId":"${req.user.id}"}`);

  logger.info('更新衣物', { userId: req.user.id, clothesId: clothes._id });
  res.json(clothes);
}));

/**
 * @api {delete} /api/clothes/:id 删除衣物
 */
router.delete('/:id', auth, asyncHandler(async (req, res) => {
  if (!validators.isValidObjectId(req.params.id)) {
    throw errors.badRequest('无效的ID格式');
  }

  const clothes = await Clothes.findOneAndDelete({ 
    _id: req.params.id, 
    userId: req.user.id 
  });

  if (!clothes) {
    throw errors.notFound('衣物不存在');
  }

  // 删除图片文件
  if (clothes.image) {
    const imagePath = path.join(__dirname, '../..', clothes.image);
    fs.unlink(imagePath, (err) => {
      if (err) logger.warn('删除图片文件失败', { path: imagePath });
    });
  }

  // 清除缓存
  cache.deleteByPrefix(`clothes:{"url":"/api/clothes","userId":"${req.user.id}"}`);

  logger.info('删除衣物', { userId: req.user.id, clothesId: clothes._id });
  res.json({ message: '删除成功' });
}));

// 文件上传错误处理
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: '文件大小超过限制（最大10MB）' });
    }
    return res.status(400).json({ error: '文件上传失败' });
  }
  next(err);
});

module.exports = router;
