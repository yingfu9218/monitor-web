# 服务器监控系统 Web版

一个基于 React + TypeScript + Vite 构建的现代化服务器监控管理平台。

## 🚀 项目特性

- **实时监控**: 支持多服务器实时状态监控，包括CPU、内存、磁盘、网络等指标
- **响应式设计**: 支持桌面端和移动端自适应布局
- **数据持久化**: API配置信息通过Cookie保存，下次访问自动加载
- **TypeScript支持**: 完整的TypeScript类型定义，提供更好的开发体验
- **现代UI**: 基于Tailwind CSS和Radix UI构建的精美界面
- **数据可视化**: 使用Recharts展示服务器性能历史趋势

## 📋 功能模块

### 服务器管理
- ✅ 服务器列表展示
- ✅ 添加/删除服务器
- ✅ 服务器状态实时监控
- ✅ 服务器详情查看

### 监控指标
- ✅ CPU使用率
- ✅ 内存使用率
- ✅ 磁盘使用情况
- ✅ 网络上行/下行速度
- ✅ 系统进程监控

### 数据展示
- ✅ 实时数据卡片
- ✅ 历史数据图表
- ✅ 磁盘分区详情
- ✅ 网络接口信息

## 🛠️ 技术栈

- **前端框架**: React 19 + TypeScript
- **构建工具**: Vite
- **UI组件**: Radix UI + Tailwind CSS
- **图表库**: Recharts
- **HTTP客户端**: Axios
- **状态管理**: React Hooks
- **样式方案**: Tailwind CSS
- **图标库**: Lucide React
- **通知组件**: Sonner

## 📦 项目结构

```
src/
├── components/          # 组件目录
│   ├── ui/             # UI基础组件
│   ├── AddServerDialog.tsx    # 添加服务器对话框
│   ├── App.tsx         # 主应用组件
│   ├── ConfigDialog.tsx       # API配置对话框
│   ├── DiskDetail.tsx         # 磁盘详情组件
│   ├── ServerCard.tsx         # 服务器卡片组件
│   ├── ServerDetail.tsx       # 服务器详情组件
│   └── SettingsPanel.tsx      # 设置面板组件
├── pages/              # 页面组件
│   ├── HomePage.tsx    # 首页
│   ├── ServersPage.tsx # 服务器列表页
│   └── SettingsPage.tsx # 设置页面
├── services/           # 服务层
│   ├── api.ts          # API接口服务
│   └── storage.ts      # 本地存储服务
├── hooks/              # 自定义Hook
│   └── useApi.ts       # API数据Hook
├── utils/              # 工具函数
│   └── format.ts       # 数据格式化工具
└── types/              # 类型定义
    └── index.ts        # 类型声明文件
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 `http://localhost:5173` 查看应用。

### 构建生产版本

```bash
npm run build
```

构建文件将生成在 `dist/` 目录下。

### 预览生产版本

```bash
npm run preview
```

## ⚙️ 配置说明

### API配置

首次使用需要配置后端API信息：

1. 点击右上角设置按钮
2. 填写API配置信息：
   - **接口地址**: 后端API服务器地址
   - **端口**: API服务端口
   - **认证秘钥**: API访问密钥

默认测试配置：
- 接口地址: `http://localhost`
- 端口: `8080`
- 认证秘钥: `your-api-key-for-frontend`

### Cookie存储

API配置信息会自动保存在Cookie中，下次访问时会自动加载，无需重复配置。

## 🌐 部署指南

### Nginx配置示例

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    index index.html;

    # SSL配置
    ssl_certificate /path/to/ssl/fullchain.pem;
    ssl_certificate_key /path/to/ssl/privkey.pem;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_protocols TLSv1.2 TLSv1.3;

    # 静态文件目录
    root /path/to/monitor-web/dist;

    # 单页应用路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 构建和部署

1. 构建项目：
```bash
npm run build
```

2. 将 `dist/` 目录下的文件部署到Web服务器

3. 配置Nginx或其他Web服务器支持SPA路由

## 📱 主要页面截图

### 服务器列表
- 实时显示所有服务器的状态
- 支持添加新服务器
- 展示CPU、内存、网络等关键指标

### 服务器详情
- 详细的服务器性能指标
- 历史数据图表展示
- 磁盘使用情况
- 进程监控信息

### 设置页面
- API配置管理
- 连接状态测试
- 配置信息持久化

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 开源协议

本项目采用 MIT 协议开源。

## 📞 联系方式

如有问题或建议，请提交 Issue 或联系项目维护者。

---

**注意**: 本项目需要配合对应的后端API服务使用，请确保后端服务正常运行。