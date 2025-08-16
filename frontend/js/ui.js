/**
 * UI 處理模組
 * 負責所有使用者介面的互動和狀態管理
 */

class UIManager {
    constructor() {
        this.elements = {};
        this.state = {
            sidebarCollapsed: false,
            currentTheme: 'light',
            isLoading: false,
            activeModal: null
        };
        this.toasts = [];
        
        this.init();
    }

    /**
     * 初始化 UI 管理器
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadSettings();
        this.setupTheme();
        this.hideLoadingScreen();
    }

    /**
     * 快取 DOM 元素
     */
    cacheElements() {
        this.elements = {
            // 主要容器
            app: document.getElementById('app'),
            loadingScreen: document.getElementById('loading-screen'),
            
            // 頭部
            themeToggle: document.getElementById('theme-toggle'),
            settingsBtn: document.getElementById('settings-btn'),
            clearChat: document.getElementById('clear-chat'),
            
            // 側邊欄
            sidebar: document.getElementById('sidebar'),
            sidebarToggle: document.getElementById('sidebar-toggle'),
            modelSelect: document.getElementById('model-select'),
            personaInput: document.getElementById('persona-input'),
            templateBtns: document.querySelectorAll('.template-btn'),
            connectionDot: document.getElementById('connection-dot'),
            connectionText: document.getElementById('connection-text'),
            apiInfo: document.getElementById('api-info'),
            
            // 聊天區域
            chatHistory: document.getElementById('chat-history'),
            messageInput: document.getElementById('message-input'),
            sendBtn: document.getElementById('send-btn'),
            voiceInput: document.getElementById('voice-input'),
            attachFile: document.getElementById('attach-file'),
            
            // 模態框
            settingsModal: document.getElementById('settings-modal'),
            closeSettings: document.getElementById('close-settings'),
            apiEndpoint: document.getElementById('api-endpoint'),
            maxTokens: document.getElementById('max-tokens'),
            temperature: document.getElementById('temperature'),
            temperatureValue: document.getElementById('temperature-value'),
            saveSettings: document.getElementById('save-settings'),
            resetSettings: document.getElementById('reset-settings'),
            
            // 提示訊息
            errorToast: document.getElementById('error-toast'),
            successToast: document.getElementById('success-toast'),
            errorMessage: document.getElementById('error-message'),
            successMessage: document.getElementById('success-message'),
            closeError: document.getElementById('close-error'),
            closeSuccess: document.getElementById('close-success')
        };
    }

    /**
     * 綁定事件監聽器
     */
    bindEvents() {
        // 主題切換
        this.elements.themeToggle?.addEventListener('click', () => this.toggleTheme());
        
        // 側邊欄切換
        this.elements.sidebarToggle?.addEventListener('click', () => this.toggleSidebar());
        
        // 設定按鈕
        this.elements.settingsBtn?.addEventListener('click', () => this.showModal('settings'));
        this.elements.closeSettings?.addEventListener('click', () => this.hideModal('settings'));
        
        // 清除對話
        this.elements.clearChat?.addEventListener('click', () => this.clearChat());
        
        // 語氣模板按鈕
        this.elements.templateBtns?.forEach(btn => {
            btn.addEventListener('click', () => {
                const persona = btn.dataset.persona;
                this.elements.personaInput.value = persona;
                this.showToast('success', '語氣模板已套用');
            });
        });
        
        // 訊息輸入
        this.elements.messageInput?.addEventListener('input', () => this.handleInputChange());
        this.elements.messageInput?.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        // 發送按鈕
        this.elements.sendBtn?.addEventListener('click', () => this.sendMessage());
        
        // 設定相關
        this.elements.temperature?.addEventListener('input', (e) => {
            this.elements.temperatureValue.textContent = e.target.value;
        });
        
        this.elements.saveSettings?.addEventListener('click', () => this.saveSettings());
        this.elements.resetSettings?.addEventListener('click', () => this.resetSettings());
        
        // 提示訊息關閉
        this.elements.closeError?.addEventListener('click', () => this.hideToast('error'));
        this.elements.closeSuccess?.addEventListener('click', () => this.hideToast('success'));
        
        // 模態框背景點擊關閉
        this.elements.settingsModal?.addEventListener('click', (e) => {
            if (e.target === this.elements.settingsModal) {
                this.hideModal('settings');
            }
        });
        
        // 鍵盤快捷鍵
        document.addEventListener('keydown', (e) => this.handleGlobalKeyDown(e));
        
        // 視窗大小變化
        window.addEventListener('resize', UTILS.debounce(() => this.handleResize(), 250));
        
        // 點擊外部關閉側邊欄（行動裝置）
        document.addEventListener('click', (e) => this.handleOutsideClick(e));
    }

    /**
     * 載入設定
     */
    loadSettings() {
        const savedSettings = localStorage.getItem(CONFIG.UI.SETTINGS_KEY);
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                this.applySettings(settings);
            } catch (error) {
                console.error('載入設定失敗:', error);
            }
        }
        
        // 載入側邊欄狀態
        const sidebarState = localStorage.getItem(CONFIG.UI.SIDEBAR_STATE_KEY);
        if (sidebarState === 'collapsed') {
            this.state.sidebarCollapsed = true;
            this.elements.sidebar?.classList.add('collapsed');
        }
    }

    /**
     * 套用設定
     */
    applySettings(settings) {
        if (settings.theme) {
            this.state.currentTheme = settings.theme;
        }
        
        if (settings.model && this.elements.modelSelect) {
            this.elements.modelSelect.value = settings.model;
        }
        
        if (settings.persona && this.elements.personaInput) {
            this.elements.personaInput.value = settings.persona;
        }
        
        if (settings.maxTokens && this.elements.maxTokens) {
            this.elements.maxTokens.value = settings.maxTokens;
        }
        
        if (settings.temperature !== undefined && this.elements.temperature) {
            this.elements.temperature.value = settings.temperature;
            this.elements.temperatureValue.textContent = settings.temperature;
        }
    }

    /**
     * 設定主題
     */
    setupTheme() {
        const savedTheme = localStorage.getItem(CONFIG.UI.THEME_KEY) || 'light';
        this.setTheme(savedTheme);
    }

    /**
     * 設定主題
     */
    setTheme(theme) {
        this.state.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(CONFIG.UI.THEME_KEY, theme);
        
        // 更新主題切換按鈕圖示
        const icon = this.elements.themeToggle?.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    /**
     * 切換主題
     */
    toggleTheme() {
        const newTheme = this.state.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
        this.showToast('success', CONFIG.SUCCESS.THEME_CHANGED);
    }

    /**
     * 切換側邊欄
     */
    toggleSidebar() {
        this.state.sidebarCollapsed = !this.state.sidebarCollapsed;
        
        if (this.state.sidebarCollapsed) {
            this.elements.sidebar?.classList.add('collapsed');
            localStorage.setItem(CONFIG.UI.SIDEBAR_STATE_KEY, 'collapsed');
        } else {
            this.elements.sidebar?.classList.remove('collapsed');
            localStorage.setItem(CONFIG.UI.SIDEBAR_STATE_KEY, 'expanded');
        }
        
        // 更新切換按鈕圖示
        const icon = this.elements.sidebarToggle?.querySelector('i');
        if (icon) {
            icon.className = this.state.sidebarCollapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-left';
        }
    }

    /**
     * 隱藏載入畫面
     */
    hideLoadingScreen() {
        setTimeout(() => {
            this.elements.loadingScreen?.classList.add('hidden');
            setTimeout(() => {
                if (this.elements.loadingScreen) {
                    this.elements.loadingScreen.style.display = 'none';
                }
            }, CONFIG.ANIMATIONS.FADE_DURATION);
        }, CONFIG.UI.LOADING_MIN_DURATION);
    }

    /**
     * 顯示模態框
     */
    showModal(modalName) {
        const modal = this.elements[`${modalName}Modal`];
        if (modal) {
            this.state.activeModal = modalName;
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    /**
     * 隱藏模態框
     */
    hideModal(modalName) {
        const modal = this.elements[`${modalName}Modal`];
        if (modal) {
            this.state.activeModal = null;
            modal.classList.remove('show');
            document.body.style.overflow = '';
        }
    }

    /**
     * 顯示提示訊息
     */
    showToast(type, message, duration = CONFIG.UI.TOAST_DURATION) {
        const toast = this.elements[`${type}Toast`];
        const messageElement = this.elements[`${type}Message`];
        
        if (toast && messageElement) {
            messageElement.textContent = message;
            toast.classList.add('show');
            
            // 自動隱藏
            const timeoutId = setTimeout(() => {
                this.hideToast(type);
            }, duration);
            
            // 儲存 timeout ID 以便手動關閉時清除
            toast.dataset.timeoutId = timeoutId;
            
            this.toasts.push({ type, timeoutId });
        }
    }

    /**
     * 隱藏提示訊息
     */
    hideToast(type) {
        const toast = this.elements[`${type}Toast`];
        if (toast) {
            toast.classList.remove('show');
            
            // 清除 timeout
            const timeoutId = toast.dataset.timeoutId;
            if (timeoutId) {
                clearTimeout(parseInt(timeoutId));
                delete toast.dataset.timeoutId;
            }
            
            // 從陣列中移除
            this.toasts = this.toasts.filter(t => t.type !== type);
        }
    }

    /**
     * 處理輸入變化
     */
    handleInputChange() {
        const input = this.elements.messageInput;
        if (input) {
            const hasContent = input.value.trim().length > 0;
            this.elements.sendBtn.disabled = !hasContent;
            
            // 自動調整高度
            input.style.height = 'auto';
            input.style.height = Math.min(input.scrollHeight, 120) + 'px';
        }
    }

    /**
     * 處理按鍵事件
     */
    handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.sendMessage();
        }
    }

    /**
     * 處理全域按鍵事件
     */
    handleGlobalKeyDown(e) {
        // Ctrl+K 清除對話
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            this.clearChat();
        }
        
        // Ctrl+B 切換側邊欄
        if (e.ctrlKey && e.key === 'b') {
            e.preventDefault();
            this.toggleSidebar();
        }
        
        // Ctrl+D 切換主題
        if (e.ctrlKey && e.key === 'd') {
            e.preventDefault();
            this.toggleTheme();
        }
        
        // ESC 關閉模態框
        if (e.key === 'Escape' && this.state.activeModal) {
            this.hideModal(this.state.activeModal);
        }
        
        // / 聚焦輸入框
        if (e.key === '/' && !e.ctrlKey && !e.altKey && document.activeElement !== this.elements.messageInput) {
            e.preventDefault();
            this.elements.messageInput?.focus();
        }
    }

    /**
     * 處理視窗大小變化
     */
    handleResize() {
        // 在行動裝置上自動收合側邊欄
        if (UTILS.isMobile() && !this.state.sidebarCollapsed) {
            this.toggleSidebar();
        }
    }

    /**
     * 處理外部點擊
     */
    handleOutsideClick(e) {
        if (UTILS.isMobile() && !this.state.sidebarCollapsed) {
            const sidebar = this.elements.sidebar;
            if (sidebar && !sidebar.contains(e.target) && !e.target.closest('#sidebar-toggle')) {
                this.toggleSidebar();
            }
        }
    }

    /**
     * 發送訊息（由 ChatManager 實作）
     */
    sendMessage() {
        if (window.chatManager) {
            window.chatManager.sendMessage();
        }
    }

    /**
     * 清除對話（由 ChatManager 實作）
     */
    clearChat() {
        if (window.chatManager) {
            window.chatManager.clearHistory();
        }
    }

    /**
     * 儲存設定
     */
    saveSettings() {
        const settings = {
            theme: this.state.currentTheme,
            model: this.elements.modelSelect?.value,
            persona: this.elements.personaInput?.value,
            maxTokens: parseInt(this.elements.maxTokens?.value) || 2048,
            temperature: parseFloat(this.elements.temperature?.value) || 0.7
        };
        
        localStorage.setItem(CONFIG.UI.SETTINGS_KEY, JSON.stringify(settings));
        this.hideModal('settings');
        this.showToast('success', CONFIG.SUCCESS.SETTINGS_SAVED);
    }

    /**
     * 重設設定
     */
    resetSettings() {
        this.applySettings(DEFAULT_SETTINGS);
        this.showToast('success', '設定已重設為預設值');
    }

    /**
     * 更新連線狀態
     */
    updateConnectionStatus(status) {
        const dot = this.elements.connectionDot;
        const text = this.elements.connectionText;
        const info = this.elements.apiInfo;
        
        if (!dot || !text || !info) return;
        
        switch (status) {
            case 'online':
                dot.className = 'status-dot online';
                text.textContent = '已連線';
                info.innerHTML = '<small>網路連線正常</small>';
                break;
            case 'offline':
                dot.className = 'status-dot offline';
                text.textContent = '離線';
                info.innerHTML = '<small>網路連線中斷</small>';
                break;
            case 'api-online':
                dot.className = 'status-dot online';
                text.textContent = '服務正常';
                info.innerHTML = '<small>API 服務運作正常</small>';
                break;
            case 'api-offline':
                dot.className = 'status-dot offline';
                text.textContent = '服務異常';
                info.innerHTML = '<small>API 服務暫時無法使用</small>';
                break;
        }
    }

    /**
     * 獲取當前設定
     */
    getCurrentSettings() {
        return {
            model: this.elements.modelSelect?.value || CONFIG.CHAT.DEFAULT_MODEL,
            persona: this.elements.personaInput?.value || '',
            maxTokens: parseInt(this.elements.maxTokens?.value) || 2048,
            temperature: parseFloat(this.elements.temperature?.value) || 0.7
        };
    }

    /**
     * 清理資源
     */
    destroy() {
        // 清除所有 toast
        this.toasts.forEach(toast => {
            if (toast.timeoutId) {
                clearTimeout(toast.timeoutId);
            }
        });
        this.toasts = [];
        
        // 移除事件監聽器
        document.removeEventListener('keydown', this.handleGlobalKeyDown);
        window.removeEventListener('resize', this.handleResize);
        document.removeEventListener('click', this.handleOutsideClick);
    }
}

// 建立全域 UI 管理器實例
const uiManager = new UIManager();
