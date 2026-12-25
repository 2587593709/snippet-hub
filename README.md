# Snippet Hub

**你的轻量常用命令与 AI Prompt 速查面板**

零依赖、本地优先的 macOS 风格片段管理工具。项目采用「官网展示页 + 可用 Web 应用 + 自动化离线包」结构，打开即用，也可一键固定到 macOS 程序坞（Dock）。

- **GitHub 仓库**：[https://github.com/2587593709/snippet-hub](https://github.com/2587593709/snippet-hub)
- **官网地址**：[https://2587593709.github.io/snippet-hub/](https://2587593709.github.io/snippet-hub/)
- **Web 应用直达**：[https://2587593709.github.io/snippet-hub/app/](https://2587593709.github.io/snippet-hub/app/)
- **离线包直链**：[snippet-hub-web.zip](https://github.com/2587593709/snippet-hub/releases/latest/download/snippet-hub-web.zip)

## 启用 GitHub Pages

1. 打开仓库 **Settings → Pages**
2. **Source** 选择 **Deploy from a branch**
3. 分支选择 `main`，目录选择 `/ (root)`，点击 **Save**
4. 等待约 1 分钟后即可通过上面的网址访问官网与 Web 应用。

## 功能特性

- **秒搜与分类**：支持「全部」「Git / 终端」「AI Prompt」「常用模板」分类及实时计数，输入关键词即时匹配标题、正文与标签。
- **一键复制**：每条片段右上角提供「复制」按钮，附带轻提示反馈。
- **新建 / 编辑 / 删除**：弹窗式编辑体验，预置 6 条实用示例片段。
- **本地优先与 JSON 导入导出**：所有数据存储在浏览器 `localStorage`，侧边栏支持一键导出 / 导入 JSON 备份与迁移。
- **桌面级体验**：内置 `app/manifest.webmanifest` 与浅色 / 深色模式自适应（`prefers-color-scheme`）。

## 安装与使用方式

1. **在线直接使用**
   - 访问 [https://2587593709.github.io/snippet-hub/app/](https://2587593709.github.io/snippet-hub/app/) 即可在任意现代浏览器中使用。
2. **固定到 macOS 程序坞（Dock）**
   - **Safari**：打开 Web 应用页面 → 菜单栏 **文件 → 添加到程序坞…（File → Add to Dock…）**。
   - **Chrome**：打开 Web 应用页面 → 右上角菜单 **投放、保存和分享 → 将页面安装为应用…**。
3. **本地离线运行**
   ```bash
   git clone https://github.com/2587593709/snippet-hub.git
   open snippet-hub/app/index.html
   ```
4. **Release 离线包**
   - 直接下载最新自动构建的 [snippet-hub-web.zip](https://github.com/2587593709/snippet-hub/releases/latest/download/snippet-hub-web.zip)，解压后双击 `index.html` 即可离线使用。

## 项目目录结构

```text
.
├── index.html                  # 产品官网 / Landing Page
├── landing.css                 # 官网样式（浅色/深色自适应）
├── app/
│   ├── index.html              # Snippet Hub Web 应用主界面
│   ├── styles.css              # Web 应用样式（macOS 风格）
│   ├── app.js                  # 片段管理逻辑与 localStorage 持久化
│   └── manifest.webmanifest    # PWA 清单（用于添加到 macOS Dock）
├── .github/
│   └── workflows/
│       └── release.yml         # 自动打包 snippet-hub-web.zip 并更新 latest Release
├── .gitignore
└── README.md
```
