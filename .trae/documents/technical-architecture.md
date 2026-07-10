# 简易电商网站 - 技术架构文档

## 1. 架构设计

```mermaid
graph TB
    subgraph Frontend[前端层]
        A[HTML页面]
        B[CSS样式]
        C[JavaScript交互]
    end

    subgraph Backend[后端层]
        D[RESTful API]
        E[业务逻辑]
        F[数据验证]
    end

    subgraph Data[数据层]
        G[Mock数据/JSON]
        H[LocalStorage]
    end

    A --> B
    A --> C
    C --> D
    D --> E
    E --> F
    F --> G
    F --> H
```

## 2. 技术说明

### 2.1 前端技术栈
- **HTML5**: 页面结构,语义化标签
- **CSS3**: 样式布局,响应式设计,动画效果
- **JavaScript (ES6+)**: 交互逻辑,DOM操作,异步请求
- **无框架依赖**: 纯原生实现,便于学习和理解前端基础

### 2.2 开发工具
- **编辑器**: VS Code
- **浏览器调试**: Chrome DevTools (Elements, Console, Network)
- **版本控制**: Git

### 2.3 数据存储
- **Mock数据**: 使用JSON文件模拟后端数据
- **LocalStorage**: 存储购物车数据、用户登录状态
- **SessionStorage**: 临时会话数据

## 3. 路由定义

| 路由 | 页面 | 说明 |
|-----|------|------|
| `/index.html` | 首页 | 展示轮播广告和推荐商品 |
| `/products.html` | 商品列表页 | 商品分类、筛选、展示 |
| `/cart.html` | 购物车页 | 购物车商品管理 |
| `/login.html` | 登录页 | 用户登录表单 |

## 4. API定义

### 4.1 商品相关API

```typescript
// 获取商品列表
GET /api/products
Query: {
  category?: string;      // 分类ID
  minPrice?: number;      // 最低价格
  maxPrice?: number;      // 最高价格
  sort?: 'price_asc' | 'price_desc' | 'popular';  // 排序方式
}
Response: {
  products: Product[];
  total: number;
}

// 获取商品详情
GET /api/products/:id
Response: Product

// 获取推荐商品
GET /api/products/recommended
Response: Product[]
```

### 4.2 购物车相关API

```typescript
// 获取购物车
GET /api/cart
Response: {
  items: CartItem[];
  total: number;
}

// 添加商品到购物车
POST /api/cart
Body: {
  productId: string;
  quantity: number;
}
Response: CartItem

// 更新购物车商品数量
PUT /api/cart/:itemId
Body: {
  quantity: number;
}
Response: CartItem

// 删除购物车商品
DELETE /api/cart/:itemId
Response: { success: boolean }
```

### 4.3 用户相关API

```typescript
// 用户登录
POST /api/auth/login
Body: {
  username: string;
  password: string;
}
Response: {
  user: User;
  token: string;
}

// 用户登出
POST /api/auth/logout
Response: { success: boolean }

// 获取用户信息
GET /api/auth/user
Response: User
```

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    PRODUCT ||--o{ CART_ITEM : "添加到"
    PRODUCT ||--o{ ORDER_ITEM : "包含在"
    USER ||--o{ ORDER : "创建"
    ORDER ||--|{ ORDER_ITEM : "包含"
    CART ||--|{ CART_ITEM : "包含"

    PRODUCT {
        string id PK
        string name
        string description
        number price
        string image
        string category
        number stock
        timestamp createdAt
    }

    USER {
        string id PK
        string username
        string password
        string email
        timestamp createdAt
    }

    CART {
        string id PK
        string userId FK
        timestamp updatedAt
    }

    CART_ITEM {
        string id PK
        string cartId FK
        string productId FK
        number quantity
        boolean selected
    }

    ORDER {
        string id PK
        string userId FK
        number totalAmount
        string status
        timestamp createdAt
    }

    ORDER_ITEM {
        string id PK
        string orderId FK
        string productId FK
        number quantity
        number price
    }
```

### 5.2 数据定义语言

```sql
-- 商品表
CREATE TABLE products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image VARCHAR(500),
    category VARCHAR(100),
    stock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户表
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 购物车表
CREATE TABLE carts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 购物车商品表
CREATE TABLE cart_items (
    id VARCHAR(36) PRIMARY KEY,
    cart_id VARCHAR(36) REFERENCES carts(id),
    product_id VARCHAR(36) REFERENCES products(id),
    quantity INT DEFAULT 1,
    selected BOOLEAN DEFAULT TRUE
);

-- 订单表
CREATE TABLE orders (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id),
    total_amount DECIMAL(10, 2),
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 订单商品表
CREATE TABLE order_items (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) REFERENCES orders(id),
    product_id VARCHAR(36) REFERENCES products(id),
    quantity INT,
    price DECIMAL(10, 2)
);

-- 索引
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_cart_items_cart ON cart_items(cart_id);
CREATE INDEX idx_orders_user ON orders(user_id);
```

## 6. 项目结构

```
ecommerce/
├── index.html              # 首页
├── products.html           # 商品列表页
├── cart.html               # 购物车页
├── login.html              # 登录页
├── css/
│   ├── common.css          # 公共样式
│   ├── index.css           # 首页样式
│   ├── products.css        # 商品列表页样式
│   ├── cart.css            # 购物车页样式
│   └── login.css           # 登录页样式
├── js/
│   ├── common.js           # 公共函数
│   ├── index.js            # 首页逻辑
│   ├── products.js         # 商品列表页逻辑
│   ├── cart.js             # 购物车页逻辑
│   ├── login.js            # 登录页逻辑
│   └── api.js              # API请求封装
├── data/
│   ├── products.json       # 商品Mock数据
│   └── users.json          # 用户Mock数据
└── assets/
    └── images/             # 图片资源
```

## 7. 开发规范

### 7.1 命名规范
- **HTML**: 使用语义化标签,类名采用BEM命名法(block__element--modifier)
- **CSS**: 类名使用小写字母和连字符,避免使用ID选择器
- **JavaScript**: 变量使用驼峰命名,常量使用大写字母和下划线

### 7.2 代码规范
- **HTML**: 保持良好的缩进,添加必要的注释
- **CSS**: 按照布局、盒模型、视觉、动画的顺序组织样式
- **JavaScript**: 使用ES6+语法,函数功能单一,添加必要注释

### 7.3 浏览器兼容性
- 支持现代浏览器(Chrome, Firefox, Safari, Edge最新版本)
- 使用CSS Flexbox和Grid布局
- 使用ES6+语法,必要时使用Babel转译

## 8. 性能优化

### 8.1 加载优化
- 压缩CSS和JavaScript文件
- 使用图片懒加载
- 合理使用缓存策略

### 8.2 渲染优化
- 减少DOM操作,使用文档片段
- 使用事件委托处理列表事件
- 避免强制同步布局

### 8.3 交互优化
- 使用防抖和节流处理频繁触发的事件
- 优化动画性能,使用transform和opacity
- 合理使用LocalStorage缓存数据