
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Icon } from './components/Icon';
import ImageVariantGenerator from './components/ImageVariantGenerator';
import SoraPromptGenerator from './components/SoraPromptGenerator';
import VeoPromptGenerator from './components/VeoPromptGenerator';

type ActiveTab = 'variants' | 'sora' | 'veo';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('variants');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize Theme based on system preference or default
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setIsDarkMode(true);
    }
  }, []);

  // Apply 'dark' class to html element
  useEffect(() => {
    if (isDarkMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const TabButton: React.FC<{tabName: ActiveTab; iconName: 'image' | 'film' | 'video'; label: string}> = ({ tabName, iconName, label }) => {
    const isActive = activeTab === tabName;
    const activeClasses = 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg ring-1 ring-indigo-700 dark:ring-indigo-500 transform scale-100';
    const inactiveClasses = 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 border border-transparent';
    
    return (
      <button
        onClick={() => setActiveTab(tabName)}
        className={`flex-1 inline-flex items-center justify-center space-x-2 px-4 py-3.5 font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 ${isActive ? activeClasses : inactiveClasses}`}
        aria-current={isActive ? 'page' : undefined}
      >
        <Icon name={iconName} className={isActive ? 'text-white' : 'text-current'} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300 flex flex-col">
      <Header isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
      
      <main className="container mx-auto p-4 md:p-8 max-w-6xl flex-grow">
        
        {/* Main Content Area */}
        <div className="animate-fade-in space-y-8">
          
          <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-3xl p-1.5 shadow-sm border border-gray-200 dark:border-slate-800 max-w-2xl mx-auto">
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                <TabButton tabName="variants" iconName="image" label="Tạo ảnh" />
                <TabButton tabName="sora" iconName="film" label="Sora Prompt" />
                <TabButton tabName="veo" iconName="video" label="Veo Prompt" />
            </div>
          </div>
            
          <div className="mt-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 p-6 md:p-10 transition-all duration-300">
              {activeTab === 'variants' && <ImageVariantGenerator isLimitReached={false} onGenerate={() => {}} />}
              {activeTab === 'sora' && <SoraPromptGenerator isLimitReached={false} onGenerate={() => {}} />}
              {activeTab === 'veo' && <VeoPromptGenerator isLimitReached={false} onGenerate={() => {}} />}
          </div>

        </div>
      </main>

      <footer className="mt-12 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 py-8 transition-colors duration-300">
        <div className="container mx-auto px-6 max-w-6xl text-center">
            <div className="flex flex-col items-center justify-center space-y-2">
                <p className="text-gray-500 dark:text-slate-500 text-sm">
                    &copy; {new Date().getFullYear()} PROMPT FOR SORA + VEO. All rights reserved.
                </p>
                 <a 
                    href="https://tuanlamviec4h.com/checkvar" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium transition-colors group"
                 >
                    <span>Digital CEO - Tuần Làm Việc 4h</span>
                    <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                </a>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
