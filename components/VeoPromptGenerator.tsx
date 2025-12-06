
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './ImageUploader';
import { Button } from './Button';
import { Icon } from './Icon';
import { Loader } from './Loader';
import { ResultCard } from './ResultCard';
import { generateVeoPrompts, analyzeProductFromImage } from '../services/geminiService';
import type { VeoPromptOptions } from '../types';

interface VeoPromptGeneratorProps {
  isLimitReached: boolean;
  onGenerate: () => void;
}

const Select: React.FC<{label: string, value: string, onChange: (value: string) => void, children: React.ReactNode} & React.SelectHTMLAttributes<HTMLSelectElement>> = ({ label, value, onChange, children, ...props }) => (
     <div>
      {label && <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{label}</label>}
      <select 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        className="block w-full pl-3 pr-10 py-2.5 text-base bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-xl shadow-sm disabled:bg-gray-100 dark:disabled:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        {...props}
      >
        {children}
      </select>
    </div>
);

const VeoPromptGenerator: React.FC<VeoPromptGeneratorProps> = ({ isLimitReached, onGenerate }) => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [options, setOptions] = useState<VeoPromptOptions>({
    aspectRatio: '16:9',
    duration: '10',
    videoStyle: 'advertising',
    cameraMovement: 'pan',
    lighting: 'studio',
    promptStructure: 'story'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultPrompts, setResultPrompts] = useState<string[] | null>(null);
  const [copiedStates, setCopiedStates] = useState<boolean[]>([]);
  const [editingPromptIndex, setEditingPromptIndex] = useState<number | null>(null);
  
  const [productInfo, setProductInfo] = useState<string>('');
  const [isProductInfoLoading, setIsProductInfoLoading] = useState(false);
  const [isEditingProductInfo, setIsEditingProductInfo] = useState(false);
  const [productInfoCopied, setProductInfoCopied] = useState(false);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageUpload = useCallback(async (file: File) => {
    setUploadedImage(file);
    setResultPrompts(null);
    setError(null);
    setProductInfo(''); 
    setIsProductInfoLoading(true); 
    setIsEditingProductInfo(false);
    setEditingPromptIndex(null);

    try {
      const b64 = await fileToBase64(file);
      setImageBase64(b64);
      
      const analysisResult = await analyzeProductFromImage(b64);
      setProductInfo(analysisResult);

    } catch (err) {
      console.error(err);
      setError('Không thể đọc hoặc phân tích hình ảnh. Vui lòng kiểm tra lại API Key.');
    } finally {
      setIsProductInfoLoading(false); 
    }
  }, []);

  const handleGenerateClick = async () => {
    if (!imageBase64 || !productInfo || isLimitReached) return;
    
    onGenerate();
    setIsLoading(true);
    setError(null);
    setResultPrompts(null);
    setEditingPromptIndex(null);
    
    try {
      const result = await generateVeoPrompts(imageBase64, options, productInfo);
      setResultPrompts(result.prompts);
      setCopiedStates(new Array(result.prompts.length).fill(false));
    } catch (err) {
      console.error(err);
      setError('Đã có lỗi xảy ra khi tạo câu lệnh Veo. Vui lòng kiểm tra lại API Key hoặc thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(states => {
        const newStates = [...states];
        newStates[index] = true;
        return newStates;
    });
    setTimeout(() => {
        setCopiedStates(states => {
            const newStates = [...states];
            newStates[index] = false;
            return newStates;
        });
    }, 2000);
  };

  const handleProductInfoCopy = () => {
    if (!productInfo) return;
    navigator.clipboard.writeText(productInfo);
    setProductInfoCopied(true);
    setTimeout(() => {
        setProductInfoCopied(false);
    }, 2000);
  };

  const handleEditToggle = (index: number) => {
    setEditingPromptIndex(prevIndex => (prevIndex === index ? null : index));
  };

  const handlePromptChange = (newText: string, index: number) => {
    if (!resultPrompts) return;
    const updatedPrompts = [...resultPrompts];
    updatedPrompts[index] = newText;
    setResultPrompts(updatedPrompts);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <ImageUploader onImageUpload={handleImageUpload} uploadedImage={uploadedImage} />
        <div className="flex flex-col space-y-6">
            <div className="flex items-center gap-3">
                <div className="h-8 w-1 bg-indigo-600 rounded-full"></div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Bảng điều khiển Veo 3</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 italic -mt-4 bg-yellow-50 dark:bg-yellow-900/10 border-l-4 border-yellow-400 p-2">
               Tối ưu cho Google Vids / VideoFX: Prompt Tiếng Anh (Visual) + Lời thoại Tiếng Việt.
            </p>
            
            {/* 1. MÔ TẢ SẢN PHẨM */}
            <div className="space-y-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">1. Mô tả sản phẩm</h3>
                <div className="relative">
                    <textarea
                        placeholder={isProductInfoLoading ? "AI đang phân tích sản phẩm..." : "Tải ảnh lên để AI phân tích sản phẩm."}
                        value={productInfo}
                        onChange={(e) => setProductInfo(e.target.value)}
                        readOnly={!isEditingProductInfo}
                        rows={4}
                        className={`block w-full pl-4 pr-14 py-3 text-sm rounded-xl transition-all duration-200 ${
                            isEditingProductInfo 
                            ? 'bg-white dark:bg-slate-800 border-indigo-500 ring-1 ring-indigo-500 text-gray-900 dark:text-white' 
                            : 'bg-gray-100 dark:bg-slate-800/50 border-transparent text-gray-700 dark:text-slate-300'
                        } border focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500`}
                    />
                    <div className="absolute top-2 right-2 flex flex-col space-y-1.5">
                        <button
                            onClick={() => setIsEditingProductInfo(!isEditingProductInfo)}
                            className="bg-white dark:bg-slate-700 p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-slate-600 transition-all duration-200 shadow-sm border border-gray-200 dark:border-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label={isEditingProductInfo ? "Xong" : "Chỉnh sửa"}
                            disabled={isProductInfoLoading || !productInfo}
                        >
                            <Icon name={isEditingProductInfo ? 'check' : 'edit'} className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleProductInfoCopy}
                            className="bg-white dark:bg-slate-700 p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-slate-600 transition-all duration-200 shadow-sm border border-gray-200 dark:border-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Sao chép"
                            disabled={isProductInfoLoading || !productInfo}
                        >
                            <Icon name={productInfoCopied ? 'check' : 'copy'} className={`w-4 h-4 ${productInfoCopied ? 'text-green-500' : ''}`} />
                        </button>
                    </div>
                    {isProductInfoLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-xl">
                            <Loader color="blue" size="sm" />
                        </div>
                    )}
                </div>
            </div>

            {/* 2. CẤU HÌNH VEO */}
            <div className="p-5 border border-gray-200 dark:border-slate-700 rounded-2xl space-y-4 bg-gray-50 dark:bg-slate-800/50">
                 <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 dark:text-white flex items-center gap-2">
                    <Icon name="video" className="w-4 h-4 text-indigo-500"/>
                    Cấu hình video
                 </h3>
                 <div className="grid grid-cols-2 gap-4">
                    <Select label="Thời lượng" value={options.duration} onChange={(v) => setOptions(o => ({...o, duration: v as any}))}>
                        <option value="8">8 giây</option>
                        <option value="10">10 giây</option>
                        <option value="30">30 giây</option>
                        <option value="60">60 giây</option>
                    </Select>
                    <Select label="Tỉ lệ khung hình" value={options.aspectRatio} onChange={(v) => setOptions(o => ({...o, aspectRatio: v as any}))}>
                        <option value="16:9">Ngang 16:9 (Youtube)</option>
                        <option value="9:16">Dọc 9:16 (Shorts/Tiktok)</option>
                        <option value="1:1">Vuông 1:1</option>
                    </Select>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4">
                    <Select label="Phong cách" value={options.videoStyle} onChange={(v) => setOptions(o => ({...o, videoStyle: v as any}))}>
                        <option value="advertising">Quảng cáo (TVC)</option>
                        <option value="cinematic">Điện ảnh (Cinematic)</option>
                        <option value="documentary">Tài liệu (Documentary)</option>
                        <option value="animation">Hoạt hình 3D</option>
                    </Select>
                     <Select label="Ánh sáng" value={options.lighting} onChange={(v) => setOptions(o => ({...o, lighting: v as any}))}>
                        <option value="studio">Studio chuyên nghiệp</option>
                        <option value="natural">Ánh sáng tự nhiên</option>
                        <option value="neon">Neon (Cyberpunk)</option>
                        <option value="dramatic">Tương phản cao</option>
                    </Select>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <Select label="Chuyển động Camera" value={options.cameraMovement} onChange={(v) => setOptions(o => ({...o, cameraMovement: v as any}))}>
                        <option value="pan">Lia ngang (Pan)</option>
                        <option value="zoom">Zoom chậm (Slow Zoom)</option>
                        <option value="dolly">Tiến sâu (Dolly In)</option>
                        <option value="tracking">Theo chủ thể (Tracking)</option>
                        <option value="static">Tĩnh (Static)</option>
                    </Select>
                    <Select label="Cấu trúc Prompt" value={options.promptStructure} onChange={(v) => setOptions(o => ({...o, promptStructure: v as any}))}>
                        <option value="story">Kể chuyện (Story)</option>
                        <option value="descriptive">Mô tả chi tiết</option>
                    </Select>
                 </div>
            </div>

            <Button onClick={handleGenerateClick} disabled={!uploadedImage || isLoading || isLimitReached || isProductInfoLoading} className="w-full text-lg shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20">
                {isLoading ? <Loader /> : <Icon name="sparkle" />}
                <span>Tạo câu lệnh Veo</span>
            </Button>
            {isLimitReached && (
                <p className="text-center text-red-600 font-medium text-sm">
                Bạn đã đạt đến giới hạn sử dụng.
                </p>
            )}
        </div>
      </div>
      
      {error && <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-400 p-4 rounded-r-lg" role="alert"><p>{error}</p></div>}

      {isLoading && (
        <div className="text-center py-12">
          <Loader color="blue" size="md" />
          <p className="mt-4 text-indigo-600 dark:text-indigo-400 font-semibold animate-pulse">AI đang thiết kế kịch bản Veo...</p>
        </div>
      )}

      {resultPrompts && resultPrompts.length > 0 && (
        <ResultCard title="PROMPT FOR VEO (Flow/Google Vids)">
          <div className="space-y-4">
            {resultPrompts.map((prompt, index) => (
              <div key={index} className="bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 relative group hover:shadow-md transition-shadow">
                <div className="mb-3">
                    <span className="inline-block bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 text-xs px-2.5 py-1 rounded-full font-bold uppercase mr-2 border border-indigo-200 dark:border-indigo-800">
                        Scene {index + 1}
                    </span>
                    <span className="text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase tracking-wide">Visuals (EN) + Audio (VN)</span>
                </div>
                
                {editingPromptIndex === index ? (
                  <textarea
                    value={prompt}
                    onChange={(e) => handlePromptChange(e.target.value, index)}
                    rows={6}
                    className="block w-full text-sm border-indigo-300 dark:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl transition-colors bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200 leading-relaxed font-mono p-3"
                    autoFocus
                  />
                ) : (
                  <p className="text-gray-800 dark:text-slate-300 leading-relaxed whitespace-pre-wrap pr-10 font-medium text-sm text-justify">{prompt}</p>
                )}

                <div className="absolute top-4 right-4 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                        onClick={() => handleEditToggle(index)}
                        className="bg-white dark:bg-slate-800 p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all duration-200 shadow-sm border border-gray-200 dark:border-slate-700"
                        aria-label={editingPromptIndex === index ? "Lưu thay đổi" : "Chỉnh sửa câu lệnh"}
                    >
                        <Icon name={editingPromptIndex === index ? 'check' : 'edit'} className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleCopy(prompt, index)}
                      className="bg-white dark:bg-slate-800 p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-slate-700 transition-all duration-200 shadow-sm border border-gray-200 dark:border-slate-700"
                      aria-label="Sao chép câu lệnh"
                    >
                      <Icon name={copiedStates[index] ? 'check' : 'copy'} className={`w-4 h-4 ${copiedStates[index] ? 'text-green-500' : ''}`} />
                    </button>
                </div>
              </div>
            ))}
          </div>
        </ResultCard>
      )}
    </div>
  );
};

export default VeoPromptGenerator;
