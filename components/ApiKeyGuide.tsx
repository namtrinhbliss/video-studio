import React from 'react';

interface ApiKeyGuideProps {
    onClose: () => void;
}

export const ApiKeyGuide: React.FC<ApiKeyGuideProps> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-slate-900 rounded-3xl w-full max-w-2xl border border-slate-700 shadow-2xl overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-950/50">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <span className="text-yellow-400">🔑</span>
                        Hướng dẫn lấy API Key Gemini (Miễn phí)
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6 text-slate-300">
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-600/20 text-yellow-500 font-bold flex items-center justify-center border border-yellow-600/30">1</div>
                        <div>
                            <h4 className="text-white font-semibold mb-1">Truy cập Google AI Studio</h4>
                            <p className="text-sm">Truy cập đường dẫn: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">https://aistudio.google.com/app/apikey</a></p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                         <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-600/20 text-yellow-500 font-bold flex items-center justify-center border border-yellow-600/30">2</div>
                        <div>
                            <h4 className="text-white font-semibold mb-1">Đăng nhập & Tạo Key</h4>
                            <p className="text-sm">Đăng nhập bằng tài khoản Google. Nhấn nút <span className="px-2 py-0.5 bg-slate-800 rounded text-xs font-mono border border-slate-700">Create API key</span>.</p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                         <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-600/20 text-yellow-500 font-bold flex items-center justify-center border border-yellow-600/30">3</div>
                        <div>
                            <h4 className="text-white font-semibold mb-1">Sao chép Key</h4>
                            <p className="text-sm">Chọn dự án mới hoặc có sẵn, sau đó sao chép chuỗi ký tự API Key vừa tạo.</p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                         <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-600/20 text-yellow-500 font-bold flex items-center justify-center border border-yellow-600/30">4</div>
                        <div>
                            <h4 className="text-white font-semibold mb-1">Dán vào ứng dụng</h4>
                            <p className="text-sm">Quay lại đây, chọn chế độ "API Riêng" và dán Key vào ô nhập liệu.</p>
                        </div>
                    </div>

                    <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-xl p-4 mt-4">
                        <h4 className="text-yellow-500 font-bold text-sm mb-1">Lưu ý:</h4>
                        <p className="text-xs text-yellow-200/70">
                            Google cung cấp gói miễn phí khá hào phóng. Tuy nhiên, nếu bạn gặp lỗi 429 (Too Many Requests), hãy chờ một chút hoặc tạo một Key ở tài khoản Google khác.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex justify-end">
                    <button onClick={onClose} className="px-6 py-2.5 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition-colors">
                        Đã hiểu
                    </button>
                </div>
            </div>
        </div>
    );
};