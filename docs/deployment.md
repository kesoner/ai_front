# 部署指南

本指南將詳細說明如何將 Social Media AI 部署到各種環境中，包括開發、測試和生產環境。

## 📋 目錄

- [部署概覽](#部署概覽)
- [前端部署](#前端部署)
- [後端部署](#後端部署)
- [環境配置](#環境配置)
- [域名和 SSL](#域名和-ssl)
- [監控和維護](#監控和維護)
- [故障排除](#故障排除)

## 🏗 部署概覽

### 架構圖

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   前端 (靜態)    │    │   n8n 後端      │    │  Gemini API     │
│                 │    │                 │    │                 │
│ • HTML/CSS/JS   │───▶│ • Webhook 接收  │───▶│ • AI 模型服務   │
│ • 響應式設計    │    │ • API 整合      │    │ • 內容生成      │
│ • 本地儲存      │    │ • 資料處理      │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 部署選項

| 組件 | 開發環境 | 測試環境 | 生產環境 |
|------|----------|----------|----------|
| 前端 | 本地檔案 | GitHub Pages | Netlify/Vercel |
| 後端 | 本地 n8n | n8n Cloud | 自託管 n8n |
| 域名 | localhost | 子域名 | 自訂域名 |
| SSL | 無 | Let's Encrypt | 商業憑證 |

## 🌐 前端部署

### 1. Netlify 部署 (推薦)

#### 自動部署設定

1. **連接 GitHub 儲存庫**
   - 登入 [Netlify](https://netlify.com)
   - 點擊「New site from Git」
   - 選擇 GitHub 並授權
   - 選擇您的儲存庫

2. **建置設定**
   ```yaml
   # netlify.toml
   [build]
     publish = "frontend"
     command = "echo 'No build required'"
   
   [build.environment]
     NODE_VERSION = "18"
   
   [[headers]]
     for = "/*"
     [headers.values]
       X-Frame-Options = "DENY"
       X-XSS-Protection = "1; mode=block"
       X-Content-Type-Options = "nosniff"
       Referrer-Policy = "strict-origin-when-cross-origin"
   
   [[redirects]]
     from = "/api/*"
     to = "https://your-n8n-instance.com/webhook/:splat"
     status = 200
     force = true
   ```

3. **環境變數設定**
   - 在 Netlify 控制台設定環境變數
   - `API_BASE_URL`: n8n webhook 基礎 URL
   - `ENVIRONMENT`: `production`

#### 手動部署

```bash
# 安裝 Netlify CLI
npm install -g netlify-cli

# 登入 Netlify
netlify login

# 部署到 Netlify
netlify deploy --prod --dir=frontend
```

### 2. Vercel 部署

#### 自動部署

1. **連接 GitHub**
   - 登入 [Vercel](https://vercel.com)
   - 匯入 GitHub 專案
   - 選擇儲存庫

2. **專案設定**
   ```json
   {
     "name": "social-media-ai",
     "version": 2,
     "builds": [
       {
         "src": "frontend/**",
         "use": "@vercel/static"
       }
     ],
     "routes": [
       {
         "src": "/api/(.*)",
         "dest": "https://your-n8n-instance.com/webhook/$1"
       },
       {
         "src": "/(.*)",
         "dest": "/frontend/$1"
       }
     ]
   }
   ```

#### 手動部署

```bash
# 安裝 Vercel CLI
npm install -g vercel

# 部署到 Vercel
vercel --prod
```

### 3. GitHub Pages 部署

#### 設定 GitHub Actions

建立 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./frontend
        cname: your-custom-domain.com  # 可選
```

### 4. 自託管部署

#### 使用 Nginx

1. **安裝 Nginx**
   ```bash
   sudo apt update
   sudo apt install nginx
   ```

2. **配置 Nginx**
   ```nginx
   # /etc/nginx/sites-available/social-media-ai
   server {
       listen 80;
       server_name your-domain.com;
       root /var/www/social-media-ai/frontend;
       index index.html;
   
       # 靜態檔案快取
       location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
           expires 1y;
           add_header Cache-Control "public, immutable";
       }
   
       # API 代理
       location /api/ {
           proxy_pass https://your-n8n-instance.com/webhook/;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   
       # SPA 路由支援
       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

3. **啟用站點**
   ```bash
   sudo ln -s /etc/nginx/sites-available/social-media-ai /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

## 🔧 後端部署

### 1. n8n Cloud 部署 (推薦)

#### 設定步驟

1. **註冊帳號**
   - 前往 [n8n Cloud](https://n8n.cloud)
   - 建立新帳號或登入
   - 選擇適合的方案

2. **建立工作區**
   - 點擊「Create Workspace」
   - 設定工作區名稱
   - 選擇地區

3. **匯入工作流程**
   - 在 n8n 介面中點擊「Import from File」
   - 上傳 `n8n-workflows/` 目錄中的 JSON 檔案
   - 依序匯入所有工作流程

4. **設定環境變數**
   - 前往 Settings > Environment Variables
   - 添加以下變數：
     ```
     GEMINI_API_KEY=your-gemini-api-key
     CORS_ORIGIN=https://your-frontend-domain.com
     ```

5. **啟用工作流程**
   - 開啟每個工作流程
   - 點擊「Active」開關
   - 測試 webhook 端點

### 2. 自託管 n8n 部署

#### Docker Compose 部署

1. **建立部署目錄**
   ```bash
   mkdir social-media-ai-backend
   cd social-media-ai-backend
   ```

2. **建立 docker-compose.yml**
   ```yaml
   version: '3.8'
   
   services:
     n8n:
       image: n8nio/n8n:latest
       container_name: social-media-ai-n8n
       restart: unless-stopped
       ports:
         - "5678:5678"
       environment:
         - N8N_HOST=${N8N_HOST:-localhost}
         - N8N_PORT=5678
         - N8N_PROTOCOL=${N8N_PROTOCOL:-http}
         - WEBHOOK_URL=${WEBHOOK_URL:-http://localhost:5678/}
         - N8N_BASIC_AUTH_ACTIVE=true
         - N8N_BASIC_AUTH_USER=${N8N_USER:-admin}
         - N8N_BASIC_AUTH_PASSWORD=${N8N_PASSWORD}
         - GEMINI_API_KEY=${GEMINI_API_KEY}
         - N8N_CORS_ORIGIN=${CORS_ORIGIN:-*}
         - N8N_LOG_LEVEL=${LOG_LEVEL:-info}
       volumes:
         - n8n_data:/home/node/.n8n
         - /etc/localtime:/etc/localtime:ro
       networks:
         - n8n_network
   
     # 可選：添加 PostgreSQL 資料庫
     postgres:
       image: postgres:13
       container_name: social-media-ai-db
       restart: unless-stopped
       environment:
         - POSTGRES_DB=n8n
         - POSTGRES_USER=n8n
         - POSTGRES_PASSWORD=${DB_PASSWORD}
       volumes:
         - postgres_data:/var/lib/postgresql/data
       networks:
         - n8n_network
   
   volumes:
     n8n_data:
     postgres_data:
   
   networks:
     n8n_network:
       driver: bridge
   ```

3. **建立環境變數檔案**
   ```bash
   # .env
   N8N_HOST=your-domain.com
   N8N_PROTOCOL=https
   WEBHOOK_URL=https://your-domain.com/
   N8N_USER=admin
   N8N_PASSWORD=your-secure-password
   GEMINI_API_KEY=your-gemini-api-key
   CORS_ORIGIN=https://your-frontend-domain.com
   DB_PASSWORD=your-db-password
   LOG_LEVEL=info
   ```

4. **啟動服務**
   ```bash
   docker-compose up -d
   ```

#### Kubernetes 部署

1. **建立 Namespace**
   ```yaml
   # namespace.yaml
   apiVersion: v1
   kind: Namespace
   metadata:
     name: social-media-ai
   ```

2. **建立 ConfigMap**
   ```yaml
   # configmap.yaml
   apiVersion: v1
   kind: ConfigMap
   metadata:
     name: n8n-config
     namespace: social-media-ai
   data:
     N8N_HOST: "your-domain.com"
     N8N_PROTOCOL: "https"
     WEBHOOK_URL: "https://your-domain.com/"
     N8N_CORS_ORIGIN: "https://your-frontend-domain.com"
   ```

3. **建立 Secret**
   ```yaml
   # secret.yaml
   apiVersion: v1
   kind: Secret
   metadata:
     name: n8n-secrets
     namespace: social-media-ai
   type: Opaque
   data:
     N8N_BASIC_AUTH_PASSWORD: <base64-encoded-password>
     GEMINI_API_KEY: <base64-encoded-api-key>
   ```

4. **建立 Deployment**
   ```yaml
   # deployment.yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: n8n
     namespace: social-media-ai
   spec:
     replicas: 1
     selector:
       matchLabels:
         app: n8n
     template:
       metadata:
         labels:
           app: n8n
       spec:
         containers:
         - name: n8n
           image: n8nio/n8n:latest
           ports:
           - containerPort: 5678
           envFrom:
           - configMapRef:
               name: n8n-config
           - secretRef:
               name: n8n-secrets
           volumeMounts:
           - name: n8n-data
             mountPath: /home/node/.n8n
         volumes:
         - name: n8n-data
           persistentVolumeClaim:
             claimName: n8n-pvc
   ```

5. **建立 Service**
   ```yaml
   # service.yaml
   apiVersion: v1
   kind: Service
   metadata:
     name: n8n-service
     namespace: social-media-ai
   spec:
     selector:
       app: n8n
     ports:
     - port: 80
       targetPort: 5678
     type: ClusterIP
   ```

## 🌍 環境配置

### 開發環境

```bash
# 前端配置
API_BASE_URL=http://localhost:5678/webhook
ENVIRONMENT=development
DEBUG_MODE=true

# n8n 配置
N8N_HOST=localhost
N8N_PROTOCOL=http
N8N_BASIC_AUTH_ACTIVE=false
N8N_LOG_LEVEL=debug
```

### 測試環境

```bash
# 前端配置
API_BASE_URL=https://test-api.your-domain.com/webhook
ENVIRONMENT=staging
DEBUG_MODE=false

# n8n 配置
N8N_HOST=test-api.your-domain.com
N8N_PROTOCOL=https
N8N_BASIC_AUTH_ACTIVE=true
N8N_LOG_LEVEL=info
```

### 生產環境

```bash
# 前端配置
API_BASE_URL=https://api.your-domain.com/webhook
ENVIRONMENT=production
DEBUG_MODE=false

# n8n 配置
N8N_HOST=api.your-domain.com
N8N_PROTOCOL=https
N8N_BASIC_AUTH_ACTIVE=true
N8N_LOG_LEVEL=warn
```

## 🔒 域名和 SSL

### 1. 域名設定

#### DNS 記錄配置

```
# A 記錄
your-domain.com.        A    123.456.789.10
api.your-domain.com.    A    123.456.789.11

# CNAME 記錄
www.your-domain.com.    CNAME    your-domain.com.
```

### 2. SSL 憑證

#### Let's Encrypt (免費)

```bash
# 安裝 Certbot
sudo apt install certbot python3-certbot-nginx

# 獲取憑證
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 自動更新
sudo crontab -e
# 添加：0 12 * * * /usr/bin/certbot renew --quiet
```

#### Cloudflare (推薦)

1. **設定 Cloudflare**
   - 將域名 DNS 指向 Cloudflare
   - 啟用 SSL/TLS 加密
   - 設定 Page Rules

2. **Cloudflare 配置**
   ```javascript
   // Page Rules
   your-domain.com/*
   - Always Use HTTPS: On
   - Browser Cache TTL: 4 hours
   - Cache Level: Standard
   
   api.your-domain.com/*
   - SSL: Full (strict)
   - Always Use HTTPS: On
   - Cache Level: Bypass
   ```

## 📊 監控和維護

### 1. 健康檢查

#### 前端監控

```javascript
// 建立健康檢查腳本
async function healthCheck() {
  try {
    const response = await fetch('/api/social-media-ai-health');
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ 服務正常');
      return true;
    } else {
      console.error('❌ 服務異常');
      return false;
    }
  } catch (error) {
    console.error('❌ 連線失敗:', error);
    return false;
  }
}

// 定期檢查
setInterval(healthCheck, 60000); // 每分鐘檢查一次
```

#### 後端監控

```bash
# 建立監控腳本
#!/bin/bash
# health-check.sh

API_URL="https://api.your-domain.com/webhook/social-media-ai-health"
WEBHOOK_URL="https://hooks.slack.com/your-webhook-url"

response=$(curl -s -o /dev/null -w "%{http_code}" $API_URL)

if [ $response -ne 200 ]; then
    curl -X POST -H 'Content-type: application/json' \
        --data '{"text":"🚨 Social Media AI API 異常！HTTP 狀態碼: '$response'"}' \
        $WEBHOOK_URL
fi
```

### 2. 日誌管理

#### 前端日誌

```javascript
// 日誌收集
class Logger {
  static log(level, message, data = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    // 本地儲存
    const logs = JSON.parse(localStorage.getItem('app-logs') || '[]');
    logs.push(logEntry);
    logs.splice(0, logs.length - 1000); // 保留最近 1000 條
    localStorage.setItem('app-logs', JSON.stringify(logs));
    
    // 發送到監控服務（可選）
    if (level === 'error') {
      this.sendToMonitoring(logEntry);
    }
  }
  
  static sendToMonitoring(logEntry) {
    fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logEntry)
    }).catch(console.error);
  }
}
```

#### 後端日誌

```bash
# 設定 n8n 日誌輪轉
# /etc/logrotate.d/n8n
/var/log/n8n/*.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    notifempty
    create 644 n8n n8n
    postrotate
        docker kill -s USR1 social-media-ai-n8n
    endscript
}
```

### 3. 備份策略

#### 自動備份腳本

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backups/social-media-ai"
DATE=$(date +%Y%m%d_%H%M%S)

# 建立備份目錄
mkdir -p $BACKUP_DIR

# 備份 n8n 工作流程
docker exec social-media-ai-n8n n8n export:workflow --all --output=/tmp/workflows.json
docker cp social-media-ai-n8n:/tmp/workflows.json $BACKUP_DIR/workflows_$DATE.json

# 備份資料庫
docker exec social-media-ai-db pg_dump -U n8n n8n > $BACKUP_DIR/database_$DATE.sql

# 清理舊備份（保留 30 天）
find $BACKUP_DIR -name "*.json" -mtime +30 -delete
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete

echo "備份完成: $DATE"
```

## 🔧 故障排除

### 常見問題

#### 1. CORS 錯誤
**症狀**：瀏覽器控制台顯示 CORS 錯誤  
**解決方案**：
```bash
# 檢查 n8n CORS 設定
docker exec social-media-ai-n8n env | grep CORS

# 更新 CORS 設定
docker-compose down
# 編輯 .env 檔案
# CORS_ORIGIN=https://your-frontend-domain.com
docker-compose up -d
```

#### 2. SSL 憑證問題
**症狀**：瀏覽器顯示「不安全」警告  
**解決方案**：
```bash
# 檢查憑證狀態
sudo certbot certificates

# 更新憑證
sudo certbot renew --force-renewal

# 重新載入 Nginx
sudo systemctl reload nginx
```

#### 3. API 回應緩慢
**症狀**：API 請求超過 10 秒  
**解決方案**：
- 檢查 Gemini API 配額
- 優化 n8n 工作流程
- 增加伺服器資源
- 使用 CDN 加速

### 監控指標

| 指標 | 正常範圍 | 警告閾值 | 緊急閾值 |
|------|----------|----------|----------|
| API 回應時間 | < 3s | > 5s | > 10s |
| 錯誤率 | < 1% | > 5% | > 10% |
| CPU 使用率 | < 70% | > 80% | > 90% |
| 記憶體使用率 | < 80% | > 85% | > 95% |
| 磁碟使用率 | < 80% | > 85% | > 95% |

### 緊急應變

#### 服務中斷處理流程

1. **確認問題範圍**
   - 檢查監控儀表板
   - 確認是前端還是後端問題
   - 檢查第三方服務狀態

2. **快速修復**
   - 重啟相關服務
   - 切換到備用環境
   - 啟用維護模式

3. **根本原因分析**
   - 檢查日誌檔案
   - 分析錯誤模式
   - 識別根本原因

4. **永久修復**
   - 實施修復方案
   - 更新監控規則
   - 改善預防措施

---

完成部署後，記得定期檢查系統狀態並保持備份的最新狀態。如有任何問題，請參考故障排除章節或聯繫技術支援。
