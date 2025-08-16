/**
 * 應用程式配置檔案
 * 包含所有全域設定和常數
 */

// 應用程式配置
const CONFIG = {
    // API 設定 - 配合您的 n8n 後端
    API: {
        BASE_URL: 'http://localhost:5678/webhook/aced8c27-9223-416a-b2f5-439eaa16f11a', // 您的實際 webhook 端點
        ENDPOINTS: {
            CHAT: '', // 直接使用 BASE_URL，不需要額外路徑
            MODELS: '/models', // 如果您有其他 webhook，可以這樣設定
            HEALTH: '/health'
        },
        TIMEOUT: 30000, // 30 秒
        RETRY_ATTEMPTS: 3,
        RETRY_DELAY: 1000, // 1 秒
        // 開發模式設定
        DEV_MODE: true,
        MOCK_RESPONSES: false // 設為 true 可使用模擬回應進行測試
    },

    // 聊天設定
    CHAT: {
        MAX_HISTORY_LENGTH: 50,
        MAX_MESSAGE_LENGTH: 4000,
        AUTO_SCROLL_THRESHOLD: 100,
        TYPING_DELAY: 1000,
        DEFAULT_MODEL: 'gemini-2.5-flash'
    },

    // UI 設定
    UI: {
        THEME_KEY: 'social-media-ai-theme',
        SETTINGS_KEY: 'social-media-ai-settings',
        CHAT_HISTORY_KEY: 'social-media-ai-chat-history',
        SIDEBAR_STATE_KEY: 'social-media-ai-sidebar-state',
        TOAST_DURATION: 5000,
        LOADING_MIN_DURATION: 500
    },

    // 模型設定
    MODELS: {
        'gemini-2.5-pro': {
            name: 'Gemini 2.5 Pro',
            description: '最強大的模型，適合複雜任務',
            maxTokens: 8192,
            temperature: 0.7
        },
        'gemini-2.5-flash': {
            name: 'Gemini 2.5 Flash',
            description: '快速回應，適合一般對話',
            maxTokens: 4096,
            temperature: 0.7
        },
        'gemini-2.0-flash-001': {
            name: 'Gemini 2.0 Flash-001',
            description: '平衡效能與速度',
            maxTokens: 4096,
            temperature: 0.7
        },
        'gemini-2.0-flash-lite-001': {
            name: 'Gemini 2.0 Flash-Lite-001',
            description: '輕量級模型，快速回應',
            maxTokens: 2048,
            temperature: 0.7
        }
    },

    // 預設語氣模板
    PERSONA_TEMPLATES: {
        professional: {
            name: '專業行銷',
            icon: 'fas fa-briefcase',
            prompt: '你是一位專業的社群媒體行銷專家，擁有豐富的數位行銷經驗。請用友善且專業的語氣回答問題，提供實用的行銷建議和策略。'
        },
        creative: {
            name: '創意活潑',
            icon: 'fas fa-palette',
            prompt: '你是一位創意十足的內容創作者，善於發想有趣的點子和創新的內容形式。請用活潑有趣的語氣回答問題，激發創意靈感。'
        },
        consultant: {
            name: '顧問專家',
            icon: 'fas fa-user-tie',
            prompt: '你是一位資深的社群媒體顧問，具備深厚的產業知識和豐富的實戰經驗。請用簡潔明瞭的語氣提供專業建議和解決方案。'
        },
        friendly: {
            name: '親切助手',
            icon: 'fas fa-heart',
            prompt: '你是一位親切友善的AI助手，總是樂於幫助使用者解決問題。請用溫暖親切的語氣回答問題，讓使用者感到舒適自在。'
        }
    },

    // 錯誤訊息
    ERRORS: {
        NETWORK_ERROR: '網路連線發生問題，請檢查您的網路連線',
        API_ERROR: 'API 服務暫時無法使用，請稍後再試',
        TIMEOUT_ERROR: '請求逾時，請稍後再試',
        INVALID_INPUT: '輸入內容無效，請檢查後重新輸入',
        RATE_LIMIT: '請求過於頻繁，請稍後再試',
        SERVER_ERROR: '伺服器發生錯誤，請稍後再試',
        UNKNOWN_ERROR: '發生未知錯誤，請稍後再試'
    },

    // 成功訊息
    SUCCESS: {
        SETTINGS_SAVED: '設定已儲存',
        CHAT_CLEARED: '對話已清除',
        THEME_CHANGED: '主題已切換',
        MESSAGE_SENT: '訊息已發送'
    },

    // 動畫設定
    ANIMATIONS: {
        FADE_DURATION: 300,
        SLIDE_DURATION: 250,
        BOUNCE_DURATION: 400,
        SCALE_DURATION: 200
    },

    // 快捷鍵
    SHORTCUTS: {
        SEND_MESSAGE: 'Enter',
        NEW_LINE: 'Shift+Enter',
        CLEAR_CHAT: 'Ctrl+K',
        TOGGLE_SIDEBAR: 'Ctrl+B',
        TOGGLE_THEME: 'Ctrl+D',
        FOCUS_INPUT: '/'
    },

    // 語音輸入設定（未來功能）
    VOICE: {
        LANGUAGE: 'zh-TW',
        CONTINUOUS: false,
        INTERIM_RESULTS: true
    },

    // 檔案上傳設定（未來功能）
    UPLOAD: {
        MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
        ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'text/plain'],
        MAX_FILES: 5
    }
};

// 預設設定
const DEFAULT_SETTINGS = {
    theme: 'light',
    model: CONFIG.CHAT.DEFAULT_MODEL,
    persona: '',
    maxTokens: 2048,
    temperature: 0.7,
    autoScroll: true,
    soundEnabled: false,
    compactMode: false,
    showTimestamps: true,
    sidebarCollapsed: false
};

// 工具函數
const UTILS = {
    /**
     * 深度合併物件
     */
    deepMerge: (target, source) => {
        const result = { ...target };
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = UTILS.deepMerge(result[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        return result;
    },

    /**
     * 防抖函數
     */
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * 節流函數
     */
    throttle: (func, limit) => {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * 格式化時間
     */
    formatTime: (date) => {
        return new Intl.DateTimeFormat('zh-TW', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(date);
    },

    /**
     * 格式化日期
     */
    formatDate: (date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return '今天';
        } else if (days === 1) {
            return '昨天';
        } else if (days < 7) {
            return `${days} 天前`;
        } else {
            return new Intl.DateTimeFormat('zh-TW', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            }).format(date);
        }
    },

    /**
     * 生成唯一 ID
     */
    generateId: () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * 清理 HTML 標籤
     */
    sanitizeHtml: (html) => {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    },

    /**
     * 檢查是否為行動裝置
     */
    isMobile: () => {
        return window.innerWidth <= 768;
    },

    /**
     * 複製文字到剪貼簿
     */
    copyToClipboard: async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // 降級方案
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            const success = document.execCommand('copy');
            document.body.removeChild(textArea);
            return success;
        }
    }
};

// 匯出配置
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, DEFAULT_SETTINGS, UTILS };
}
