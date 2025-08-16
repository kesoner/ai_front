#!/usr/bin/env node

/**
 * Social Media AI 開發環境檢查腳本
 * 檢查所有必要的開發環境需求
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// 顏色輸出
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkCommand(command, minVersion = null) {
    try {
        const output = execSync(command, { encoding: 'utf8', stdio: 'pipe' });
        const version = output.trim();
        
        if (minVersion) {
            const currentVersion = version.match(/\d+\.\d+\.\d+/)?.[0];
            if (currentVersion && compareVersions(currentVersion, minVersion) >= 0) {
                return { success: true, version: currentVersion };
            } else {
                return { success: false, version: currentVersion, required: minVersion };
            }
        }
        
        return { success: true, version };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function compareVersions(version1, version2) {
    const v1 = version1.split('.').map(Number);
    const v2 = version2.split('.').map(Number);
    
    for (let i = 0; i < Math.max(v1.length, v2.length); i++) {
        const num1 = v1[i] || 0;
        const num2 = v2[i] || 0;
        
        if (num1 > num2) return 1;
        if (num1 < num2) return -1;
    }
    
    return 0;
}

function checkFile(filePath, description) {
    const fullPath = path.resolve(filePath);
    if (fs.existsSync(fullPath)) {
        return { success: true, path: fullPath };
    } else {
        return { success: false, path: fullPath, description };
    }
}

function checkPort(port) {
    try {
        const { execSync } = require('child_process');
        // 檢查端口是否被佔用 (跨平台)
        const command = process.platform === 'win32' 
            ? `netstat -an | findstr :${port}`
            : `lsof -i :${port}`;
        
        const output = execSync(command, { encoding: 'utf8', stdio: 'pipe' });
        return { success: true, inUse: output.trim().length > 0, output: output.trim() };
    } catch (error) {
        return { success: true, inUse: false }; // 如果命令失敗，假設端口可用
    }
}

async function checkN8nService() {
    try {
        const response = await fetch('http://localhost:5678');
        return { success: true, status: response.status };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function main() {
    log('🔍 Social Media AI 開發環境檢查', 'bold');
    log('=' .repeat(50), 'blue');
    
    let allPassed = true;
    
    // 檢查 Node.js
    log('\n📦 檢查 Node.js...', 'blue');
    const nodeCheck = checkCommand('node --version', '18.0.0');
    if (nodeCheck.success) {
        log(`✅ Node.js ${nodeCheck.version} (需求: 18.0.0+)`, 'green');
    } else {
        log(`❌ Node.js 未安裝或版本過舊 (當前: ${nodeCheck.version || '未安裝'}, 需求: 18.0.0+)`, 'red');
        log('   安裝方法: https://nodejs.org/', 'yellow');
        allPassed = false;
    }
    
    // 檢查 npm
    log('\n📦 檢查 npm...', 'blue');
    const npmCheck = checkCommand('npm --version', '8.0.0');
    if (npmCheck.success) {
        log(`✅ npm ${npmCheck.version} (需求: 8.0.0+)`, 'green');
    } else {
        log(`❌ npm 未安裝或版本過舊 (當前: ${npmCheck.version || '未安裝'}, 需求: 8.0.0+)`, 'red');
        allPassed = false;
    }
    
    // 檢查 Git
    log('\n📦 檢查 Git...', 'blue');
    const gitCheck = checkCommand('git --version');
    if (gitCheck.success) {
        log(`✅ Git 已安裝`, 'green');
    } else {
        log(`❌ Git 未安裝`, 'red');
        log('   安裝方法: https://git-scm.com/', 'yellow');
        allPassed = false;
    }
    
    // 檢查 n8n
    log('\n🔧 檢查 n8n...', 'blue');
    const n8nCheck = checkCommand('n8n --version');
    if (n8nCheck.success) {
        log(`✅ n8n 已安裝`, 'green');
    } else {
        log(`⚠️  n8n 未全域安裝`, 'yellow');
        log('   安裝方法: npm install n8n -g', 'yellow');
    }
    
    // 檢查 Docker (可選)
    log('\n🐳 檢查 Docker (可選)...', 'blue');
    const dockerCheck = checkCommand('docker --version');
    if (dockerCheck.success) {
        log(`✅ Docker 已安裝`, 'green');
    } else {
        log(`⚠️  Docker 未安裝 (可選)`, 'yellow');
        log('   安裝方法: https://docker.com/', 'yellow');
    }
    
    // 檢查專案檔案
    log('\n📁 檢查專案檔案...', 'blue');
    const files = [
        { path: 'frontend/index.html', desc: '主要前端頁面' },
        { path: 'frontend/js/config.js', desc: '前端配置檔案' },
        { path: 'test.html', desc: '測試頁面' },
        { path: 'test-webhook.html', desc: 'Webhook 測試工具' },
        { path: 'n8n-workflows/social-media-ai-chat.json', desc: 'n8n 工作流程' },
        { path: 'docs/api.md', desc: 'API 文件' }
    ];
    
    for (const file of files) {
        const fileCheck = checkFile(file.path, file.desc);
        if (fileCheck.success) {
            log(`✅ ${file.desc}`, 'green');
        } else {
            log(`❌ 缺少檔案: ${file.path}`, 'red');
            allPassed = false;
        }
    }
    
    // 檢查端口
    log('\n🌐 檢查端口可用性...', 'blue');
    const portCheck = checkPort(5678);
    if (portCheck.success) {
        if (portCheck.inUse) {
            log(`✅ 端口 5678 正在使用中 (可能是 n8n 服務)`, 'green');
        } else {
            log(`⚠️  端口 5678 未使用 (n8n 可能未啟動)`, 'yellow');
        }
    }
    
    // 檢查環境變數
    log('\n🔑 檢查環境變數...', 'blue');
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
        log(`✅ GEMINI_API_KEY 已設定 (${geminiKey.substring(0, 10)}...)`, 'green');
    } else {
        log(`⚠️  GEMINI_API_KEY 未設定`, 'yellow');
        log('   請在 n8n 工作流程中設定 API Key', 'yellow');
    }
    
    // 總結
    log('\n' + '=' .repeat(50), 'blue');
    if (allPassed) {
        log('🎉 所有必要需求都已滿足！', 'green');
        log('\n下一步:', 'blue');
        log('1. 啟動 n8n: n8n start', 'yellow');
        log('2. 匯入工作流程檔案', 'yellow');
        log('3. 開啟測試頁面: open test.html', 'yellow');
    } else {
        log('❌ 部分需求未滿足，請根據上述提示進行安裝', 'red');
    }
    
    log('\n📚 更多資訊請參考 README.md', 'blue');
}

// 如果直接執行此腳本
if (require.main === module) {
    main();
}

module.exports = { checkCommand, checkFile, checkPort, compareVersions };
