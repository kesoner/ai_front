/**
 * 聊天管理模組
 * 負責聊天功能的核心邏輯
 */

class ChatManager {
    constructor(apiClient, uiManager) {
        this.apiClient = apiClient;
        this.uiManager = uiManager;
        this.history = [];
        this.isProcessing = false;
        this.currentMessageId = null;
        
        this.init();
    }

    /**
     * 初始化聊天管理器
     */
    init() {
        this.loadHistory();
        this.bindEvents();
    }

    /**
     * 綁定事件
     */
    bindEvents() {
        // 監聽連線狀態變化
        connectionManager.addListener((status) => {
            this.uiManager.updateConnectionStatus(status);
        });
    }

    /**
     * 載入聊天歷史
     */
    loadHistory() {
        const savedHistory = localStorage.getItem(CONFIG.UI.CHAT_HISTORY_KEY);
        if (savedHistory) {
            try {
                this.history = JSON.parse(savedHistory);
                this.renderHistory();
            } catch (error) {
                console.error('載入聊天歷史失敗:', error);
                this.history = [];
            }
        }
    }

    /**
     * 儲存聊天歷史
     */
    saveHistory() {
        try {
            // 限制歷史記錄長度
            const limitedHistory = this.history.slice(-CONFIG.CHAT.MAX_HISTORY_LENGTH);
            localStorage.setItem(CONFIG.UI.CHAT_HISTORY_KEY, JSON.stringify(limitedHistory));
            this.history = limitedHistory;
        } catch (error) {
            console.error('儲存聊天歷史失敗:', error);
        }
    }

    /**
     * 渲染聊天歷史
     */
    renderHistory() {
        const chatHistory = this.uiManager.elements.chatHistory;
        if (!chatHistory) return;

        // 清除現有內容（保留歡迎訊息）
        const welcomeMessage = chatHistory.querySelector('.welcome-message');
        chatHistory.innerHTML = '';
        
        if (this.history.length === 0 && welcomeMessage) {
            chatHistory.appendChild(welcomeMessage);
            return;
        }

        // 渲染所有訊息
        this.history.forEach(message => {
            this.renderMessage(message, false);
        });

        this.scrollToBottom();
    }

    /**
     * 渲染單一訊息
     */
    renderMessage(message, animate = true) {
        const chatHistory = this.uiManager.elements.chatHistory;
        if (!chatHistory) return;

        // 移除歡迎訊息
        const welcomeMessage = chatHistory.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }

        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.role}`;
        messageElement.dataset.messageId = message.id;
        
        if (animate) {
            messageElement.style.opacity = '0';
            messageElement.style.transform = 'translateY(20px)';
        }

        const avatar = this.createAvatar(message.role);
        const content = this.createMessageContent(message);

        messageElement.appendChild(avatar);
        messageElement.appendChild(content);

        chatHistory.appendChild(messageElement);

        if (animate) {
            // 觸發動畫
            requestAnimationFrame(() => {
                messageElement.style.transition = 'all 0.3s ease-out';
                messageElement.style.opacity = '1';
                messageElement.style.transform = 'translateY(0)';
            });
        }

        this.scrollToBottom();
        return messageElement;
    }

    /**
     * 建立頭像元素
     */
    createAvatar(role) {
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        
        const icon = document.createElement('i');
        if (role === 'user') {
            icon.className = 'fas fa-user';
        } else {
            icon.className = 'fas fa-robot';
        }
        
        avatar.appendChild(icon);
        return avatar;
    }

    /**
     * 建立訊息內容元素
     */
    createMessageContent(message) {
        const content = document.createElement('div');
        content.className = 'message-content';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        
        if (message.role === 'bot' && message.isLoading) {
            bubble.innerHTML = this.createTypingIndicator();
        } else {
            bubble.innerHTML = this.formatMessageText(message.content);
        }

        const time = document.createElement('div');
        time.className = 'message-time';
        time.textContent = UTILS.formatTime(new Date(message.timestamp));

        content.appendChild(bubble);
        content.appendChild(time);

        return content;
    }

    /**
     * 建立輸入中指示器
     */
    createTypingIndicator() {
        return `
            <span>AI 正在思考中</span>
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
    }

    /**
     * 格式化訊息文字
     */
    formatMessageText(text) {
        if (!text) return '';
        
        // 基本的 HTML 轉義
        let formatted = UTILS.sanitizeHtml(text);
        
        // 處理換行
        formatted = formatted.replace(/\n/g, '<br>');
        
        // 處理粗體 **text**
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // 處理斜體 *text*
        formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        // 處理程式碼 `code`
        formatted = formatted.replace(/`(.*?)`/g, '<code>$1</code>');
        
        // 處理連結 [text](url)
        formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        
        return formatted;
    }

    /**
     * 發送訊息
     */
    async sendMessage() {
        const input = this.uiManager.elements.messageInput;
        if (!input || this.isProcessing) return;

        const messageText = input.value.trim();
        if (!messageText) {
            this.uiManager.showToast('error', '請輸入訊息內容');
            return;
        }

        if (messageText.length > CONFIG.CHAT.MAX_MESSAGE_LENGTH) {
            this.uiManager.showToast('error', `訊息長度不能超過 ${CONFIG.CHAT.MAX_MESSAGE_LENGTH} 字元`);
            return;
        }

        // 檢查連線狀態
        const connectionStatus = connectionManager.getStatus();
        if (!connectionStatus.isOnline) {
            this.uiManager.showToast('error', '網路連線中斷，請檢查您的網路連線');
            return;
        }

        this.isProcessing = true;
        input.value = '';
        this.uiManager.handleInputChange();

        // 建立使用者訊息
        const userMessage = {
            id: UTILS.generateId(),
            role: 'user',
            content: messageText,
            timestamp: new Date().toISOString()
        };

        // 添加到歷史並渲染
        this.history.push(userMessage);
        this.renderMessage(userMessage);

        // 建立載入中的 AI 訊息
        const loadingMessage = {
            id: UTILS.generateId(),
            role: 'bot',
            content: '',
            timestamp: new Date().toISOString(),
            isLoading: true
        };

        this.currentMessageId = loadingMessage.id;
        const loadingElement = this.renderMessage(loadingMessage);

        try {
            // 獲取當前設定
            const settings = this.uiManager.getCurrentSettings();
            
            // 準備 API 請求選項
            const options = {
                model: settings.model,
                persona: settings.persona,
                history: this.getApiHistory(),
                maxTokens: settings.maxTokens,
                temperature: settings.temperature
            };

            // 發送 API 請求
            const response = await this.apiClient.sendMessage(messageText, options);

            if (response.success) {
                // 移除載入中訊息
                if (loadingElement) {
                    loadingElement.remove();
                }

                // 建立 AI 回應訊息
                const botMessage = {
                    id: UTILS.generateId(),
                    role: 'bot',
                    content: response.data.message || '抱歉，我無法生成回應。',
                    timestamp: new Date().toISOString(),
                    model: settings.model
                };

                // 添加到歷史並渲染
                this.history.push(botMessage);
                this.renderMessage(botMessage);
                
                // 儲存歷史
                this.saveHistory();

            } else {
                // 處理錯誤
                if (loadingElement) {
                    loadingElement.remove();
                }

                const errorMessage = {
                    id: UTILS.generateId(),
                    role: 'bot',
                    content: '抱歉，處理您的請求時發生錯誤。請稍後再試。',
                    timestamp: new Date().toISOString(),
                    isError: true
                };

                this.history.push(errorMessage);
                this.renderMessage(errorMessage);
                
                this.uiManager.showToast('error', response.error || CONFIG.ERRORS.UNKNOWN_ERROR);
            }

        } catch (error) {
            console.error('發送訊息失敗:', error);
            
            // 移除載入中訊息
            if (loadingElement) {
                loadingElement.remove();
            }

            this.uiManager.showToast('error', CONFIG.ERRORS.UNKNOWN_ERROR);
        } finally {
            this.isProcessing = false;
            this.currentMessageId = null;
            
            // 重新聚焦輸入框
            setTimeout(() => {
                input.focus();
            }, 100);
        }
    }

    /**
     * 獲取 API 格式的歷史記錄
     */
    getApiHistory() {
        return this.history
            .filter(msg => !msg.isLoading && !msg.isError)
            .slice(-20) // 只取最近 20 條訊息
            .map(msg => ({
                role: msg.role === 'bot' ? 'model' : msg.role,
                parts: [{ text: msg.content }]
            }));
    }

    /**
     * 清除聊天歷史
     */
    clearHistory() {
        if (this.isProcessing) {
            this.uiManager.showToast('error', '正在處理訊息，無法清除歷史');
            return;
        }

        this.history = [];
        localStorage.removeItem(CONFIG.UI.CHAT_HISTORY_KEY);
        
        const chatHistory = this.uiManager.elements.chatHistory;
        if (chatHistory) {
            chatHistory.innerHTML = `
                <div class="welcome-message">
                    <div class="welcome-icon">
                        <i class="fas fa-robot"></i>
                    </div>
                    <h2>歡迎使用 Social Media AI</h2>
                    <p>我是您的智慧社群媒體助手，可以協助您：</p>
                    <ul>
                        <li><i class="fas fa-edit"></i> 撰寫吸引人的社群貼文</li>
                        <li><i class="fas fa-hashtag"></i> 生成相關的標籤建議</li>
                        <li><i class="fas fa-chart-line"></i> 分析內容策略</li>
                        <li><i class="fas fa-lightbulb"></i> 提供創意靈感</li>
                    </ul>
                    <p>請在下方輸入您的問題開始對話！</p>
                </div>
            `;
        }

        this.uiManager.showToast('success', CONFIG.SUCCESS.CHAT_CLEARED);
    }

    /**
     * 滾動到底部
     */
    scrollToBottom() {
        const chatHistory = this.uiManager.elements.chatHistory;
        if (chatHistory) {
            setTimeout(() => {
                chatHistory.scrollTop = chatHistory.scrollHeight;
            }, 100);
        }
    }

    /**
     * 重新發送訊息
     */
    async resendMessage(messageId) {
        const messageIndex = this.history.findIndex(msg => msg.id === messageId);
        if (messageIndex === -1) return;

        const message = this.history[messageIndex];
        if (message.role !== 'user') return;

        // 移除該訊息之後的所有訊息
        this.history = this.history.slice(0, messageIndex + 1);
        
        // 重新渲染歷史
        this.renderHistory();
        
        // 模擬重新發送
        const input = this.uiManager.elements.messageInput;
        if (input) {
            input.value = message.content;
            this.sendMessage();
        }
    }

    /**
     * 匯出聊天歷史
     */
    exportHistory() {
        const exportData = {
            timestamp: new Date().toISOString(),
            messages: this.history.filter(msg => !msg.isLoading),
            settings: this.uiManager.getCurrentSettings()
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `social-media-ai-chat-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.uiManager.showToast('success', '聊天歷史已匯出');
    }

    /**
     * 匯入聊天歷史
     */
    importHistory(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.messages && Array.isArray(data.messages)) {
                    this.history = data.messages;
                    this.renderHistory();
                    this.saveHistory();
                    this.uiManager.showToast('success', '聊天歷史已匯入');
                } else {
                    throw new Error('無效的檔案格式');
                }
            } catch (error) {
                console.error('匯入聊天歷史失敗:', error);
                this.uiManager.showToast('error', '匯入失敗：檔案格式無效');
            }
        };
        reader.readAsText(file);
    }

    /**
     * 清理資源
     */
    destroy() {
        this.isProcessing = false;
        this.currentMessageId = null;
        connectionManager.removeListener(this.handleConnectionChange);
    }
}

// 建立全域聊天管理器實例
let chatManager;
