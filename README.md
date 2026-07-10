shopping/
├── index.html             # 首页
├── products.html        # 商品列表页
├── cart.html               # 购物车页
├── login.html             # 登录页
├──admin.html		   # 管理员后台主页面
├── server.js               # 本地服务器
├── css/
│   ├── common.css          # 全局样式（导航、按钮、商品卡片）
│   ├── index.css           # 首页样式（轮播、分类、商品网格）
│   ├── products.css        # 商品列表页样式（筛选、排序、网格）
│   ├── cart.css            # 购物车页样式（表格、数量控制）
│   ├── login.css           # 登录页样式（表单、宣传区）
│   └── admin.css	    # 后台样式（侧边栏、统计卡片、表格、弹窗）
├── js/
│   ├── common.js        # 公共工具（购物车、用户状态管理）
│   ├── index.js            # 首页轮播、商品渲染
│   ├── products.js         # 分类筛选、排序、价格区间筛选
│   ├── cart.js             # 数量增减、全选/单选、总价计算、删除
│   ├──login.js            # 表单验证、登录逻辑、密码显示切换
│   └── admin.js	  #后台逻辑（商品管理、订单管理、用户管理、分类管理）
└── data/
    ├── products.json       # 16件商品数据
    ├── categories.json     # 7个商品分类
    └── users.json          # 预设用户账号