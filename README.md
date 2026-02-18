# 👗 女朋友专属橱窗 - Girlfriend's Wardrobe

一个智能衣橱管理与搭配推荐系统，帮助管理衣物并获得自动搭配建议。

## How to Run

```bash
# 克隆项目
git clone <repository-url>
cd girlfriend-wardrobe

# 启动所有服务
docker-compose up --build -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## Services

| 服务 | 端口 | 描述 |
|------|------|------|
| backend | 3000 (内部) | 后端API服务 |
| frontend-admin | 8091 | 管理后台 |
| frontend-user | 8092 | 用户端 |
| mongodb | 27017 (内部) | 数据库 |

访问地址：
- 管理后台: http://localhost:8091
- 用户端: http://localhost:8092
- API 文档: http://localhost:8091/api

## 测试账号

### 管理后台
- 用户名: `admin`
- 密码: `admin123`

### 用户端
- 用户名: `demo@example.com`
- 密码: `demo123`

## 题目内容

开发一个女朋友专属橱窗软件，上传衣服照片，自动搭配。

### 功能特性

- 📸 衣物上传与管理 - 支持拍照或上传衣物图片
- 🏷️ 智能分类标签 - 按类型、颜色、季节分类
- 🎨 自动搭配推荐 - 基于颜色搭配规则自动生成穿搭
- 💝 收藏喜欢的搭配 - 收藏心仪的搭配方案
- 👥 用户管理 - 管理后台统一管理用户数据

### 技术栈

- **后端**: Node.js + Express + MongoDB
- **管理后台**: React + Vite + Ant Design
- **用户端**: React + Vite + TailwindCSS + Framer Motion
- **容器化**: Docker + Docker Compose

### 项目结构

```
├── backend/                    # 后端API服务
│   ├── src/
│   │   ├── __tests__/         # 单元测试
│   │   ├── config/            # 配置管理
│   │   ├── middleware/        # 中间件（认证等）
│   │   ├── models/            # 数据模型
│   │   ├── routes/            # API路由
│   │   ├── services/          # 业务服务
│   │   ├── utils/             # 工具函数
│   │   └── index.js           # 入口文件
│   ├── .env.example           # 环境变量模板
│   └── Dockerfile
├── frontend-admin/            # 管理后台
├── frontend-user/             # 用户端
├── docker-compose.yml         # Docker编排配置
└── README.md
```

---

## 开发指南

### 环境配置

```bash
# 复制环境变量模板
cp backend/.env.example backend/.env

# 编辑配置
vim backend/.env
```

### 运行测试

```bash
cd backend

# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

### 测试覆盖

- `outfitService.test.js` - 搭配算法单元测试
- `validator.test.js` - 输入校验单元测试
- `cache.test.js` - 缓存工具单元测试

---

## API 文档

### 基础信息

- Base URL: `http://localhost:8091/api`
- 认证方式: Bearer Token（在 Header 中添加 `Authorization: Bearer <token>`）

### 认证接口

#### 用户注册
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "用户名"
}

Response: { token, user: { id, email, name, role } }
```

#### 用户登录
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: { token, user: { id, email, name, role } }
```

### 衣物接口

#### 获取衣物列表
```
GET /api/clothes?category=tops&color=black&favorite=true
Authorization: Bearer <token>

Response: [{ _id, name, category, color, image, favorite, ... }]
```

#### 添加衣物
```
POST /api/clothes
Authorization: Bearer <token>
Content-Type: multipart/form-data

Fields:
- image: 图片文件（必填，支持 JPG/PNG/WebP，最大 10MB）
- name: 衣物名称（必填）
- category: 分类（必填，可选值：tops/bottoms/dresses/outerwear/shoes/accessories）
- color: 颜色（必填，可选值：black/white/gray/navy/blue/beige/brown/red/pink/green）
- brand: 品牌（可选）
- season: 季节 JSON 数组（可选，如 ["spring","summer"]）

Response: { _id, name, category, color, image, ... }
```

#### 更新衣物
```
PUT /api/clothes/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "新名称",
  "favorite": true
}
```

#### 删除衣物
```
DELETE /api/clothes/:id
Authorization: Bearer <token>
```

### 搭配接口

#### 获取搭配列表
```
GET /api/outfits?favorite=true
Authorization: Bearer <token>

Response: [{ _id, name, clothes: [...], favorite, aiGenerated, ... }]
```

#### 自动生成搭配
```
POST /api/outfits/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "season": "spring",    // 可选：spring/summer/autumn/winter
  "occasion": "casual"   // 可选：casual/formal/dress
}

Response: { _id, name, clothes: [...], matchScore, matchType }
```

#### 手动创建搭配
```
POST /api/outfits
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "我的搭配",
  "clothes": ["衣物ID1", "衣物ID2"],
  "occasion": "casual",
  "season": ["spring"]
}
```

### 用户接口

#### 获取当前用户信息
```
GET /api/users/me
Authorization: Bearer <token>

Response: { _id, email, name, clothesCount, outfitsCount }
```

#### 获取统计数据（管理员）
```
GET /api/users/stats
Authorization: Bearer <admin_token>

Response: { totalUsers, totalClothes, totalOutfits, recentUsers, clothesByCategory }
```

### 错误响应格式

```json
{
  "error": "错误描述",
  "code": "ERROR_CODE"
}
```

常见错误码：
- `BAD_REQUEST` - 请求参数错误
- `UNAUTHORIZED` - 未授权
- `FORBIDDEN` - 禁止访问
- `NOT_FOUND` - 资源不存在
- `CONFLICT` - 资源冲突（如邮箱已存在）
- `INTERNAL_ERROR` - 服务器内部错误

---

## 自动搭配算法说明

### 实现方式

本项目的自动搭配功能采用**基于规则的多维度搭配算法**：

#### 1. 颜色搭配规则

```javascript
const colorCompatibility = {
  black: { perfect: ['white', 'gray', 'beige'], good: ['red', 'pink', 'blue'] },
  white: { perfect: ['black', 'navy', 'gray'], good: ['blue', 'red', 'pink'] },
  // ... 更多颜色规则
}
```

#### 2. 搭配评分机制

- **完美搭配 (perfect)**: 100分
- **良好搭配 (good)**: 80分
- **中性搭配 (neutral)**: 60分
- **一般搭配**: 40分

#### 3. 算法流程

1. 获取用户所有衣物，按类别分组
2. 根据季节参数过滤适合的衣物
3. 生成多个候选搭配方案：
   - 裙装搭配：裙子 + 鞋子 + 配饰
   - 分体搭配：上衣 + 下装 + 鞋子 + 外套
4. 计算每个方案的综合搭配分数
5. 从高分方案中随机选择，保证多样性

### 配置管理

环境变量配置（`.env`）：

```bash
# 服务器配置
PORT=3000
NODE_ENV=production

# 数据库配置
MONGO_URI=mongodb://mongodb:27017/wardrobe

# JWT配置
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# 上传配置
UPLOAD_MAX_SIZE=10485760
UPLOAD_DIR=uploads

# 日志级别
LOG_LEVEL=info
```

### 扩展方向

如需进一步增强搭配能力，可考虑：

- 接入图像识别 API 自动识别衣物颜色和类别
- 增加更多搭配规则（风格、场合、材质等）
- 学习用户偏好进行个性化推荐
- 根据天气数据推荐适合的穿搭
- 接入大语言模型提供搭配建议

---

## 性能优化

### 图片压缩

上传的图片会自动进行压缩处理：
- 最大尺寸：1200x1200
- 压缩质量：80%
- 输出格式：JPEG（渐进式）

### API 缓存

- 衣物列表接口启用 60 秒缓存
- 数据变更时自动清除相关缓存
- 生产环境建议使用 Redis 替代内存缓存

### 配置项

```bash
# 图片压缩配置
IMAGE_QUALITY=80
IMAGE_MAX_WIDTH=1200
IMAGE_MAX_HEIGHT=1200

# 缓存配置（秒）
CACHE_TTL=300
```
