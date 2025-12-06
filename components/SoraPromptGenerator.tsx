
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './ImageUploader';
import { Button } from './Button';
import { Icon } from './Icon';
import { Loader } from './Loader';
import { ResultCard } from './ResultCard';
import { generateSoraPrompts, suggestCharacterDescription, analyzeProductFromImage } from '../services/geminiService';
import type { SoraPromptOptions } from '../types';

interface SoraPromptGeneratorProps {
  isLimitReached: boolean;
  onGenerate: () => void;
}

const filterTildeWords = (text: string): string => {
  const tildeMap: { [key: string]: string } = {
    'lưỡng lự': 'phân vân', 'sẵn sàng': 'chuẩn bị', 'kỹ năng': 'khả năng',
    'hữu ích': 'có ích', 'lĩnh vực': 'ngành nghề', 'mẫu mực': 'kiểu mẫu',
    'rõ ràng': 'minh bạch', 'dễ dàng': 'đơn giản', 'hoàn mỹ': 'hoàn hảo',
    'sững sờ': 'ngạc nhiên', 'khẳng định': 'xác nhận', 'lãnh đạo': 'dẫn dắt',
    'cưỡng lại': 'chống lại', 'lãng mạn': 'ngọt ngào', 'truyền thống': 'cổ truyền',
    'sẵn có': 'có sẵn', 'nhiệm vụ': 'công việc', 'lỗi': 'sai sót',
    'vững chắc': 'bền chặt', 'vững': 'chắc', 'lẽ': 'lý',
    'mỹ phẩm': 'sản phẩm làm đẹp',
  };
  let newText = text;
  for (const word in tildeMap) {
    newText = newText.replace(new RegExp(word, 'g'), tildeMap[word]);
  }
  return newText;
};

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

const Checkbox: React.FC<{label: string, checked: boolean, onChange: (checked: boolean) => void}> = ({ label, checked, onChange }) => (
    <label className="flex items-center space-x-3 cursor-pointer group">
      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${checked ? 'bg-indigo-600 border-indigo-600' : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600 group-hover:border-indigo-500'}`}>
          {checked && <Icon name="check" className="w-3.5 h-3.5 text-white" />}
      </div>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="hidden"/>
      <span className="text-gray-700 dark:text-slate-300 select-none">{label}</span>
    </label>
);


const SoraPromptGenerator: React.FC<SoraPromptGeneratorProps> = ({ isLimitReached, onGenerate }) => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [options, setOptions] = useState<SoraPromptOptions>({
    platform: 'tiktok',
    duration: '10',
    customDuration: '',
    consistentCharacter: true,
    customCharacterPrompt: '',
    consistentVoice: true,
    videoStyle: 'lipSync',
    voiceStyle: 'advertising',
    voiceGender: 'female',
    voiceTone: 'warm',
    voiceRegion: 'saigon',
    is4K: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isCharacterLoading, setIsCharacterLoading] = useState(false);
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
    
    // Filter tilde words from custom character prompt before sending
    const finalOptions = {
        ...options,
        customCharacterPrompt: filterTildeWords(options.customCharacterPrompt || ''),
    };

    try {
      const result = await generateSoraPrompts(imageBase64, finalOptions, productInfo);
      const filteredPrompts = result.prompts.map(p => filterTildeWords(p));
      setResultPrompts(filteredPrompts);
      setCopiedStates(new Array(filteredPrompts.length).fill(false));
    } catch (err) {
      console.error(err);
      setError('Đã có lỗi xảy ra khi tạo câu lệnh Sora. Vui lòng kiểm tra lại API Key hoặc thử lại sau.');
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

  const handleSuggestCharacter = async () => {
    if (!imageBase64) return;
    setIsCharacterLoading(true);
    setError(null);
    try {
        const description = await suggestCharacterDescription(imageBase64);
        setOptions(o => ({ ...o, customCharacterPrompt: description }));
    } catch (charError) {
        console.error("Failed to suggest character:", charError);
        setError("Không thể gợi ý nhân vật. Vui lòng thử lại.");
    } finally {
        setIsCharacterLoading(false);
    }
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
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Bảng điều khiển Sora</h2>
            </div>
            
            {/* 1. MÔ TẢ SẢN PHẨM */}
            <div className="space-y-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">1. Mô tả sản phẩm</h3>
                <div className="relative group">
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

            {/* 2. CHỌN THỜI LƯỢNG */}
            <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">2. Chọn thời lượng</h3>
                <div className="grid grid-cols-2 gap-4">
                    <Select label="" value={options.duration} onChange={(v) => setOptions(o => ({...o, duration: v as any}))}>
                        <option value="10">10 giây</option>
                        <option value="30">30 giây</option>
                        <option value="60">60 giây</option>
                        <option value="custom">Tùy chỉnh</option>
                    </Select>
                    {options.duration === 'custom' && (
                        <input
                            type="number"
                            placeholder="Số giây"
                            value={options.customDuration}
                            onChange={(e) => setOptions(o => ({...o, customDuration: e.target.value}))}
                            className="block w-full px-4 py-2.5 text-base bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-xl"
                        />
                    )}
                </div>
            </div>

            {/* 3. CHỌN PHONG CÁCH VIDEO */}
            <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400">3. Chọn phong cách</h3>
                {(['lipSync', 'voiceover', 'combined'] as const).map(style => {
                    const labels = {
                        lipSync: '🎙️ MC nhép môi theo lời thoại',
                        voiceover: '🔊 Lồng tiếng thuyết minh',
                        combined: '🎬 Kết hợp (MC + Thuyết minh)'
                    };
                    const isChecked = options.videoStyle === style;
                    return (
                        <label key={style} className={`flex items-center space-x-3 p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                            isChecked
                            ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-500 dark:border-indigo-500/50 shadow-sm'
                            : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'
                        }`}>
                            <input
                                type="radio"
                                name="videoStyle"
                                value={style}
                                checked={isChecked}
                                onChange={() => setOptions(o => ({ ...o, videoStyle: style }))}
                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-slate-600 dark:bg-slate-700"
                            />
                            <span className="font-medium text-gray-800 dark:text-slate-200 text-sm">{labels[style]}</span>
                        </label>
                    );
                })}
            </div>

            {/* 4. CHỌN NỀN TẢNG ĐĂNG */}
             <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-2">4. Chọn nền tảng</h3>
                <Select label="" value={options.platform} onChange={(v) => setOptions(o => ({...o, platform: v as any}))}>
                    <option value="tiktok">Tiktok (Xu hướng nhanh)</option>
                    <option value="shopee">Shopee (Bán hàng)</option>
                    <option value="facebook">Facebook (Kết nối)</option>
                    <option value="zalo">Zalo (Tin cậy)</option>
                </Select>
             </div>
            
            {/* 5. PROMPT NÂNG CAO */}
            <div className="p-5 border border-gray-200 dark:border-slate-700 rounded-2xl space-y-5 bg-gray-50 dark:bg-slate-800/50">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 dark:text-white flex items-center gap-2">
                    <Icon name="sparkle" className="w-4 h-4 text-indigo-500"/>
                    Cấu hình nâng cao
                </h3>
                
                {/* Character */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <Checkbox 
                            label="Nhân vật xuyên suốt" 
                            checked={options.consistentCharacter} 
                            onChange={(c) => setOptions(o => ({...o, consistentCharacter: c}))} 
                        />
                        {options.consistentCharacter && (
                            <button 
                                onClick={handleSuggestCharacter} 
                                disabled={!imageBase64 || isCharacterLoading} 
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                type="button"
                            >
                                {isCharacterLoading ? (
                                    <Loader size="sm" color="blue" />
                                ) : (
                                    <Icon name="sparkle" className="w-3.5 h-3.5" />
                                )}
                                <span>Gợi ý AI</span>
                            </button>
                        )}
                    </div>

                    {options.consistentCharacter && (
                    <div className="relative">
                        <textarea
                            placeholder="Mô tả nhân vật (VD: Nữ 25 tuổi, tóc dài...)"
                            value={options.customCharacterPrompt || ''}
                            onChange={(e) => setOptions(o => ({...o, customCharacterPrompt: e.target.value}))}
                            rows={3}
                            className="block w-full px-4 py-2.5 text-sm bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl"
                        />
                    </div>
                    )}
                </div>
                
                {/* Voice */}
                <div className="space-y-3 pt-3 border-t border-gray-200 dark:border-slate-700">
                   <Checkbox label="Giọng nói xuyên suốt" checked={options.consistentVoice} onChange={(c) => setOptions(o => ({...o, consistentVoice: c}))} />
                   {options.consistentVoice && (
                        <div className="grid grid-cols-2 gap-3 pl-2">
                            <Select label="Phong cách" value={options.voiceStyle} onChange={(v) => setOptions(o => ({...o, voiceStyle: v as any}))}>
                                <option value="advertising">Quảng cáo</option>
                                <option value="storytelling">Kể chuyện</option>
                                <option value="news">Thời sự</option>
                            </Select>
                             <Select label="Giới tính" value={options.voiceGender} onChange={(v) => setOptions(o => ({...o, voiceGender: v as any}))}>
                                <option value="female">Nữ</option>
                                <option value="male">Nam</option>
                            </Select>
                            <Select label="Tông giọng" value={options.voiceTone} onChange={(v) => setOptions(o => ({...o, voiceTone: v as any}))}>
                                <option value="warm">Ấm áp</option>
                                <option value="energetic">Năng lượng</option>
                            </Select>
                            <Select label="Vùng miền" value={options.voiceRegion} onChange={(v) => setOptions(o => ({...o, voiceRegion: v as any}))}>
                                <option value="saigon">Miền Nam</option>
                                <option value="hanoi">Miền Bắc</option>
                            </Select>
                        </div>
                   )}
                </div>

                {/* Quality */}
                <div className="pt-3 border-t border-gray-200 dark:border-slate-700">
                    <Checkbox label="Chất lượng 4K" checked={options.is4K} onChange={(c) => setOptions(o => ({...o, is4K: c}))} />
                </div>
            </div>

            <Button onClick={handleGenerateClick} disabled={!uploadedImage || isLoading || isLimitReached || isProductInfoLoading} className="w-full text-lg shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20">
                {isLoading ? <Loader /> : <Icon name="sparkle" />}
                <span>Tạo câu lệnh Sora</span>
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
          <p className="mt-4 text-indigo-600 dark:text-indigo-400 font-semibold animate-pulse">AI đang sáng tạo...</p>
        </div>
      )}

      {resultPrompts && resultPrompts.length > 0 && (
        <ResultCard title="PROMPT FOR SORA">
          <div className="space-y-4">
            {resultPrompts.map((prompt, index) => (
              <div key={index} className="bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 relative group hover:shadow-md transition-shadow">
                {resultPrompts.length > 1 && (
                    <h4 className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mb-3">Câu lệnh {index + 1}:</h4>
                )}
                
                {editingPromptIndex === index ? (
                  <textarea
                    value={prompt}
                    onChange={(e) => handlePromptChange(e.target.value, index)}
                    rows={6}
                    className="block w-full text-sm border-indigo-300 dark:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl transition-colors bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200 leading-relaxed p-3"
                    autoFocus
                  />
                ) : (
                  <p className="text-gray-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap pr-10 text-justify">{prompt}</p>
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

export default SoraPromptGenerator;
