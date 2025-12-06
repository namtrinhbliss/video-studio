
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './ImageUploader';
import { Button } from './Button';
import { Icon } from './Icon';
import { Loader } from './Loader';
import { ResultCard } from './ResultCard';
import { generateImageVariants } from '../services/geminiService';
import type { ImageVariantOptions } from '../types';

interface ImageVariantGeneratorProps {
  isLimitReached: boolean;
  onGenerate: () => void;
}

const ImageVariantGenerator: React.FC<ImageVariantGeneratorProps> = ({ isLimitReached, onGenerate }) => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [options, setOptions] = useState<ImageVariantOptions>({
    separateOutfit: false,
    separateOutfitPrompt: '',
    separateProduct: false,
    separateProductPrompt: '',
    changeBackground: false,
    sharpenImage: false,
    aspectRatio: '1:1',
    quality: 'hd',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);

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
    setResultImage(null);
    setError(null);
    try {
      const b64 = await fileToBase64(file);
      setImageBase64(b64);
    } catch (err) {
      console.error(err);
      setError('Không thể đọc tệp hình ảnh.');
    }
  }, []);

  const handleGenerateClick = async () => {
    if (!imageBase64 || isLimitReached) return;
    
    onGenerate();
    setIsLoading(true);
    setError(null);
    setResultImage(null);
    try {
      const images = await generateImageVariants(imageBase64, options);
      if (images.length > 0) {
        setResultImage(images[0]);
      }
    } catch (err) {
      console.error(err);
      setError('Đã có lỗi xảy ra khi tạo ảnh biến thể. Vui lòng kiểm tra lại API Key hoặc thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const Checkbox: React.FC<{label: string, checked: boolean, onChange: (checked: boolean) => void}> = ({ label, checked, onChange }) => (
    <label className="flex items-center space-x-3 cursor-pointer group">
      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${checked ? 'bg-indigo-600 border-indigo-600' : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600 group-hover:border-indigo-500'}`}>
          {checked && <Icon name="check" className="w-3.5 h-3.5 text-white" />}
      </div>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="hidden"/>
      <span className="text-gray-700 dark:text-slate-300 select-none">{label}</span>
    </label>
  );

  const Select: React.FC<{label: string, value: string, onChange: (value: string) => void, children: React.ReactNode} & React.SelectHTMLAttributes<HTMLSelectElement>> = ({ label, value, onChange, children, ...props }) => (
     <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{label}</label>
      <select 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        className="block w-full pl-3 pr-10 py-2.5 text-base bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-xl shadow-sm disabled:bg-gray-100 dark:disabled:bg-slate-800 disabled:cursor-not-allowed transition-colors"
        {...props}
      >
        {children}
      </select>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <ImageUploader onImageUpload={handleImageUpload} uploadedImage={uploadedImage} />
        <div className="flex flex-col space-y-6">
          <div className="flex items-center gap-3">
             <div className="h-8 w-1 bg-indigo-600 rounded-full"></div>
             <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Bảng điều khiển ảnh</h2>
          </div>

          <div className="p-5 border border-gray-200 dark:border-slate-700 rounded-2xl space-y-5 bg-gray-50 dark:bg-slate-800/50">
            <div>
              <Checkbox label="Tách trang phục" checked={options.separateOutfit} onChange={(c) => setOptions(o => ({...o, separateOutfit: c}))} />
              {options.separateOutfit && (
                <input
                  type="text"
                  placeholder="Yêu cầu tùy chỉnh (ví dụ: chỉ giữ lại áo sơ mi)"
                  value={options.separateOutfitPrompt || ''}
                  onChange={(e) => setOptions(o => ({...o, separateOutfitPrompt: e.target.value}))}
                  className="mt-2 block w-full px-4 py-2.5 text-sm bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl"
                />
              )}
            </div>
             <div>
              <Checkbox label="Tách sản phẩm" checked={options.separateProduct} onChange={(c) => setOptions(o => ({...o, separateProduct: c}))} />
              {options.separateProduct && (
                <input
                  type="text"
                  placeholder="Yêu cầu tùy chỉnh (ví dụ: chỉ giữ lại túi xách)"
                  value={options.separateProductPrompt || ''}
                  onChange={(e) => setOptions(o => ({...o, separateProductPrompt: e.target.value}))}
                  className="mt-2 block w-full px-4 py-2.5 text-sm bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl"
                />
              )}
            </div>
            <Checkbox label="Thay background mới" checked={options.changeBackground} onChange={(c) => setOptions(o => ({...o, changeBackground: c}))} />
            <Checkbox 
              label="Làm nét ảnh" 
              checked={options.sharpenImage} 
              onChange={(c) => {
                const newOptions = {...options, sharpenImage: c};
                if (c) {
                    newOptions.quality = '2k';
                }
                setOptions(newOptions);
              }}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Tỉ lệ" value={options.aspectRatio} onChange={(v) => setOptions(o => ({...o, aspectRatio: v as any}))}>
              <option value="1:1">Vuông 1:1</option>
              <option value="9:16">Dọc 9:16</option>
              <option value="16:9">Ngang 16:9</option>
            </Select>
            <Select 
              label="Chất lượng" 
              value={options.quality} 
              onChange={(v) => setOptions(o => ({...o, quality: v as any}))}
              disabled={options.sharpenImage}
            >
              <option value="hd">HD</option>
              <option value="2k">2K</option>
            </Select>
          </div>
          <Button onClick={handleGenerateClick} disabled={!uploadedImage || isLoading || isLimitReached} className="w-full text-lg shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20">
            {isLoading ? <Loader /> : <Icon name="sparkle" />}
            <span>Tạo ảnh biến thể</span>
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
          <p className="mt-4 text-indigo-600 dark:text-indigo-400 font-semibold animate-pulse">AI đang xử lý hình ảnh...</p>
        </div>
      )}

      {resultImage && (
        <ResultCard title="Kết quả ảnh biến thể">
          <div className="flex justify-center p-4">
            <div className="group relative border border-gray-200 dark:border-slate-700 rounded-2xl overflow-hidden max-w-lg w-full shadow-lg">
                <img src={resultImage} alt="Variant 1" className="w-full h-auto object-cover aspect-square"/>
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center">
                  <a href={resultImage} download={`variant_image.png`} className="opacity-0 group-hover:opacity-100 transform group-hover:scale-100 scale-90 transition-all duration-300 bg-white text-indigo-600 px-6 py-3 rounded-full font-bold flex items-center space-x-2 shadow-xl hover:bg-indigo-50">
                    <Icon name="download" />
                    <span>Tải xuống</span>
                  </a>
                </div>
            </div>
          </div>
        </ResultCard>
      )}
    </div>
  );
};

export default ImageVariantGenerator;
