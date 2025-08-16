/**
 * 主應用程式檔案
 * 負責初始化和協調所有模組
 */

class App {
    constructor() {
        this.initialized = false;
        this.modules = {};
        
        this.init();
    }

    /**
     * 初始化應用程式
     */
    async init() {
        try {
            console.log('[App] 開始初始化應用程式...');
            
            // 等待 DOM 載入完成
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }

            // 初始化各個模組
            await this.initializeModules();
            
            // 設定全域錯誤處理
            this.setupErrorHandling();
            
            // 設定效能監控
            this.setupPerformanceMonitoring();
            
            // 註冊 Service Worker（未來功能）
            // await this.registerServiceWorker();
            
            this.initialized = true;
            console.log('[App] 應用程式初始化完成');
            
            // 觸發初始化完成事件
            this.dispatchEvent('app:initialized');
            
        } catch (error) {
            console.error('[App] 應用程式初始化失敗:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * 初始化各個模組
     */
    async initializeModules() {
        console.log('[App] 初始化模組...');
        
        // 檢查必要的全域物件是否存在
        if (typeof uiManager === 'undefined') {
            throw new Error('UIManager 未載入');
        }
        
        if (typeof apiClient === 'undefined') {
            throw new Error('ApiClient 未載入');
        }
        
        if (typeof connectionManager === 'undefined') {
            throw new Error('ConnectionManager 未載入');
        }

        // 初始化聊天管理器
        window.chatManager = new ChatManager(apiClient, uiManager);
        
        // 儲存模組參考
        this.modules = {
            ui: uiManager,
            api: apiClient,
            connection: connectionManager,
            chat: window.chatManager
        };

        // 設定模組間的通訊
        this.setupModuleCommunication();
        
        console.log('[App] 所有模組初始化完成');
    }

    /**
     * 設定模組間的通訊
     */
    setupModuleCommunication() {
        // 連線狀態變化通知
        this.modules.connection.addListener((status) => {
            console.log('[App] 連線狀態變化:', status);
            this.dispatchEvent('connection:status-changed', { status });
        });

        // 聊天事件監聽
        this.addEventListener('chat:message-sent', (event) => {
            console.log('[App] 訊息已發送:', event.detail);
        });

        this.addEventListener('chat:message-received', (event) => {
            console.log('[App] 收到回應:', event.detail);
        });

        // UI 事件監聽
        this.addEventListener('ui:theme-changed', (event) => {
            console.log('[App] 主題已變更:', event.detail);
        });

        this.addEventListener('ui:settings-changed', (event) => {
            console.log('[App] 設定已變更:', event.detail);
        });
    }

    /**
     * 設定全域錯誤處理
     */
    setupErrorHandling() {
        // 捕獲未處理的 Promise 拒絕
        window.addEventListener('unhandledrejection', (event) => {
            console.error('[App] 未處理的 Promise 拒絕:', event.reason);
            
            // 顯示使用者友善的錯誤訊息
            if (this.modules.ui) {
                this.modules.ui.showToast('error', '發生未預期的錯誤，請重新整理頁面');
            }
            
            // 防止錯誤顯示在控制台
            event.preventDefault();
        });

        // 捕獲全域 JavaScript 錯誤
        window.addEventListener('error', (event) => {
            console.error('[App] 全域錯誤:', event.error);
            
            // 記錄錯誤詳情
            this.logError({
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error
            });
        });

        // 捕獲資源載入錯誤
        window.addEventListener('error', (event) => {
            if (event.target !== window) {
                console.error('[App] 資源載入錯誤:', event.target.src || event.target.href);
            }
        }, true);
    }

    /**
     * 設定效能監控
     */
    setupPerformanceMonitoring() {
        // 監控頁面載入效能
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                if (perfData) {
                    console.log('[App] 頁面載入效能:', {
                        domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                        loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
                        totalTime: perfData.loadEventEnd - perfData.fetchStart
                    });
                }
            }, 0);
        });

        // 監控記憶體使用（如果支援）
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.9) {
                    console.warn('[App] 記憶體使用量過高:', {
                        used: Math.round(memory.usedJSHeapSize / 1024 / 1024) + 'MB',
                        limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024) + 'MB'
                    });
                }
            }, 30000); // 每 30 秒檢查一次
        }
    }

    /**
     * 註冊 Service Worker（未來功能）
     */
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('[App] Service Worker 註冊成功:', registration);
                
                // 監聽更新
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // 有新版本可用
                            this.showUpdateNotification();
                        }
                    });
                });
                
            } catch (error) {
                console.error('[App] Service Worker 註冊失敗:', error);
            }
        }
    }

    /**
     * 顯示更新通知
     */
    showUpdateNotification() {
        if (this.modules.ui) {
            // 這裡可以顯示一個更新通知
            console.log('[App] 有新版本可用');
        }
    }

    /**
     * 處理初始化錯誤
     */
    handleInitializationError(error) {
        // 顯示錯誤頁面或訊息
        const errorHtml = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: #f8f9fa;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                z-index: 9999;
            ">
                <div style="text-align: center; max-width: 500px; padding: 2rem;">
                    <div style="font-size: 4rem; color: #ef4444; margin-bottom: 1rem;">⚠️</div>
                    <h1 style="color: #1e293b; margin-bottom: 1rem;">應用程式載入失敗</h1>
                    <p style="color: #64748b; margin-bottom: 2rem;">
                        很抱歉，應用程式無法正常載入。請嘗試重新整理頁面，或聯繫技術支援。
                    </p>
                    <button onclick="window.location.reload()" style="
                        background: #2563eb;
                        color: white;
                        border: none;
                        padding: 0.75rem 1.5rem;
                        border-radius: 0.5rem;
                        font-size: 1rem;
                        cursor: pointer;
                        margin-right: 1rem;
                    ">重新整理</button>
                    <button onclick="console.log('${error.message}')" style="
                        background: #6b7280;
                        color: white;
                        border: none;
                        padding: 0.75rem 1.5rem;
                        border-radius: 0.5rem;
                        font-size: 1rem;
                        cursor: pointer;
                    ">查看詳情</button>
                </div>
            </div>
        `;
        
        document.body.innerHTML = errorHtml;
    }

    /**
     * 記錄錯誤
     */
    logError(errorInfo) {
        // 這裡可以發送錯誤報告到伺服器
        const errorReport = {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            ...errorInfo
        };
        
        console.error('[App] 錯誤報告:', errorReport);
        
        // 未來可以發送到錯誤追蹤服務
        // this.sendErrorReport(errorReport);
    }

    /**
     * 事件系統
     */
    addEventListener(type, listener) {
        document.addEventListener(type, listener);
    }

    removeEventListener(type, listener) {
        document.removeEventListener(type, listener);
    }

    dispatchEvent(type, detail = null) {
        const event = new CustomEvent(type, { detail });
        document.dispatchEvent(event);
    }

    /**
     * 獲取應用程式狀態
     */
    getStatus() {
        return {
            initialized: this.initialized,
            modules: Object.keys(this.modules),
            version: '1.0.0',
            buildTime: new Date().toISOString()
        };
    }

    /**
     * 重新啟動應用程式
     */
    async restart() {
        console.log('[App] 重新啟動應用程式...');
        
        // 清理現有模組
        Object.values(this.modules).forEach(module => {
            if (module.destroy && typeof module.destroy === 'function') {
                module.destroy();
            }
        });
        
        this.modules = {};
        this.initialized = false;
        
        // 重新初始化
        await this.init();
    }

    /**
     * 清理資源
     */
    destroy() {
        console.log('[App] 清理應用程式資源...');
        
        // 清理所有模組
        Object.values(this.modules).forEach(module => {
            if (module.destroy && typeof module.destroy === 'function') {
                module.destroy();
            }
        });
        
        this.modules = {};
        this.initialized = false;
    }
}

// 建立並啟動應用程式
const app = new App();

// 將 app 實例暴露到全域範圍（用於除錯）
window.app = app;

// 匯出應用程式類別（如果需要）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}
