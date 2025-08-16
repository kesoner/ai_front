@echo off
REM Social Media AI 開發環境自動設定腳本 (Windows)
setlocal enabledelayedexpansion

echo 🔧 Social Media AI 開發環境自動設定 (Windows)
echo =============================================

REM 檢查 Node.js
echo.
echo [INFO] 檢查 Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Node.js 未安裝
    echo [INFO] 請從以下網址下載並安裝 Node.js 18.0+:
    echo https://nodejs.org/
    echo.
    echo 安裝完成後請重新執行此腳本
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo [SUCCESS] Node.js !NODE_VERSION! 已安裝
)

REM 檢查 npm
echo.
echo [INFO] 檢查 npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm 未安裝
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo [SUCCESS] npm !NPM_VERSION! 已安裝
)

REM 檢查 Git
echo.
echo [INFO] 檢查 Git...
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Git 未安裝
    echo [INFO] 請從以下網址下載並安裝 Git:
    echo https://git-scm.com/
    echo.
    echo 您也可以繼續設定，但無法使用版本控制功能
    pause
) else (
    echo [SUCCESS] Git 已安裝
)

REM 安裝 n8n
echo.
echo [INFO] 檢查 n8n...
n8n --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] 安裝 n8n...
    npm install n8n -g
    if %errorlevel% neq 0 (
        echo [ERROR] n8n 安裝失敗
        echo 請嘗試以管理員身分執行此腳本
        pause
        exit /b 1
    ) else (
        echo [SUCCESS] n8n 安裝完成
    )
) else (
    echo [SUCCESS] n8n 已安裝
)

REM 建立目錄結構
echo.
echo [INFO] 檢查專案目錄結構...
if not exist "frontend" mkdir frontend
if not exist "frontend\js" mkdir frontend\js
if not exist "frontend\css" mkdir frontend\css
if not exist "docs" mkdir docs
if not exist "n8n-workflows" mkdir n8n-workflows
echo [SUCCESS] 目錄結構檢查完成

REM 建立環境變數範本
echo.
echo [INFO] 建立環境變數範本...
if not exist ".env.example" (
    (
        echo # Social Media AI 環境變數範本
        echo # 複製此檔案為 .env 並填入實際值
        echo.
        echo # Gemini API Key ^(從 https://makersuite.google.com/app/apikey 獲取^)
        echo GEMINI_API_KEY=your-gemini-api-key-here
        echo.
        echo # n8n 設定
        echo N8N_HOST=localhost
        echo N8N_PORT=5678
        echo N8N_PROTOCOL=http
        echo.
        echo # 開發模式設定
        echo NODE_ENV=development
        echo DEBUG_MODE=true
        echo.
        echo # CORS 設定
        echo CORS_ORIGIN=http://localhost:8000
    ) > .env.example
    echo [SUCCESS] 環境變數範本已建立: .env.example
) else (
    echo [INFO] 環境變數範本已存在
)

REM 建立開發啟動腳本
echo.
echo [INFO] 建立開發腳本...
(
    echo @echo off
    echo echo 🚀 啟動 Social Media AI 開發環境...
    echo.
    echo REM 檢查 n8n 是否運行
    echo curl -s http://localhost:5678 ^>nul 2^>^&1
    echo if %%errorlevel%% neq 0 ^(
    echo     echo 啟動 n8n...
    echo     start /b n8n start
    echo     echo 等待 n8n 啟動...
    echo     timeout /t 5 /nobreak ^>nul
    echo     echo n8n 已啟動
    echo     echo n8n 介面: http://localhost:5678
    echo ^) else ^(
    echo     echo n8n 已在運行
    echo ^)
    echo.
    echo REM 啟動前端開發伺服器
    echo echo 啟動前端開發伺服器...
    echo echo 前端地址: http://localhost:8000
    echo echo 測試頁面: http://localhost:8000/test.html
    echo echo.
    echo echo 請在瀏覽器中開啟上述網址
    echo python -m http.server 8000
    echo if %%errorlevel%% neq 0 ^(
    echo     echo Python 未安裝，請手動開啟 HTML 檔案
    echo     echo 或使用 Live Server 擴充功能
    echo     pause
    echo ^)
) > start-dev.bat
echo [SUCCESS] 開發啟動腳本已建立: start-dev.bat

REM 建立環境檢查腳本
echo.
echo [INFO] 建立環境檢查腳本...
(
    echo @echo off
    echo echo 🔍 Social Media AI 環境檢查
    echo echo ========================
    echo.
    echo echo 檢查 Node.js...
    echo node --version
    echo.
    echo echo 檢查 npm...
    echo npm --version
    echo.
    echo echo 檢查 n8n...
    echo n8n --version
    echo.
    echo echo 檢查 Git...
    echo git --version
    echo.
    echo echo 檢查專案檔案...
    echo if exist "frontend\index.html" ^(echo ✅ 前端頁面存在^) else ^(echo ❌ 前端頁面缺失^)
    echo if exist "test.html" ^(echo ✅ 測試頁面存在^) else ^(echo ❌ 測試頁面缺失^)
    echo if exist "docs\api.md" ^(echo ✅ API 文件存在^) else ^(echo ❌ API 文件缺失^)
    echo.
    echo echo 檢查端口 5678...
    echo netstat -an ^| findstr :5678
    echo if %%errorlevel%% equ 0 ^(echo ✅ 端口 5678 正在使用^) else ^(echo ⚠️ 端口 5678 未使用^)
    echo.
    echo pause
) > check-env.bat
echo [SUCCESS] 環境檢查腳本已建立: check-env.bat

echo.
echo ✅ Windows 開發環境設定完成！
echo.
echo 下一步：
echo 1. 獲取 Gemini API Key: https://makersuite.google.com/app/apikey
echo 2. 複製 .env.example 為 .env 並填入 API Key
echo 3. 執行環境檢查: check-env.bat
echo 4. 啟動開發環境: start-dev.bat
echo.
echo 📚 更多資訊請參考 README.md
echo.
pause
