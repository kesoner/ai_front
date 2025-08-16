/**
 * API 處理模組
 * 負責所有與後端 API 的通訊
 */

class ApiClient {
    constructor() {
        this.baseUrl = CONFIG.API.BASE_URL;
        this.timeout = CONFIG.API.TIMEOUT;
        this.retryAttempts = CONFIG.API.RETRY_ATTEMPTS;
        this.retryDelay = CONFIG.API.RETRY_DELAY;
    }

    /**
     * 發送 HTTP 請求
     */
    async request(endpoint, options = {}) {
        // 開發模式下使用模擬回應
        if (CONFIG.API.DEV_MODE && CONFIG.API.MOCK_RESPONSES) {
            return this.getMockResponse(endpoint, options);
        }
        const url = `${this.baseUrl}${endpoint}`;
        const defaultOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            timeout: this.timeout,
            ...options
        };

        // 添加請求 ID 用於追蹤
        const requestId = UTILS.generateId();
        defaultOptions.headers['X-Request-ID'] = requestId;

        let lastError;
        
        // 重試機制
        for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
            try {
                console.log(`[API] 請求 ${endpoint} (嘗試 ${attempt}/${this.retryAttempts})`);
                
                const response = await this.fetchWithTimeout(url, defaultOptions);
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const data = await response.json();
                console.log(`[API] 請求成功 ${endpoint}`, data);
                
                return {
                    success: true,
                    data,
                    status: response.status,
                    requestId
                };

            } catch (error) {
                lastError = error;
                console.error(`[API] 請求失敗 ${endpoint} (嘗試 ${attempt}/${this.retryAttempts})`, error);
                
                // 如果不是最後一次嘗試，等待後重試
                if (attempt < this.retryAttempts) {
                    await this.delay(this.retryDelay * attempt);
                }
            }
        }

        // 所有重試都失敗
        return {
            success: false,
            error: this.handleError(lastError),
            requestId
        };
    }

    /**
     * 帶超時的 fetch
     */
    async fetchWithTimeout(url, options) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), options.timeout);

        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('請求逾時');
            }
            throw error;
        }
    }

    /**
     * 延遲函數
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 錯誤處理
     */
    handleError(error) {
        if (error.message.includes('請求逾時')) {
            return CONFIG.ERRORS.TIMEOUT_ERROR;
        } else if (error.message.includes('Failed to fetch')) {
            return CONFIG.ERRORS.NETWORK_ERROR;
        } else if (error.message.includes('HTTP 429')) {
            return CONFIG.ERRORS.RATE_LIMIT;
        } else if (error.message.includes('HTTP 5')) {
            return CONFIG.ERRORS.SERVER_ERROR;
        } else {
            return error.message || CONFIG.ERRORS.UNKNOWN_ERROR;
        }
    }

    /**
     * 發送聊天訊息
     */
    async sendMessage(message, options = {}) {
        const payload = {
            message: message.trim(),
            model: options.model || CONFIG.CHAT.DEFAULT_MODEL,
            persona: options.persona || '',
            history: options.history || [],
            settings: {
                maxTokens: options.maxTokens || 2048,
                temperature: options.temperature || 0.7
            }
        };

        return await this.request(CONFIG.API.ENDPOINTS.CHAT, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    }

    /**
     * 獲取可用模型列表
     */
    async getModels() {
        return await this.request(CONFIG.API.ENDPOINTS.MODELS);
    }

    /**
     * 檢查 API 健康狀態
     */
    async checkHealth() {
        return await this.request(CONFIG.API.ENDPOINTS.HEALTH);
    }

    /**
     * 串流聊天（未來功能）
     */
    async streamMessage(message, options = {}, onChunk = null) {
        const payload = {
            message: message.trim(),
            model: options.model || CONFIG.CHAT.DEFAULT_MODEL,
            persona: options.persona || '',
            history: options.history || [],
            stream: true,
            settings: {
                maxTokens: options.maxTokens || 2048,
                temperature: options.temperature || 0.7
            }
        };

        try {
            const response = await fetch(`${this.baseUrl}${CONFIG.API.ENDPOINTS.CHAT}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'text/event-stream',
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop(); // 保留不完整的行

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        if (data === '[DONE]') {
                            return { success: true };
                        }
                        
                        try {
                            const chunk = JSON.parse(data);
                            if (onChunk) {
                                onChunk(chunk);
                            }
                        } catch (e) {
                            console.warn('無法解析串流資料:', data);
                        }
                    }
                }
            }

            return { success: true };

        } catch (error) {
            console.error('串流請求失敗:', error);
            return {
                success: false,
                error: this.handleError(error)
            };
        }
    }
}

/**
 * 連線狀態管理
 */
class ConnectionManager {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.isOnline = navigator.onLine;
        this.lastHealthCheck = null;
        this.healthCheckInterval = null;
        this.listeners = [];

        this.init();
    }

    init() {
        // 監聽網路狀態變化
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.notifyListeners('online');
            this.startHealthCheck();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.notifyListeners('offline');
            this.stopHealthCheck();
        });

        // 開始健康檢查
        if (this.isOnline) {
            this.startHealthCheck();
        }
    }

    /**
     * 開始健康檢查
     */
    startHealthCheck() {
        this.stopHealthCheck(); // 確保沒有重複的檢查
        
        this.healthCheckInterval = setInterval(async () => {
            const result = await this.apiClient.checkHealth();
            this.lastHealthCheck = new Date();
            
            if (result.success) {
                this.notifyListeners('api-online');
            } else {
                this.notifyListeners('api-offline');
            }
        }, 30000); // 每 30 秒檢查一次

        // 立即執行一次檢查
        this.checkHealth();
    }

    /**
     * 停止健康檢查
     */
    stopHealthCheck() {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
        }
    }

    /**
     * 手動檢查健康狀態
     */
    async checkHealth() {
        const result = await this.apiClient.checkHealth();
        this.lastHealthCheck = new Date();
        
        if (result.success) {
            this.notifyListeners('api-online');
            return true;
        } else {
            this.notifyListeners('api-offline');
            return false;
        }
    }

    /**
     * 添加狀態監聽器
     */
    addListener(callback) {
        this.listeners.push(callback);
    }

    /**
     * 移除狀態監聽器
     */
    removeListener(callback) {
        const index = this.listeners.indexOf(callback);
        if (index > -1) {
            this.listeners.splice(index, 1);
        }
    }

    /**
     * 通知所有監聽器
     */
    notifyListeners(status) {
        this.listeners.forEach(callback => {
            try {
                callback(status);
            } catch (error) {
                console.error('連線狀態監聽器錯誤:', error);
            }
        });
    }

    /**
     * 獲取當前狀態
     */
    getStatus() {
        return {
            isOnline: this.isOnline,
            lastHealthCheck: this.lastHealthCheck,
            isApiHealthy: this.lastHealthCheck && (Date.now() - this.lastHealthCheck.getTime()) < 60000
        };
    }

    /**
     * 清理資源
     */
    destroy() {
        this.stopHealthCheck();
        window.removeEventListener('online', this.handleOnline);
        window.removeEventListener('offline', this.handleOffline);
        this.listeners = [];
    }

    /**
     * 獲取模擬回應（用於測試）
     */
    async getMockResponse(endpoint, options = {}) {
        console.log('[API] 使用模擬回應:', endpoint);

        // 模擬網路延遲
        await this.delay(500 + Math.random() * 1000);

        const requestId = UTILS.generateId();

        if (endpoint === CONFIG.API.ENDPOINTS.CHAT) {
            const mockMessages = [
                '您好！我是 Social Media AI 助手，很高興為您服務！',
                '這是一個很好的問題。讓我為您提供一些建議...',
                '根據目前的社群媒體趨勢，我建議您可以考慮以下幾個方向：\n\n1. 創造有價值的內容\n2. 與粉絲互動\n3. 保持一致的發文頻率',
                '感謝您的提問！如果您需要更多協助，請隨時告訴我。',
                '這個想法很棒！您可以嘗試結合視覺元素來增加貼文的吸引力。'
            ];

            const randomMessage = mockMessages[Math.floor(Math.random() * mockMessages.length)];

            return {
                success: true,
                data: {
                    message: randomMessage,
                    model: options.model || 'gemini-2.5-flash',
                    usage: {
                        promptTokens: 50,
                        completionTokens: 100,
                        totalTokens: 150
                    }
                },
                requestId
            };
        }

        if (endpoint === CONFIG.API.ENDPOINTS.MODELS) {
            return {
                success: true,
                data: {
                    models: Object.keys(CONFIG.MODELS).map(key => ({
                        id: key,
                        name: CONFIG.MODELS[key].name,
                        description: CONFIG.MODELS[key].description
                    }))
                },
                requestId
            };
        }

        if (endpoint === CONFIG.API.ENDPOINTS.HEALTH) {
            return {
                success: true,
                data: {
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    version: '1.0.0'
                },
                requestId
            };
        }

        return {
            success: false,
            error: '未知的端點',
            requestId
        };
    }
}

// 建立全域 API 實例
const apiClient = new ApiClient();
const connectionManager = new ConnectionManager(apiClient);
