
# WealthTrack Pro | 个人资产管理 OS 26

一款极具设计感的个人资产审计工具。基于 React 与 Tailwind CSS 构建，数据完全存储于本地，支持 AI 智能财务审计。

## 🚀 免费部署指南

本应用是一个纯静态前端项目，您可以 0 成本部署到以下平台：

### 方案 A：Vercel (推荐)
1. 将本项目上传至您的 **GitHub** 仓库。
2. 访问 [Vercel](https://vercel.com/)，点击 **New Project**。
3. 导入 GitHub 仓库。
4. 在 **Environment Variables** 设置中，添加 `API_KEY`，值为您的 Google Gemini API Key。
5. 点击 **Deploy**。

### 方案 B：GitHub Pages
1. 在 GitHub 仓库设置中，找到 **Pages** 选项。
2. 选择从 `main` 分支部署。
3. 确保您的 API Key 在代码运行环境可访问。

### 方案 C：Netlify
1. 运行 `npm run build`。
2. 将生成的 `dist` 文件夹拖入 Netlify 官网的上传区域即可上线。

## 🛡️ 数据隐私
- **全本地化**：所有资产明细、渠道信息均存储在您浏览器的 `localStorage` 中。
- **无后端**：我们不建立任何中央数据库，您的财务数据仅属于您自己。
- **数据导出**：应用内置了 JSON 备份功能，建议定期导出存档。

## 🛠️ 技术栈
- **React 19** (ESM Mode)
- **Tailwind CSS** (Glassmorphism Design)
- **Recharts** (Data Visualization)
- **Google Gemini API** (AI Insights)
