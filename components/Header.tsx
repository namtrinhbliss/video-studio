import React from 'react';
import { Icon } from './Icon';

interface HeaderProps {
    isDarkMode: boolean;
    toggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isDarkMode, toggleTheme }) => {
  return (
    <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50 transition-colors duration-300">
      <div className="container mx-auto px-4 py-4 max-w-6xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Logo & Brand Section */}
          <div className="flex items-center space-x-4 w-full md:w-auto justify-center md:justify-start">
             <div className="h-16 w-16 md:h-20 md:w-20 shrink-0 bg-white dark:bg-slate-800 rounded-xl shadow-md p-1 border border-gray-100 dark:border-slate-700 overflow-hidden">
                <img 
                    src="https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/76jwxJS0DcAVoeVK00Z6/media/65019a9df30a7212a2e4c1d0.png" 
                    alt="Digital CEO Logo" 
                    className="w-full h-full object-contain"
                />
             </div>
             <div className="text-center md:text-left">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                    Digital CEO - Tuần Làm Việc 4h
                </h2>
                <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    By Nam Trịnh
                </p>
             </div>
          </div>

          {/* Title & Toggle Section */}
          <div className="flex flex-col items-center md:items-end w-full md:w-auto">
             <div className="flex items-center justify-between w-full md:w-auto gap-4 mb-1">
                <h1 className="text-lg md:text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 text-center md:text-right">
                    TỰ ĐỘNG TẠO PROMPT FOR SORA/VEO
                </h1>
                
                {/* Theme Toggle Button */}
                <button 
                    onClick={toggleTheme}
                    className="p-2 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Toggle Dark Mode"
                >
                    <Icon name={isDarkMode ? 'sun' : 'moon'} className="w-5 h-5" />
                </button>
             </div>
             <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400 text-center md:text-right">
                Phân tích ảnh, tạo biến thể & kịch bản video Sora AI
            </p>
          </div>

        </div>
      </div>
    </header>
  );
};