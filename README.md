# Social Media AI - 智慧社群媒體助手

<div align="center">

![Social Media AI Logo](https://img.shields.io/badge/Social%20Media%20AI-v1.0.0-blue?style=for-the-badge&logo=robot)

**一個基於 Gemini AI 的智慧社群媒體內容創作助手**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Frontend: Vanilla JS](https://img.shields.io/badge/Frontend-Vanilla%20JS-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Backend: n8n](https://img.shields.io/badge/Backend-n8n-orange)](https://n8n.io/)
[![AI: Gemini](https://img.shields.io/badge/AI-Gemini-blue)](https://ai.google.dev/)

[功能特色](#功能特色) • [快速開始](#快速開始) • [API 文件](#api-文件) • [部署指南](#部署指南) • [貢獻指南](#貢獻指南)

</div>

## 📋 目錄

- [專案簡介](#專案簡介)
- [功能特色](#功能特色)
- [技術架構](#技術架構)
- [快速開始](#快速開始)
- [專案結構](#專案結構)
- [配置說明](#配置說明)
- [API 文件](#api-文件)
- [部署指南](#部署指南)
- [開發指南](#開發指南)
- [測試說明](#測試說明)
- [常見問題](#常見問題)
- [更新日誌](#更新日誌)
- [貢獻指南](#貢獻指南)
- [授權條款](#授權條款)

## 🚀 專案簡介

Social Media AI 是一個現代化的智慧社群媒體助手，結合了 Google Gemini AI 的強大能力和直觀的使用者介面，幫助內容創作者、行銷人員和社群媒體管理者快速生成高品質的社群媒體內容。

### 🎯 設計目標

- **使用者友善**：直觀的對話式介面，無需複雜的學習過程
- **功能強大**：支援多種 Gemini 模型，滿足不同場景需求
- **高度客製化**：靈活的語氣風格設定，適應各種品牌調性
- **響應式設計**：完美支援桌面和行動裝置
- **安全可靠**：API Key 安全管理，資料隱私保護

## ✨ 功能特色

### 🤖 AI 對話功能
- **多模型支援**：Gemini 2.5 Pro、Flash、2.0 Flash 等多種模型
- **智慧回應**：基於上下文的連續對話能力
- **即時互動**：快速回應，流暢的對話體驗

### 🎨 內容創作
- **社群貼文撰寫**：生成吸引人的社群媒體內容
- **標籤建議**：智慧推薦相關 hashtag
- **內容策略分析**：提供專業的行銷建議
- **創意靈感**：激發內容創作靈感

### 🛠 客製化設定
- **語氣風格**：專業行銷、創意活潑、顧問專家等預設模板
- **個人化設定**：自訂 AI 角色和回應風格
- **參數調整**：溫度、最大長度等進階參數控制

### 💻 使用者體驗
- **現代化介面**：簡潔美觀的設計風格
- **響應式佈局**：完美適配各種螢幕尺寸
- **深色模式**：護眼的深色主題支援
- **快捷鍵操作**：提升操作效率

### 🔧 技術特色
- **模組化架構**：易於維護和擴展
- **離線支援**：本地資料儲存和快取
- **錯誤處理**：完善的錯誤處理和使用者提示
- **效能優化**：快速載入和流暢互動

## 🏗 技術架構

### 前端技術棧
- **核心技術**：HTML5、CSS3、Vanilla JavaScript
- **樣式系統**：CSS 變數、Flexbox、Grid
- **字體圖示**：Font Awesome 6
- **字型**：Inter 字體家族

### 後端架構
- **自動化平台**：n8n (Node-RED 替代方案)
- **API 整合**：Google Gemini API
- **資料處理**：JSON 格式資料交換
- **安全性**：API Key 安全管理

### 部署環境
- **前端部署**：靜態檔案託管 (Netlify、Vercel、GitHub Pages)
- **後端部署**：n8n 雲端或自託管
- **CDN 支援**：全球內容分發網路

## 🚀 快速開始

### 開發環境需求

#### 基本需求
- **現代瀏覽器**：Chrome 90+、Firefox 88+、Safari 14+、Edge 90+
- **Node.js**：18.0+ (用於 n8n 和開發工具)
- **npm**：8.0+ (Node.js 包管理器)
- **Git**：版本控制工具

#### API 服務需求
- **Google Gemini API Key**：[免費申請](https://makersuite.google.com/app/apikey)
- **n8n 環境**：
  - 本地安裝：`npm install n8n -g`
  - 或使用 [n8n Cloud](https://n8n.cloud) 雲端服務
  - 或使用 Docker：`docker run -it --rm -p 5678:5678 n8nio/n8n`

#### 開發工具 (可選)
- **VS Code**：推薦的程式碼編輯器
- **Live Server**：用於本地開發伺服器
- **Postman**：API 測試工具
- **Docker**：容器化部署 (可選)

#### 系統需求
- **作業系統**：Windows 10+、macOS 10.15+、Linux (Ubuntu 18.04+)
- **記憶體**：最少 4GB RAM (推薦 8GB+)
- **硬碟空間**：至少 1GB 可用空間
- **網路連線**：穩定的網際網路連線 (用於 API 呼叫)

### 快速設定 (推薦)

我們提供了自動化腳本來簡化開發環境設定：

#### macOS / Linux
```bash
# 1. 複製專案
git clone https://github.com/your-username/social-media-ai.git
cd social-media-ai

# 2. 執行自動設定腳本
chmod +x setup-dev.sh
./setup-dev.sh

# 3. 檢查環境
node check-environment.js

# 4. 啟動開發環境
./start-dev.sh
```

#### Windows
```cmd
REM 1. 複製專案
git clone https://github.com/your-username/social-media-ai.git
cd social-media-ai

REM 2. 執行自動設定腳本 (以管理員身分執行)
setup-dev.bat

REM 3. 檢查環境
check-env.bat

REM 4. 啟動開發環境
start-dev.bat
```

### 手動環境檢查

如果您偏好手動設定，請確認您的環境符合需求：

```bash
# 檢查 Node.js 版本
node --version  # 應該顯示 v18.0.0 或更高版本

# 檢查 npm 版本
npm --version   # 應該顯示 8.0.0 或更高版本

# 檢查 Git 版本
git --version   # 確認已安裝 Git

# 執行完整環境檢查
node check-environment.js
```

### 安裝步驟

1. **複製專案**
   ```bash
   git clone https://github.com/your-username/social-media-ai.git
   cd social-media-ai
   ```

2. **安裝 n8n (本地開發)**
   ```bash
   # 全域安裝 n8n
   npm install n8n -g

   # 或使用 Docker (推薦)
   docker run -it --rm --name n8n -p 5678:5678 -v ~/.n8n:/home/node/.n8n n8nio/n8n
   ```

3. **啟動 n8n 服務**
   ```bash
   # 使用 npm 安裝的版本
   n8n start

   # 服務將在 http://localhost:5678 啟動
   ```

4. **獲取 Gemini API Key**
   ```bash
   # 1. 前往 Google AI Studio
   # 2. 登入您的 Google 帳號
   # 3. 建立新的 API Key
   # 4. 複製 API Key 備用
   ```
   🔗 [申請 Gemini API Key](https://makersuite.google.com/app/apikey)

5. **配置 n8n 工作流程**
   ```bash
   # 1. 開啟 n8n 介面 (http://localhost:5678)
   # 2. 匯入 n8n-workflows/social-media-ai-chat.json
   # 3. 設定 Gemini API Key 認證
   # 4. 啟用工作流程
   # 5. 記錄 webhook URL
   ```

6. **設定前端**
   ```bash
   # 方法一：直接開啟 HTML 檔案
   open frontend/index.html

   # 方法二：使用測試頁面 (推薦)
   open test.html

   # 方法三：使用本地伺服器 (推薦用於開發)
   # 安裝 Live Server (VS Code 擴充功能)
   # 或使用 Python 簡單伺服器
   python -m http.server 8000
   # 然後訪問 http://localhost:8000
   ```

### 開發環境驗證

完成安裝後，請按照以下步驟驗證環境：

1. **檢查 n8n 服務**
   ```bash
   # 確認 n8n 正在運行
   curl http://localhost:5678
   # 應該返回 n8n 的歡迎頁面
   ```

2. **測試 webhook 連線**
   ```bash
   # 開啟 webhook 測試工具
   open test-webhook.html

   # 或使用 cURL 測試
   curl -X POST http://localhost:5678/webhook/your-webhook-id \
     -H "Content-Type: application/json" \
     -d '{"message": "測試訊息"}'
   ```

3. **前端功能測試**
   ```bash
   # 開啟測試頁面
   open test.html

   # 1. 啟用「使用模擬回應」進行離線測試
   # 2. 配置實際 webhook 後切換到 API 模式
   # 3. 執行自動化功能測試
   ```

### 常見安裝問題

#### Node.js 版本過舊
```bash
# 使用 nvm 管理 Node.js 版本
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

#### n8n 安裝失敗
```bash
# 清除 npm 快取
npm cache clean --force

# 使用 Docker 替代方案
docker run -it --rm -p 5678:5678 n8nio/n8n
```

#### 權限問題 (macOS/Linux)
```bash
# 修復 npm 權限
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

#### 防火牆問題
```bash
# Windows: 允許 Node.js 通過防火牆
# macOS: 系統偏好設定 > 安全性與隱私 > 防火牆
# Linux: 開放 5678 端口
sudo ufw allow 5678
```

## 📁 專案結構

```
social-media-ai/
├── frontend/                 # 前端檔案
│   ├── index.html            # 主要頁面
│   ├── css/
│   │   └── styles.css        # 樣式檔案
│   └── js/
│       ├── config.js         # 配置檔案
│       ├── api.js            # API 處理
│       ├── ui.js             # UI 管理
│       ├── chat.js           # 聊天功能
│       └── app.js            # 主應用程式
├── docs/                     # 文件目錄
│   ├── api.md               # API 文件
│   ├── deployment.md        # 部署指南
│   ├── development.md       # 開發指南
│   └── n8n-setup.md         # n8n 配置指南
├── n8n-workflows/           # n8n 工作流程檔案
│   ├── social-media-ai-chat.json
│   ├── social-media-ai-models.json
│   └── social-media-ai-health.json
├── test.html                # 測試頁面
├── README.md                # 專案說明
├── LICENSE                  # 授權條款
└── CHANGELOG.md             # 更新日誌
```

## ⚙️ 配置說明

### 前端配置

主要配置位於 `frontend/js/config.js`：

```javascript
const CONFIG = {
    API: {
        BASE_URL: 'http://localhost:5678/webhook',
        ENDPOINTS: {
            CHAT: '/social-media-ai-chat',
            MODELS: '/social-media-ai-models',
            HEALTH: '/social-media-ai-health'
        }
    },
    CHAT: {
        DEFAULT_MODEL: 'gemini-2.5-flash',
        MAX_HISTORY_LENGTH: 50,
        MAX_MESSAGE_LENGTH: 4000
    }
};
```

### n8n 配置

1. **Webhook 設定**
   - 路徑：`/webhook/social-media-ai-chat`
   - 方法：POST
   - 回應格式：JSON

2. **Gemini API 整合**
   - 設定 API Key 環境變數
   - 配置請求格式和回應處理

詳細配置請參考 [n8n 配置指南](docs/n8n-setup.md)

## 📚 API 文件

### 聊天 API

**端點**：`POST /webhook/social-media-ai-chat`

**請求格式**：
```json
{
  "message": "請幫我寫一篇關於咖啡的社群貼文",
  "model": "gemini-2.5-flash",
  "persona": "你是一位專業的社群媒體行銷專家",
  "history": [],
  "settings": {
    "maxTokens": 2048,
    "temperature": 0.7
  }
}
```

**回應格式**：
```json
{
  "success": true,
  "message": "☕ 早晨的第一杯咖啡...",
  "model": "gemini-2.5-flash",
  "usage": {
    "promptTokens": 50,
    "completionTokens": 100,
    "totalTokens": 150
  }
}
```

完整 API 文件請參考 [API 文件](docs/api.md)

## 🚀 部署指南

### 前端部署

#### Netlify 部署
1. 連接 GitHub 儲存庫
2. 設定建置命令：`echo "No build required"`
3. 設定發布目錄：`frontend`
4. 部署完成

#### Vercel 部署
1. 匯入 GitHub 專案
2. 設定根目錄為 `frontend`
3. 自動部署

#### GitHub Pages 部署
1. 啟用 GitHub Pages
2. 選擇 `frontend` 資料夾作為來源
3. 自訂網域（可選）

### 後端部署

#### n8n 雲端部署
1. 註冊 n8n 雲端帳號
2. 匯入工作流程檔案
3. 設定環境變數
4. 啟用 webhook

#### 自託管 n8n
1. 安裝 Docker
2. 使用 Docker Compose 部署
3. 配置反向代理
4. 設定 SSL 憑證

詳細部署指南請參考 [部署指南](docs/deployment.md)

## 🛠 開發指南

### 開發環境設定

#### 1. 前端開發環境

**推薦開發工具**：
```bash
# VS Code 擴充功能
- Live Server (本地開發伺服器)
- Prettier (程式碼格式化)
- ESLint (程式碼檢查)
- Auto Rename Tag (HTML 標籤自動重命名)
```

**本地開發伺服器**：
```bash
# 方法一：使用 Live Server (VS Code)
# 右鍵點擊 index.html > "Open with Live Server"

# 方法二：使用 Python
python -m http.server 8000
# 訪問 http://localhost:8000

# 方法三：使用 Node.js
npx live-server frontend/
# 自動開啟瀏覽器

# 方法四：使用 PHP
php -S localhost:8000
```

#### 2. n8n 開發環境

**本地 n8n 設定**：
```bash
# 開發模式啟動 n8n
N8N_LOG_LEVEL=debug n8n start

# 設定環境變數
export GEMINI_API_KEY=your-api-key-here
export N8N_CORS_ORIGIN=http://localhost:8000

# 使用自訂資料目錄
N8N_USER_FOLDER=./n8n-data n8n start
```

**Docker 開發環境**：
```bash
# 建立 docker-compose.dev.yml
version: '3.8'
services:
  n8n:
    image: n8nio/n8n
    ports:
      - "5678:5678"
    environment:
      - N8N_LOG_LEVEL=debug
      - GEMINI_API_KEY=${GEMINI_API_KEY}
    volumes:
      - ./n8n-data:/home/node/.n8n

# 啟動開發環境
docker-compose -f docker-compose.dev.yml up
```

#### 3. 測試環境

**功能測試**：
```bash
# 開啟測試頁面
open test.html

# 或使用瀏覽器直接訪問
http://localhost:8000/test.html
```

**API 測試**：
```bash
# 使用 webhook 測試工具
open test-webhook.html

# 或使用 Postman 匯入測試集合
# 檔案位置：docs/postman-collection.json
```

### 程式碼規範

- **JavaScript**：ES6+ 語法，模組化設計
- **CSS**：BEM 命名規範，CSS 變數
- **HTML**：語義化標籤，無障礙設計

### 貢獻流程

1. Fork 專案
2. 建立功能分支
3. 提交變更
4. 建立 Pull Request

詳細開發指南請參考 [開發指南](docs/development.md)

## 🧪 測試說明

### 功能測試

1. **開啟測試頁面**：`test.html`
2. **啟用模擬模式**：使用內建的模擬 API 回應
3. **執行自動測試**：點擊「執行功能測試」按鈕

### 測試項目

- ✅ 主題切換功能
- ✅ 側邊欄收合功能
- ✅ 語氣模板套用
- ✅ 聊天功能測試
- ✅ 響應式設計測試
- ✅ 錯誤處理測試

### 瀏覽器相容性

| 瀏覽器 | 版本 | 狀態 |
|--------|------|------|
| Chrome | 90+ | ✅ 完全支援 |
| Firefox | 88+ | ✅ 完全支援 |
| Safari | 14+ | ✅ 完全支援 |
| Edge | 90+ | ✅ 完全支援 |

## ❓ 常見問題

### Q: 如何獲取 Gemini API Key？
A: 前往 [Google AI Studio](https://makersuite.google.com/app/apikey) 申請免費的 API Key。

### Q: n8n 是什麼？
A: n8n 是一個開源的工作流程自動化工具，類似於 Zapier，可以輕鬆整合各種 API 和服務。

### Q: 可以自訂 AI 的回應風格嗎？
A: 可以！在側邊欄的「語氣風格」區域輸入您希望的 AI 角色設定，或使用預設的語氣模板。

### Q: 支援行動裝置嗎？
A: 完全支援！介面採用響應式設計，在手機和平板上都有良好的使用體驗。

### Q: 資料會被儲存在哪裡？
A: 對話記錄儲存在瀏覽器的本地儲存中，不會上傳到伺服器。您可以隨時清除這些資料。

更多問題請查看 [FAQ 文件](docs/faq.md) 或提交 Issue。

## 📝 更新日誌

### v1.0.0 (2024-01-XX)
- 🎉 初始版本發布
- ✨ 基本聊天功能
- 🎨 現代化 UI 設計
- 🔧 n8n 後端整合
- 📱 響應式設計支援

詳細更新記錄請參考 [CHANGELOG.md](CHANGELOG.md)

## 🤝 貢獻指南

我們歡迎所有形式的貢獻！

### 如何貢獻

1. **回報問題**：發現 Bug 或有功能建議？請建立 Issue
2. **提交程式碼**：Fork 專案，建立分支，提交 Pull Request
3. **改善文件**：幫助我們完善文件和範例
4. **分享經驗**：在社群中分享使用心得

### 貢獻者

感謝所有為這個專案做出貢獻的開發者！

<a href="https://github.com/your-username/social-media-ai/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=your-username/social-media-ai" />
</a>

## 📄 授權條款

本專案採用 MIT 授權條款。詳細內容請參考 [LICENSE](LICENSE) 檔案。

## 🔗 相關連結

- [專案首頁](https://your-username.github.io/social-media-ai/)
- [線上 Demo](https://social-media-ai-demo.netlify.app/)
- [問題回報](https://github.com/your-username/social-media-ai/issues)
- [功能建議](https://github.com/your-username/social-media-ai/discussions)

---

<div align="center">

**如果這個專案對您有幫助，請給我們一個 ⭐️**

Made with ❤️ by [Your Name](https://github.com/your-username)

</div>
