/**
 * 图片处理工具
 * 使用 sharp 进行图片压缩和优化
 */
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const logger = require('./logger');

const config = {
  quality: parseInt(process.env.IMAGE_QUALITY, 10) || 80,
  maxWidth: parseInt(process.env.IMAGE_MAX_WIDTH, 10) || 1200,
  maxHeight: parseInt(process.env.IMAGE_MAX_HEIGHT, 10) || 1200
};

/**
 * 压缩和优化图片
 * @param {string} inputPath - 原始图片路径
 * @param {string} outputPath - 输出图片路径（可选，默认覆盖原文件）
 * @returns {Promise<{width, height, size, format}>}
 */
async function processImage(inputPath, outputPath = null) {
  const finalPath = outputPath || inputPath;
  const tempPath = `${inputPath}.tmp`;

  try {
    // 获取原始图片信息
    const metadata = await sharp(inputPath).metadata();
    const originalSize = (await fs.stat(inputPath)).size;

    // 计算新尺寸，保持宽高比
    let width = metadata.width;
    let height = metadata.height;

    if (width > config.maxWidth || height > config.maxHeight) {
      const ratio = Math.min(
        config.maxWidth / width,
        config.maxHeight / height
      );
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    // 处理图片
    await sharp(inputPath)
      .resize(width, height, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .jpeg({ quality: config.quality, progressive: true })
      .toFile(tempPath);

    // 替换原文件
    await fs.rename(tempPath, finalPath);

    // 获取处理后的信息
    const newSize = (await fs.stat(finalPath)).size;
    const savedPercent = Math.round((1 - newSize / originalSize) * 100);

    logger.info('图片压缩完成', {
      originalSize: `${(originalSize / 1024).toFixed(1)}KB`,
      newSize: `${(newSize / 1024).toFixed(1)}KB`,
      saved: `${savedPercent}%`,
      dimensions: `${width}x${height}`
    });

    return {
      width,
      height,
      size: newSize,
      format: 'jpeg',
      saved: savedPercent
    };
  } catch (error) {
    // 清理临时文件
    try {
      await fs.unlink(tempPath);
    } catch (e) {
      // 忽略
    }
    
    logger.error('图片处理失败', { error: error.message, path: inputPath });
    throw error;
  }
}

/**
 * 生成缩略图
 * @param {string} inputPath - 原始图片路径
 * @param {number} size - 缩略图尺寸
 * @returns {Promise<string>} 缩略图路径
 */
async function generateThumbnail(inputPath, size = 200) {
  const ext = path.extname(inputPath);
  const basename = path.basename(inputPath, ext);
  const dir = path.dirname(inputPath);
  const thumbPath = path.join(dir, `${basename}_thumb${ext}`);

  await sharp(inputPath)
    .resize(size, size, {
      fit: 'cover',
      position: 'center'
    })
    .jpeg({ quality: 70 })
    .toFile(thumbPath);

  return thumbPath;
}

module.exports = {
  processImage,
  generateThumbnail,
  config
};
