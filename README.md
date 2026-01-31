# 网页助手 - SSH隧道连接工具

一个简洁精美的可视化Web应用，帮助用户通过Web界面建立SSH隧道连接，自动跳转到OpenClaw界面。

## 功能特点

- 🎨 **简洁美观的界面**：使用React + Tailwind CSS构建现代化UI
- 🔒 **安全的SSH连接**：支持用户名密码认证，建立安全的SSH隧道
- 🚀 **一键连接**：填写连接信息后自动建立隧道并跳转
- 📊 **连接状态监控**：实时显示连接进度和状态信息
- 🌐 **跨平台支持**：基于Web技术，支持所有现代浏览器
- 📝 **连接记录**：可选的Supabase数据库集成，记录连接历史

## 技术栈

- **前端**: React 18 + TypeScript + Tailwind CSS + Vite
- **后端**: Node.js + Express + TypeScript
- **SSH库**: SSH2
- **数据库**: Supabase (PostgreSQL) - 可选
- **图标**: Lucide React

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量（可选）

复制 `.env.example` 为 `.env` 并填写Supabase配置：

```bash
cp .env.example .env
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:5173` 使用网页助手。

### 4. 构建生产版本

```bash
npm run build
npm start
```

## 使用说明

1. **连接配置**: 在主页填写SSH连接信息
   - 服务器IP地址
   - 用户名（默认root）
   - 密码
   - 端口（默认22）
   - Token（默认已填写）

2. **建立连接**: 点击"建立连接"按钮

3. **状态监控**: 查看连接进度和状态

4. **访问OpenClaw**: 连接成功后自动跳转或手动访问

## API接口

### 建立SSH连接
```
POST /api/connect
```

### 断开连接
```
POST /api/disconnect
```

### 获取连接状态
```
GET /api/status
```

## 部署

支持多种部署方式：

- **Vercel**: 一键部署到Vercel
- **Docker**: 使用Docker容器化部署
- **传统服务器**: 部署到任何Node.js服务器

## 注意事项

- 确保服务器端OpenClaw服务已运行
- SSH连接需要目标服务器的SSH端口开放
- 建议使用强密码和安全的网络环境

## 开发

项目结构：
```
├── src/                 # 前端代码
│   ├── pages/          # 页面组件
│   ├── components/     # 可复用组件
│   └── utils/          # 工具函数
├── api/                # 后端API
│   ├── server.js       # Express服务器
│   └── ssh-service.js  # SSH服务
└── supabase/           # 数据库迁移
```

## 许可证

MIT License