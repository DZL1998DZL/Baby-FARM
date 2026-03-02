# Baby-FARM 投资研究系统

> 这是一个用于多人协作的投资研究系统 Demo，包含权限管理、投研动作录入检索、工作计划安排以及个股历史股价与动作的可视化。

## 核心技术栈
*   **后端：** Python 3.10+ / FastAPI / SQLite (开发版) / SQLAlchemy
*   **外部数据接口：** WindPy (用于抓取个股历史股价信息)
*   **前端：** React 18+ / TypeScript / Tailwind CSS / ECharts (用于历史行情渲染)
*   **存储：** 后端服务器本地文件系统 (用于存放 <10MB 的用户上传附件)

## 核心系统模块 (Blocks)

### 1. 账号与权限系统
系统初始化提供两个测试账号：
*   **管理员账号 (Admin):** 拥有所有管理权限。
    *   用户名：`zhanlei`
    *   密码：`zhanlei`
    *   默认分配覆盖股票：普源精电、恒生电子、北方华创。
*   **测试用户账号 (Guest):** 用于模拟普通用户操作。
    *   用户名：`guest`
    *   密码：`guest`
    *   默认分配覆盖股票：网易、携程。
*(注：暂不处理“中小盘组”等复杂分组逻辑)*

### 2. 后台系统 (Backend)
提供 RESTful API 支持前后端分离，负责业务内容的增删改查。采用 SQLite 保证初期开发的轻量化，方便后期无缝迁移至云服务器的 Postgres/MySQL 数据库。包含核心模块：用户认证、股票配置下发、历史动作存储、本地文件上传服务，以及对 WindPy 接口的调用与数据缓存服务。

### 3. 前端系统 (Frontend)
高度还原 UI 设计，分为三大核心视图：
*   **工作台主页 (Front-page):**
    *   左侧列表展示当前登录用户分配到的“股票覆盖”池。
    *   右侧展示以“日期 × 用户”为维度的“工作计划”交叉日历（点击单元格可添加新计划）。
    *   *(注：顶部机会池、资源管理 Tab 暂不实现)*
*   **投研动作发布 (Post Action):**
    *   基于富文本编辑器的输入表单。
    *   内置支持 <10MB 附件的上传组件。
    *   选项菜单（如：动作类型、覆盖对象）在第一版中采用**硬编码**方式实现，以加快开发进度。
*   **投研动作历史检索视图:**
    *   **个人历史检索：** 按特定账号的动作时间序列输出列表。
    *   **公司/个股历史检索：** 在页面左侧使用 ECharts 绘制该个股的历史股价K线图（数据由后端 WindPy 提供并缓存，如未缓存则前端显示 Loading），右侧流式呈现全平台关于该个股的所有历史投研动作和一句话结论。

## 目录结构设计 (Project Structure)

该项目为 Monorepo 结构，划分为独立的 `backend` 和 `frontend` 模块。

```text
Baby-FARM/
│
├── backend/                  # FastAPI 纯 Python 后端项目
│   ├── app/                  # 核心应用逻辑
│   │   ├── api/              # 路由层 (Routers/Controllers)
│   │   ├── core/             # 核心配置 (Config, Security Auth)
│   │   ├── crud/             # 数据库操作层 (Create, Read, Update, Delete)
│   │   ├── models/           # SQLAlchemy 数据表模型定义
│   │   ├── schemas/          # Pydantic 序列化验证模型
│   │   └── services/         # 复杂业务逻辑层 (如封装 WindPy 接口、缓存逻辑)
│   ├── data/                 # 本地持久化数据目录
│   │   ├── uploads/          # 用户上传的附件存放处 (最大10MB)
│   │   └── db.sqlite3        # SQLite 数据库文件 (开发使用)
│   ├── tests/                # 后端自动化测试脚本
│   ├── requirements.txt      # Python 依赖包清单
│   └── main.py               # FastAPI 启动入口点
│
├── frontend/                 # React 单页应用项目
│   ├── public/               # 静态资源 (index.html, favicon)
│   ├── src/
│   │   ├── components/       # 全局复用组件 (按钮、富文本编辑器、附件上传组件等)
│   │   ├── pages/            # 页面级组件 (FrontPage, PostAction, HistorySearch 等)
│   │   ├── services/         # 前端 API 请求封装层 (Axios 拦截器等)
│   │   ├── types/            # TypeScript 类型定义文件
│   │   ├── utils/            # 工具函数 (格式化日期、文件尺寸校验等)
│   │   ├── App.tsx           # 前端根组件
│   │   └── index.tsx         # React DOM 渲染入口点
│   ├── package.json          # Node 依赖清单
│   └── tailwind.config.js    # Tailwind CSS 配置文件
│
└── README.md                 # 项目架构文档 (当前文件)
```
