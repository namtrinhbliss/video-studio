import React, { useState } from 'react';
import { Icon } from './Icon';
import { ApiKeyGuide } from './ApiKeyGuide';

interface ApiKeyConfigProps {
    customApiKey: string;
    setCustomApiKey: (key: string) => void;
    useCustomKey: boolean;
    setUseCustomKey: (use: boolean) => void;
}

export const ApiKeyConfig: React.FC<ApiKeyConfigProps> = ({ customApiKey, setCustomApiKey, useCustomKey, setUseCustomKey }) => {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <>
      <div className="bg-slate-900 text-white rounded-3xl p-4 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-500">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.212 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </div>
            <h2 className="text-lg font-bold">Cấu hình AI</h2>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <div className="flex flex-col md:items-end w-full md:w-auto">
                 <span className="text-xs text-slate-400 uppercase font-semibold mb-1">Công nghệ / Model</span>
                 <div className="bg-slate-800 text-slate-200 px-3 py-1.5 rounded-lg text-sm border border-slate-700">
                    Gemini 2.5 Flash Image (Nhanh)
                 </div>
            </div>

            <div className="h-8 w-[1px] bg-slate-700 hidden md:block"></div>

            <div className="flex flex-col w-full md:w-auto">
                <div className="flex justify-between items-center mb-1 gap-2">
                    <span className="text-xs text-slate-400 uppercase font-semibold">Nguồn tài nguyên</span>
                    {useCustomKey && (
                        <button 
                            onClick={() => setShowGuide(true)}
                            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                        >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Hướng dẫn lấy API Key
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <div className="bg-slate-800 p-1 rounded-xl flex border border-slate-700">
                        <button 
                            onClick={() => setUseCustomKey(false)}
                            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${!useCustomKey ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                        >
                            Server Miễn phí
                        </button>
                        <button 
                            onClick={() => setUseCustomKey(true)}
                            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${useCustomKey ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                        >
                            API Riêng
                        </button>
                    </div>
                    
                    {useCustomKey && (
                        <input 
                            type="password"
                            placeholder="Dán API Key vào đây..."
                            value={customApiKey}
                            onChange={(e) => setCustomApiKey(e.target.value)}
                            className="flex-1 min-w-[200px] px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder-slate-600"
                        />
                    )}
                </div>
            </div>
        </div>
      </div>
      {showGuide && <ApiKeyGuide onClose={() => setShowGuide(false)} />}
    </>
  );
};