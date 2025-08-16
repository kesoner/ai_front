# n8n 配置指南

本指南將詳細說明如何設定 n8n 工作流程來支援 Social Media AI 的後端功能。

## 📋 目錄

- [n8n 簡介](#n8n-簡介)
- [安裝 n8n](#安裝-n8n)
- [基本配置](#基本配置)
- [工作流程設定](#工作流程設定)
- [API 整合](#api-整合)
- [部署配置](#部署配置)
- [監控和維護](#監控和維護)
- [故障排除](#故障排除)

## 🔧 n8n 簡介

n8n 是一個開源的工作流程自動化工具，可以輕鬆整合各種 API 和服務。在 Social Media AI 專案中，n8n 作為後端服務，負責：

- 接收前端的 webhook 請求
- 整合 Google Gemini API
- 處理資料轉換和邏輯
- 回傳格式化的回應

### 為什麼選擇 n8n？

✅ **視覺化設計**：拖拉式介面，易於理解和維護  
✅ **豐富的整合**：支援 400+ 種服務和 API  
✅ **開源免費**：可自託管，無使用限制  
✅ **靈活擴展**：支援自訂節點和函數  
✅ **雲端服務**：提供託管版本，免維護  

## 🚀 安裝 n8n

### 方法一：使用 npm 安裝

```bash
# 全域安裝 n8n
npm install n8n -g

# 啟動 n8n
n8n start

# 開啟瀏覽器訪問
# http://localhost:5678
```

### 方法二：使用 Docker

```bash
# 拉取 n8n 映像
docker pull n8nio/n8n

# 運行 n8n 容器
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

### 方法三：使用 Docker Compose

建立 `docker-compose.yml` 檔案：

```yaml
version: '3.8'

services:
  n8n:
    image: n8nio/n8n
    container_name: social-media-ai-n8n
    restart: unless-stopped
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=your-secure-password
      - N8N_HOST=localhost
      - N8N_PORT=5678
      - N8N_PROTOCOL=http
      - WEBHOOK_URL=http://localhost:5678/
    volumes:
      - ~/.n8n:/home/node/.n8n
```

啟動服務：
```bash
docker-compose up -d
```

## ⚙️ 基本配置

### 環境變數設定

在 n8n 中設定以下環境變數：

```bash
# Gemini API 設定
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta

# n8n 基本設定
N8N_HOST=localhost
N8N_PORT=5678
N8N_PROTOCOL=http
WEBHOOK_URL=http://localhost:5678/

# 安全設定
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=your-secure-password

# CORS 設定
N8N_CORS_ORIGIN=*
```

### 獲取 Gemini API Key

1. 前往 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 登入您的 Google 帳號
3. 點擊「Create API Key」
4. 複製生成的 API Key
5. 在 n8n 中設定為環境變數

## 🔄 工作流程設定

### 1. 聊天 API 工作流程

建立名為「Social Media AI Chat」的工作流程：

#### 節點配置

1. **Webhook 節點**
   - 名稱：`Chat Webhook`
   - HTTP 方法：`POST`
   - 路徑：`social-media-ai-chat`
   - 回應模式：`Respond to Webhook`

2. **Function 節點 - 請求處理**
   ```javascript
   // 解析請求資料
   const requestData = $json.body;
   
   // 驗證必要欄位
   if (!requestData.message) {
     return [{
       success: false,
       error: {
         code: 'MISSING_MESSAGE',
         message: '缺少訊息內容'
       }
     }];
   }
   
   // 準備 Gemini API 請求
   const geminiRequest = {
     contents: [],
     generationConfig: {
       maxOutputTokens: requestData.settings?.maxTokens || 2048,
       temperature: requestData.settings?.temperature || 0.7
     }
   };
   
   // 添加語氣設定
   if (requestData.persona) {
     geminiRequest.contents.push({
       role: 'user',
       parts: [{ text: requestData.persona }]
     });
   }
   
   // 添加對話歷史
   if (requestData.history && requestData.history.length > 0) {
     geminiRequest.contents.push(...requestData.history);
   }
   
   // 添加當前訊息
   geminiRequest.contents.push({
     role: 'user',
     parts: [{ text: requestData.message }]
   });
   
   return [{
     geminiRequest,
     originalRequest: requestData
   }];
   ```

3. **HTTP Request 節點 - Gemini API**
   - 名稱：`Call Gemini API`
   - 方法：`POST`
   - URL：`https://generativelanguage.googleapis.com/v1beta/models/{{ $json.originalRequest.model || "gemini-2.5-flash" }}:generateContent`
   - 認證：`Generic Credential Type`
   - 標頭：
     ```json
     {
       "Content-Type": "application/json",
       "x-goog-api-key": "{{ $env.GEMINI_API_KEY }}"
     }
     ```
   - 主體：`{{ JSON.stringify($json.geminiRequest) }}`

4. **Function 節點 - 回應處理**
   ```javascript
   const geminiResponse = $json;
   const originalRequest = $('Call Gemini API').first().$json.originalRequest;
   
   // 檢查 Gemini API 回應
   if (!geminiResponse.candidates || geminiResponse.candidates.length === 0) {
     return [{
       success: false,
       error: {
         code: 'NO_RESPONSE',
         message: 'AI 無法生成回應'
       }
     }];
   }
   
   const aiMessage = geminiResponse.candidates[0].content.parts[0].text;
   
   // 計算 token 使用量
   const usage = {
     promptTokens: geminiResponse.usageMetadata?.promptTokenCount || 0,
     completionTokens: geminiResponse.usageMetadata?.candidatesTokenCount || 0,
     totalTokens: geminiResponse.usageMetadata?.totalTokenCount || 0
   };
   
   return [{
     success: true,
     message: aiMessage,
     model: originalRequest.model || 'gemini-2.5-flash',
     usage: usage,
     timestamp: Date.now(),
     requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
   }];
   ```

5. **Respond to Webhook 節點**
   - 名稱：`Send Response`
   - 回應主體：`{{ JSON.stringify($json) }}`
   - 狀態碼：`200`
   - 標頭：
     ```json
     {
       "Content-Type": "application/json",
       "Access-Control-Allow-Origin": "*"
     }
     ```

### 2. 模型列表 API 工作流程

建立名為「Social Media AI Models」的工作流程：

#### 節點配置

1. **Webhook 節點**
   - HTTP 方法：`GET`
   - 路徑：`social-media-ai-models`

2. **Function 節點**
   ```javascript
   const models = [
     {
       id: 'gemini-2.5-pro',
       name: 'Gemini 2.5 Pro',
       description: '最強大的模型，適合複雜任務',
       maxTokens: 8192,
       available: true
     },
     {
       id: 'gemini-2.5-flash',
       name: 'Gemini 2.5 Flash',
       description: '快速回應，適合一般對話',
       maxTokens: 4096,
       available: true
     },
     {
       id: 'gemini-2.0-flash-001',
       name: 'Gemini 2.0 Flash-001',
       description: '平衡效能與速度',
       maxTokens: 4096,
       available: true
     },
     {
       id: 'gemini-2.0-flash-lite-001',
       name: 'Gemini 2.0 Flash-Lite-001',
       description: '輕量級模型，快速回應',
       maxTokens: 2048,
       available: true
     }
   ];
   
   return [{
     success: true,
     models: models,
     timestamp: Date.now()
   }];
   ```

3. **Respond to Webhook 節點**

### 3. 健康檢查 API 工作流程

建立名為「Social Media AI Health」的工作流程：

#### 節點配置

1. **Webhook 節點**
   - HTTP 方法：`GET`
   - 路徑：`social-media-ai-health`

2. **Function 節點**
   ```javascript
   // 檢查系統狀態
   const startTime = Date.now() - (process.uptime() * 1000);
   const uptime = Date.now() - startTime;
   
   return [{
     success: true,
     status: 'healthy',
     version: '1.0.0',
     uptime: Math.floor(uptime / 1000),
     services: {
       api: 'healthy',
       gemini: 'healthy',
       database: 'healthy'
     },
     timestamp: Date.now()
   }];
   ```

3. **Respond to Webhook 節點**

## 🔗 API 整合

### Gemini API 設定

1. **認證設定**
   - 在 n8n 中建立新的認證
   - 類型：`Generic Credential Type`
   - 名稱：`Gemini API Key`
   - 欄位：
     ```json
     {
       "x-goog-api-key": "your-gemini-api-key"
     }
     ```

2. **請求格式**
   ```json
   {
     "contents": [
       {
         "role": "user",
         "parts": [
           {
             "text": "使用者訊息"
           }
         ]
       }
     ],
     "generationConfig": {
       "maxOutputTokens": 2048,
       "temperature": 0.7
     }
   }
   ```

### 錯誤處理

在每個工作流程中添加錯誤處理節點：

```javascript
// 錯誤處理 Function 節點
const error = $json.error || $json;

let errorResponse = {
  success: false,
  error: {
    code: 'INTERNAL_ERROR',
    message: '內部伺服器錯誤'
  },
  timestamp: Date.now()
};

// 根據錯誤類型設定回應
if (error.message && error.message.includes('API key')) {
  errorResponse.error = {
    code: 'API_KEY_INVALID',
    message: 'API Key 無效或已過期'
  };
} else if (error.message && error.message.includes('quota')) {
  errorResponse.error = {
    code: 'QUOTA_EXCEEDED',
    message: 'API 配額已用完'
  };
} else if (error.message && error.message.includes('rate limit')) {
  errorResponse.error = {
    code: 'RATE_LIMIT_EXCEEDED',
    message: '請求頻率過高'
  };
}

return [errorResponse];
```

## 🚀 部署配置

### 本地部署

1. **設定環境變數**
   ```bash
   export GEMINI_API_KEY=your-api-key
   export N8N_HOST=localhost
   export N8N_PORT=5678
   ```

2. **啟動 n8n**
   ```bash
   n8n start
   ```

3. **匯入工作流程**
   - 開啟 n8n 介面
   - 點擊「Import from File」
   - 選擇工作流程 JSON 檔案

### 雲端部署

#### n8n Cloud
1. 註冊 [n8n Cloud](https://n8n.cloud/) 帳號
2. 建立新的工作區
3. 匯入工作流程檔案
4. 設定環境變數
5. 啟用工作流程

#### 自託管雲端部署

使用 Docker Compose 在雲端伺服器部署：

```yaml
version: '3.8'

services:
  n8n:
    image: n8nio/n8n
    restart: unless-stopped
    ports:
      - "80:5678"
    environment:
      - N8N_HOST=your-domain.com
      - N8N_PORT=5678
      - N8N_PROTOCOL=https
      - WEBHOOK_URL=https://your-domain.com/
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=secure-password
      - GEMINI_API_KEY=your-gemini-api-key
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  n8n_data:
```

### SSL 憑證設定

使用 Let's Encrypt 設定 SSL：

```bash
# 安裝 Certbot
sudo apt install certbot

# 獲取 SSL 憑證
sudo certbot certonly --standalone -d your-domain.com

# 設定自動更新
sudo crontab -e
# 添加：0 12 * * * /usr/bin/certbot renew --quiet
```

## 📊 監控和維護

### 日誌監控

1. **啟用詳細日誌**
   ```bash
   export N8N_LOG_LEVEL=debug
   export N8N_LOG_OUTPUT=file
   export N8N_LOG_FILE=/var/log/n8n.log
   ```

2. **日誌輪轉設定**
   ```bash
   # /etc/logrotate.d/n8n
   /var/log/n8n.log {
       daily
       rotate 30
       compress
       delaycompress
       missingok
       notifempty
       create 644 n8n n8n
   }
   ```

### 效能監控

建立監控工作流程：

```javascript
// 效能監控 Function 節點
const metrics = {
  timestamp: Date.now(),
  memory: process.memoryUsage(),
  uptime: process.uptime(),
  activeWorkflows: $workflow.active ? 1 : 0
};

// 如果記憶體使用超過閾值，發送警告
if (metrics.memory.heapUsed > 500 * 1024 * 1024) { // 500MB
  // 發送警告通知
}

return [metrics];
```

### 備份策略

1. **工作流程備份**
   ```bash
   # 匯出所有工作流程
   n8n export:workflow --all --output=./backups/
   ```

2. **資料庫備份**
   ```bash
   # 備份 SQLite 資料庫
   cp ~/.n8n/database.sqlite3 ./backups/database-$(date +%Y%m%d).sqlite3
   ```

## 🔧 故障排除

### 常見問題

#### 1. Webhook 無法接收請求
**症狀**：前端無法連接到 n8n API  
**解決方案**：
- 檢查 n8n 是否正常運行
- 確認防火牆設定
- 檢查 CORS 設定

#### 2. Gemini API 認證失敗
**症狀**：收到 401 或 403 錯誤  
**解決方案**：
- 檢查 API Key 是否正確
- 確認 API Key 是否有效
- 檢查 API 配額

#### 3. 回應時間過長
**症狀**：API 回應超過 30 秒  
**解決方案**：
- 減少 maxTokens 設定
- 使用更快的模型 (Flash)
- 檢查網路連線

### 除錯技巧

1. **啟用除錯模式**
   ```bash
   export N8N_LOG_LEVEL=debug
   ```

2. **檢查工作流程執行**
   - 在 n8n 介面中查看執行歷史
   - 檢查每個節點的輸入輸出
   - 使用「Test Workflow」功能

3. **API 測試**
   ```bash
   # 測試 webhook 端點
   curl -X POST http://localhost:5678/webhook/social-media-ai-chat \
     -H "Content-Type: application/json" \
     -d '{"message": "測試訊息"}'
   ```

### 聯繫支援

如果遇到無法解決的問題：

1. 查看 [n8n 官方文件](https://docs.n8n.io/)
2. 搜尋 [n8n 社群論壇](https://community.n8n.io/)
3. 提交 [GitHub Issue](https://github.com/your-username/social-media-ai/issues)
4. 聯繫我們的技術支援團隊

---

完成 n8n 設定後，您的 Social Media AI 後端就可以正常運作了！記得定期備份工作流程和監控系統狀態。
