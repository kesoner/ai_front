#!/usr/bin/env python3
"""
簡單的開發伺服器
用於測試 Social Media AI 前端功能
"""

import http.server
import socketserver
import os
import sys
import webbrowser
from urllib.parse import urlparse, parse_qs
import json
import time
import threading

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """支援 CORS 的 HTTP 請求處理器"""
    
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-ID')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()
    
    def do_OPTIONS(self):
        """處理 OPTIONS 請求（CORS 預檢）"""
        self.send_response(200)
        self.end_headers()
    
    def do_POST(self):
        """處理 POST 請求（模擬 API）"""
        parsed_path = urlparse(self.path)
        
        # 模擬 n8n webhook 端點
        if parsed_path.path.startswith('/webhook/'):
            self.handle_webhook_request(parsed_path)
        else:
            super().do_POST()
    
    def handle_webhook_request(self, parsed_path):
        """處理 webhook 請求"""
        endpoint = parsed_path.path.replace('/webhook/', '')
        
        try:
            # 讀取請求內容
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            request_data = json.loads(post_data.decode('utf-8')) if post_data else {}
            
            # 模擬處理延遲
            time.sleep(0.5 + (time.time() % 1))
            
            response_data = self.generate_mock_response(endpoint, request_data)
            
            # 發送回應
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            
            response_json = json.dumps(response_data, ensure_ascii=False, indent=2)
            self.wfile.write(response_json.encode('utf-8'))
            
            print(f"[API] {endpoint} - 200 OK")
            
        except Exception as e:
            print(f"[API] 錯誤處理 {endpoint}: {e}")
            self.send_error(500, f"內部伺服器錯誤: {str(e)}")
    
    def generate_mock_response(self, endpoint, request_data):
        """生成模擬回應"""
        if endpoint == 'social-media-ai-chat':
            return self.mock_chat_response(request_data)
        elif endpoint == 'social-media-ai-models':
            return self.mock_models_response()
        elif endpoint == 'social-media-ai-health':
            return self.mock_health_response()
        else:
            return {"error": "未知的端點", "endpoint": endpoint}
    
    def mock_chat_response(self, request_data):
        """模擬聊天回應"""
        message = request_data.get('message', '')
        model = request_data.get('model', 'gemini-2.5-flash')
        persona = request_data.get('persona', '')
        
        # 簡單的回應生成邏輯
        responses = [
            f"感謝您的提問：「{message}」",
            "這是一個很好的問題！讓我為您提供一些建議...",
            "根據您的需求，我建議您可以考慮以下幾個方向：\n\n1. 創造有價值的內容\n2. 與粉絲互動\n3. 保持一致的發文頻率",
            "如果您需要更具體的建議，請告訴我更多關於您的目標受眾和內容類型。",
            "這個想法很棒！您可以嘗試結合視覺元素來增加貼文的吸引力。"
        ]
        
        # 根據訊息內容選擇回應
        if '社群' in message or '貼文' in message:
            response = "關於社群媒體貼文，我建議您：\n\n1. 了解您的目標受眾\n2. 創造引人入勝的標題\n3. 使用高品質的視覺內容\n4. 加入相關的標籤\n5. 在最佳時間發布"
        elif '標籤' in message or 'hashtag' in message.lower():
            response = "以下是一些熱門的標籤建議：\n\n#社群媒體 #數位行銷 #內容創作 #品牌經營 #網路行銷 #創意設計 #用戶體驗 #數據分析"
        elif '策略' in message:
            response = "制定有效的社群媒體策略需要考慮：\n\n1. 明確的目標設定\n2. 目標受眾分析\n3. 內容規劃與排程\n4. 互動與社群經營\n5. 效果追蹤與優化"
        else:
            import random
            response = random.choice(responses)
        
        if persona:
            response = f"[以{persona[:20]}...的語氣回應]\n\n{response}"
        
        return {
            "success": True,
            "message": response,
            "model": model,
            "usage": {
                "prompt_tokens": len(message) // 4,
                "completion_tokens": len(response) // 4,
                "total_tokens": (len(message) + len(response)) // 4
            },
            "timestamp": time.time()
        }
    
    def mock_models_response(self):
        """模擬模型列表回應"""
        return {
            "success": True,
            "models": [
                {
                    "id": "gemini-2.5-pro",
                    "name": "Gemini 2.5 Pro",
                    "description": "最強大的模型，適合複雜任務"
                },
                {
                    "id": "gemini-2.5-flash",
                    "name": "Gemini 2.5 Flash",
                    "description": "快速回應，適合一般對話"
                },
                {
                    "id": "gemini-2.0-flash-001",
                    "name": "Gemini 2.0 Flash-001",
                    "description": "平衡效能與速度"
                },
                {
                    "id": "gemini-2.0-flash-lite-001",
                    "name": "Gemini 2.0 Flash-Lite-001",
                    "description": "輕量級模型，快速回應"
                }
            ]
        }
    
    def mock_health_response(self):
        """模擬健康檢查回應"""
        return {
            "success": True,
            "status": "healthy",
            "timestamp": time.time(),
            "version": "1.0.0-dev",
            "uptime": time.time() % 3600,  # 模擬運行時間
            "services": {
                "api": "healthy",
                "database": "healthy",
                "gemini": "healthy"
            }
        }
    
    def log_message(self, format, *args):
        """自訂日誌格式"""
        timestamp = time.strftime('%Y-%m-%d %H:%M:%S')
        print(f"[{timestamp}] {format % args}")

def start_server(port=8000):
    """啟動開發伺服器"""
    try:
        with socketserver.TCPServer(("", port), CORSHTTPRequestHandler) as httpd:
            print(f"""
╔══════════════════════════════════════════════════════════════╗
║                    Social Media AI 開發伺服器                    ║
╠══════════════════════════════════════════════════════════════╣
║  伺服器地址: http://localhost:{port}                              ║
║  測試頁面:   http://localhost:{port}/test.html                   ║
║  前端頁面:   http://localhost:{port}/frontend/index.html        ║
║                                                              ║
║  功能:                                                        ║
║  • 靜態檔案服務                                                ║
║  • CORS 支援                                                 ║
║  • 模擬 n8n webhook API                                      ║
║  • 即時日誌顯示                                                ║
║                                                              ║
║  按 Ctrl+C 停止伺服器                                          ║
╚══════════════════════════════════════════════════════════════╝
            """)
            
            # 自動開啟瀏覽器
            def open_browser():
                time.sleep(1)
                webbrowser.open(f'http://localhost:{port}/test.html')
            
            threading.Thread(target=open_browser, daemon=True).start()
            
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n\n伺服器已停止")
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"錯誤: 端口 {port} 已被使用")
            print(f"請嘗試使用其他端口: python {sys.argv[0]} --port 8001")
        else:
            print(f"錯誤: {e}")

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Social Media AI 開發伺服器')
    parser.add_argument('--port', type=int, default=8000, help='伺服器端口 (預設: 8000)')
    
    args = parser.parse_args()
    
    # 確保在正確的目錄中運行
    if not os.path.exists('frontend'):
        print("錯誤: 找不到 frontend 目錄")
        print("請確保在專案根目錄中運行此腳本")
        sys.exit(1)
    
    start_server(args.port)
