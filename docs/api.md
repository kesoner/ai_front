# API 文件

本文件詳細說明 Social Media AI 的 API 接口規範，包括請求格式、回應格式和錯誤處理。

## 📋 目錄

- [基本資訊](#基本資訊)
- [認證方式](#認證方式)
- [API 端點](#api-端點)
- [資料格式](#資料格式)
- [錯誤處理](#錯誤處理)
- [使用範例](#使用範例)
- [SDK 和工具](#sdk-和工具)

## 🔧 基本資訊

### 基礎 URL
```
http://localhost:5678/webhook/aced8c27-9223-416a-b2f5-439eaa16f11a  # 您的本地開發環境
https://your-n8n-instance.com/webhook/your-webhook-id  # 生產環境
```

### 支援的 HTTP 方法
- `POST` - 主要用於資料提交
- `GET` - 用於資料查詢（部分端點）
- `OPTIONS` - CORS 預檢請求

### 內容類型
- 請求：`application/json`
- 回應：`application/json`

### 字元編碼
- UTF-8

## 🔐 認證方式

### API Key 認證
API Key 在 n8n 工作流程中管理，前端不需要直接處理認證。

### CORS 設定
```javascript
// 允許的來源
Access-Control-Allow-Origin: *

// 允許的方法
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS

// 允許的標頭
Access-Control-Allow-Headers: Content-Type, Authorization, X-Request-ID
```

## 🌐 API 端點

### 1. 聊天對話 API

#### 端點資訊
- **URL**: `http://localhost:5678/webhook/aced8c27-9223-416a-b2f5-439eaa16f11a`
- **方法**: `POST`
- **描述**: 發送訊息給 AI 並獲取回應

#### 請求格式
```json
{
  "message": "string",           // 必填：使用者訊息
  "model": "string",             // 可選：AI 模型名稱
  "persona": "string",           // 可選：AI 角色設定
  "history": "array",            // 可選：對話歷史
  "settings": {                  // 可選：進階設定
    "maxTokens": "number",       // 最大回應長度
    "temperature": "number"      // 創意程度 (0-1)
  }
}
```

#### 請求參數詳細說明

| 參數 | 類型 | 必填 | 預設值 | 說明 |
|------|------|------|--------|------|
| `message` | string | ✅ | - | 使用者輸入的訊息內容 |
| `model` | string | ❌ | `gemini-2.5-flash` | AI 模型選擇 |
| `persona` | string | ❌ | `""` | AI 角色和語氣設定 |
| `history` | array | ❌ | `[]` | 對話歷史記錄 |
| `settings.maxTokens` | number | ❌ | `2048` | 最大回應長度 (100-8192) |
| `settings.temperature` | number | ❌ | `0.7` | 創意程度 (0.0-1.0) |

#### 支援的模型

| 模型 ID | 名稱 | 描述 | 最大 Token |
|---------|------|------|------------|
| `gemini-2.5-pro` | Gemini 2.5 Pro | 最強大的模型，適合複雜任務 | 8192 |
| `gemini-2.5-flash` | Gemini 2.5 Flash | 快速回應，適合一般對話 | 4096 |
| `gemini-2.0-flash-001` | Gemini 2.0 Flash-001 | 平衡效能與速度 | 4096 |
| `gemini-2.0-flash-lite-001` | Gemini 2.0 Flash-Lite-001 | 輕量級模型，快速回應 | 2048 |

#### 回應格式
```json
{
  "success": true,
  "message": "AI 生成的回應內容",
  "model": "gemini-2.5-flash",
  "usage": {
    "promptTokens": 50,
    "completionTokens": 100,
    "totalTokens": 150
  },
  "timestamp": 1704067200000,
  "requestId": "req_123456789"
}
```

#### 回應參數說明

| 參數 | 類型 | 說明 |
|------|------|------|
| `success` | boolean | 請求是否成功 |
| `message` | string | AI 生成的回應內容 |
| `model` | string | 使用的 AI 模型 |
| `usage.promptTokens` | number | 輸入 Token 數量 |
| `usage.completionTokens` | number | 輸出 Token 數量 |
| `usage.totalTokens` | number | 總 Token 數量 |
| `timestamp` | number | 回應時間戳 |
| `requestId` | string | 請求唯一識別碼 |

### 2. 模型列表 API

#### 端點資訊
- **URL**: `/social-media-ai-models`
- **方法**: `GET`
- **描述**: 獲取可用的 AI 模型列表

#### 請求格式
```http
GET /webhook/social-media-ai-models
```

#### 回應格式
```json
{
  "success": true,
  "models": [
    {
      "id": "gemini-2.5-pro",
      "name": "Gemini 2.5 Pro",
      "description": "最強大的模型，適合複雜任務",
      "maxTokens": 8192,
      "available": true
    },
    {
      "id": "gemini-2.5-flash",
      "name": "Gemini 2.5 Flash",
      "description": "快速回應，適合一般對話",
      "maxTokens": 4096,
      "available": true
    }
  ],
  "timestamp": 1704067200000
}
```

### 3. 健康檢查 API

#### 端點資訊
- **URL**: `/social-media-ai-health`
- **方法**: `GET`
- **描述**: 檢查 API 服務狀態

#### 請求格式
```http
GET /webhook/social-media-ai-health
```

#### 回應格式
```json
{
  "success": true,
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 3600,
  "services": {
    "api": "healthy",
    "gemini": "healthy",
    "database": "healthy"
  },
  "timestamp": 1704067200000
}
```

## 📊 資料格式

### 對話歷史格式
```json
[
  {
    "role": "user",
    "parts": [
      {
        "text": "使用者訊息內容"
      }
    ]
  },
  {
    "role": "model",
    "parts": [
      {
        "text": "AI 回應內容"
      }
    ]
  }
]
```

### 語氣設定範例
```json
{
  "persona": "你是一位專業的社群媒體行銷專家，擁有豐富的數位行銷經驗。請用友善且專業的語氣回答問題，提供實用的行銷建議和策略。"
}
```

## ❌ 錯誤處理

### 錯誤回應格式
```json
{
  "success": false,
  "error": {
    "code": "INVALID_REQUEST",
    "message": "請求格式無效",
    "details": "message 欄位為必填項目"
  },
  "timestamp": 1704067200000,
  "requestId": "req_123456789"
}
```

### 常見錯誤代碼

| 錯誤代碼 | HTTP 狀態 | 說明 | 解決方法 |
|----------|-----------|------|----------|
| `INVALID_REQUEST` | 400 | 請求格式無效 | 檢查請求參數格式 |
| `MISSING_MESSAGE` | 400 | 缺少訊息內容 | 提供 message 參數 |
| `MESSAGE_TOO_LONG` | 400 | 訊息過長 | 縮短訊息長度 |
| `INVALID_MODEL` | 400 | 無效的模型 | 使用支援的模型 ID |
| `RATE_LIMIT_EXCEEDED` | 429 | 請求頻率過高 | 降低請求頻率 |
| `API_KEY_INVALID` | 401 | API Key 無效 | 檢查 API Key 設定 |
| `SERVICE_UNAVAILABLE` | 503 | 服務暫時無法使用 | 稍後重試 |
| `INTERNAL_ERROR` | 500 | 內部伺服器錯誤 | 聯繫技術支援 |

### 錯誤處理最佳實踐

1. **重試機制**
   ```javascript
   async function sendMessageWithRetry(message, maxRetries = 3) {
     for (let i = 0; i < maxRetries; i++) {
       try {
         const response = await sendMessage(message);
         return response;
       } catch (error) {
         if (i === maxRetries - 1) throw error;
         await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
       }
     }
   }
   ```

2. **錯誤分類處理**
   ```javascript
   function handleApiError(error) {
     switch (error.code) {
       case 'RATE_LIMIT_EXCEEDED':
         showMessage('請求過於頻繁，請稍後再試');
         break;
       case 'MESSAGE_TOO_LONG':
         showMessage('訊息過長，請縮短後重試');
         break;
       default:
         showMessage('發生未知錯誤，請稍後再試');
     }
   }
   ```

## 💡 使用範例

### JavaScript 範例

#### 基本聊天請求
```javascript
async function sendChatMessage(message) {
  const response = await fetch('http://localhost:5678/webhook/aced8c27-9223-416a-b2f5-439eaa16f11a', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: message,
      model: 'gemini-2.5-flash',
      settings: {
        maxTokens: 2048,
        temperature: 0.7
      }
    })
  });

  const data = await response.json();
  
  if (data.success) {
    console.log('AI 回應:', data.message);
    return data.message;
  } else {
    console.error('錯誤:', data.error);
    throw new Error(data.error.message);
  }
}
```

#### 帶語氣設定的請求
```javascript
async function sendMessageWithPersona(message, persona) {
  const response = await fetch('http://localhost:5678/webhook/aced8c27-9223-416a-b2f5-439eaa16f11a', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: message,
      model: 'gemini-2.5-flash',
      persona: persona,
      settings: {
        maxTokens: 2048,
        temperature: 0.8
      }
    })
  });

  return await response.json();
}

// 使用範例
const persona = '你是一位創意十足的內容創作者，請用活潑有趣的語氣回答問題。';
const result = await sendMessageWithPersona('幫我寫一篇關於咖啡的貼文', persona);
```

#### 帶對話歷史的請求
```javascript
async function sendMessageWithHistory(message, history) {
  const response = await fetch('http://localhost:5678/webhook/aced8c27-9223-416a-b2f5-439eaa16f11a', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: message,
      model: 'gemini-2.5-flash',
      history: history,
      settings: {
        maxTokens: 2048,
        temperature: 0.7
      }
    })
  });

  return await response.json();
}

// 使用範例
const history = [
  {
    role: 'user',
    parts: [{ text: '你好' }]
  },
  {
    role: 'model',
    parts: [{ text: '您好！我是 Social Media AI 助手，很高興為您服務！' }]
  }
];

const result = await sendMessageWithHistory('請幫我寫一篇貼文', history);
```

### cURL 範例

#### 基本請求
```bash
curl -X POST http://localhost:5678/webhook/aced8c27-9223-416a-b2f5-439eaa16f11a \
  -H "Content-Type: application/json" \
  -d '{
    "message": "請幫我寫一篇關於環保的社群貼文",
    "model": "gemini-2.5-flash",
    "settings": {
      "maxTokens": 2048,
      "temperature": 0.7
    }
  }'
```

#### 獲取模型列表
```bash
curl -X GET http://localhost:5678/webhook/social-media-ai-models
```

#### 健康檢查
```bash
curl -X GET http://localhost:5678/webhook/social-media-ai-health
```

## 🛠 SDK 和工具

### JavaScript SDK
我們提供了一個簡單的 JavaScript SDK 來簡化 API 調用：

```javascript
class SocialMediaAI {
  constructor(baseUrl = 'http://localhost:5678/webhook') {
    this.baseUrl = baseUrl;
  }

  async chat(message, options = {}) {
    const response = await fetch(`${this.baseUrl}/social-media-ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        model: options.model || 'gemini-2.5-flash',
        persona: options.persona || '',
        history: options.history || [],
        settings: {
          maxTokens: options.maxTokens || 2048,
          temperature: options.temperature || 0.7
        }
      })
    });

    return await response.json();
  }

  async getModels() {
    const response = await fetch(`${this.baseUrl}/social-media-ai-models`);
    return await response.json();
  }

  async checkHealth() {
    const response = await fetch(`${this.baseUrl}/social-media-ai-health`);
    return await response.json();
  }
}

// 使用範例
const ai = new SocialMediaAI();
const result = await ai.chat('幫我寫一篇貼文', {
  persona: '你是一位專業的行銷專家',
  temperature: 0.8
});
```

### Postman Collection
我們提供了 Postman Collection 檔案，方便進行 API 測試：

```json
{
  "info": {
    "name": "Social Media AI API",
    "description": "Social Media AI API 測試集合"
  },
  "item": [
    {
      "name": "Chat API",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"message\": \"請幫我寫一篇貼文\",\n  \"model\": \"gemini-2.5-flash\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/social-media-ai-chat",
          "host": ["{{baseUrl}}"],
          "path": ["social-media-ai-chat"]
        }
      }
    }
  ]
}
```

## 📈 效能和限制

### 請求限制
- **請求頻率**：每分鐘最多 60 次請求
- **訊息長度**：最多 4000 字元
- **回應長度**：最多 8192 tokens
- **對話歷史**：最多保留 50 輪對話

### 效能指標
- **平均回應時間**：1-3 秒
- **可用性**：99.9%
- **並發請求**：支援最多 100 個並發請求

### 最佳實踐
1. 使用適當的模型（Flash 模型回應更快）
2. 合理設定 maxTokens 參數
3. 實作請求重試機制
4. 快取常用的回應內容

---

如有任何問題或建議，請提交 [Issue](https://github.com/your-username/social-media-ai/issues) 或聯繫我們的技術支援團隊。
