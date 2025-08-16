#!/bin/bash

# Social Media AI 開發環境自動設定腳本
# 支援 macOS 和 Linux

set -e  # 遇到錯誤時停止執行

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日誌函數
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 檢查作業系統
detect_os() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macos"
        log_info "檢測到 macOS 系統"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS="linux"
        log_info "檢測到 Linux 系統"
    else
        log_error "不支援的作業系統: $OSTYPE"
        exit 1
    fi
}

# 檢查並安裝 Node.js
install_nodejs() {
    log_info "檢查 Node.js..."
    
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version | sed 's/v//')
        REQUIRED_VERSION="18.0.0"
        
        if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" = "$REQUIRED_VERSION" ]; then
            log_success "Node.js $NODE_VERSION 已安裝且符合需求"
            return
        else
            log_warning "Node.js 版本過舊 ($NODE_VERSION)，需要 $REQUIRED_VERSION 或更高版本"
        fi
    else
        log_warning "Node.js 未安裝"
    fi
    
    log_info "安裝 Node.js..."
    
    if [[ "$OS" == "macos" ]]; then
        # 檢查是否有 Homebrew
        if command -v brew &> /dev/null; then
            brew install node
        else
            log_error "請先安裝 Homebrew: https://brew.sh/"
            exit 1
        fi
    elif [[ "$OS" == "linux" ]]; then
        # 使用 NodeSource 儲存庫
        curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi
    
    log_success "Node.js 安裝完成"
}

# 安裝 n8n
install_n8n() {
    log_info "檢查 n8n..."
    
    if command -v n8n &> /dev/null; then
        log_success "n8n 已安裝"
        return
    fi
    
    log_info "安裝 n8n..."
    npm install n8n -g
    log_success "n8n 安裝完成"
}

# 檢查並安裝 Git
install_git() {
    log_info "檢查 Git..."
    
    if command -v git &> /dev/null; then
        log_success "Git 已安裝"
        return
    fi
    
    log_info "安裝 Git..."
    
    if [[ "$OS" == "macos" ]]; then
        if command -v brew &> /dev/null; then
            brew install git
        else
            log_error "請先安裝 Homebrew 或從 https://git-scm.com/ 下載 Git"
            exit 1
        fi
    elif [[ "$OS" == "linux" ]]; then
        sudo apt-get update
        sudo apt-get install -y git
    fi
    
    log_success "Git 安裝完成"
}

# 建立開發目錄結構
setup_directories() {
    log_info "檢查專案目錄結構..."
    
    # 檢查必要目錄
    directories=("frontend" "frontend/js" "frontend/css" "docs" "n8n-workflows")
    
    for dir in "${directories[@]}"; do
        if [ ! -d "$dir" ]; then
            log_warning "建立目錄: $dir"
            mkdir -p "$dir"
        fi
    done
    
    log_success "目錄結構檢查完成"
}

# 設定 VS Code 擴充功能 (可選)
setup_vscode() {
    if command -v code &> /dev/null; then
        log_info "檢測到 VS Code，安裝推薦擴充功能..."
        
        extensions=(
            "ritwickdey.LiveServer"
            "esbenp.prettier-vscode"
            "ms-vscode.vscode-eslint"
            "formulahendry.auto-rename-tag"
        )
        
        for ext in "${extensions[@]}"; do
            code --install-extension "$ext" --force
        done
        
        log_success "VS Code 擴充功能安裝完成"
    else
        log_info "VS Code 未安裝，跳過擴充功能設定"
    fi
}

# 建立環境變數檔案
create_env_file() {
    log_info "建立環境變數範本..."
    
    if [ ! -f ".env.example" ]; then
        cat > .env.example << EOF
# Social Media AI 環境變數範本
# 複製此檔案為 .env 並填入實際值

# Gemini API Key (從 https://makersuite.google.com/app/apikey 獲取)
GEMINI_API_KEY=your-gemini-api-key-here

# n8n 設定
N8N_HOST=localhost
N8N_PORT=5678
N8N_PROTOCOL=http

# 開發模式設定
NODE_ENV=development
DEBUG_MODE=true

# CORS 設定
CORS_ORIGIN=http://localhost:8000
EOF
        log_success "環境變數範本已建立: .env.example"
    else
        log_info "環境變數範本已存在"
    fi
}

# 建立開發腳本
create_dev_scripts() {
    log_info "建立開發腳本..."
    
    # 建立啟動腳本
    cat > start-dev.sh << 'EOF'
#!/bin/bash
# 開發環境啟動腳本

echo "🚀 啟動 Social Media AI 開發環境..."

# 檢查 n8n 是否運行
if ! curl -s http://localhost:5678 > /dev/null; then
    echo "啟動 n8n..."
    n8n start &
    N8N_PID=$!
    
    # 等待 n8n 啟動
    echo "等待 n8n 啟動..."
    sleep 5
    
    echo "n8n 已啟動，PID: $N8N_PID"
    echo "n8n 介面: http://localhost:5678"
else
    echo "n8n 已在運行"
fi

# 啟動前端開發伺服器
if command -v python3 &> /dev/null; then
    echo "啟動前端開發伺服器..."
    echo "前端地址: http://localhost:8000"
    echo "測試頁面: http://localhost:8000/test.html"
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "啟動前端開發伺服器..."
    echo "前端地址: http://localhost:8000"
    echo "測試頁面: http://localhost:8000/test.html"
    python -m http.server 8000
else
    echo "Python 未安裝，請手動開啟 HTML 檔案"
    echo "或安裝 Live Server 擴充功能"
fi
EOF

    chmod +x start-dev.sh
    log_success "開發啟動腳本已建立: start-dev.sh"
}

# 主函數
main() {
    echo "🔧 Social Media AI 開發環境自動設定"
    echo "======================================"
    
    detect_os
    install_git
    install_nodejs
    install_n8n
    setup_directories
    setup_vscode
    create_env_file
    create_dev_scripts
    
    echo ""
    echo "✅ 開發環境設定完成！"
    echo ""
    echo "下一步："
    echo "1. 獲取 Gemini API Key: https://makersuite.google.com/app/apikey"
    echo "2. 複製 .env.example 為 .env 並填入 API Key"
    echo "3. 執行環境檢查: node check-environment.js"
    echo "4. 啟動開發環境: ./start-dev.sh"
    echo ""
    echo "📚 更多資訊請參考 README.md"
}

# 執行主函數
main "$@"
