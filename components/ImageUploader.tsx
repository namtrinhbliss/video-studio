import React, { useRef, useState, useEffect } from 'react';
import { Icon } from './Icon';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  uploadedImage: File | null;
  className?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, uploadedImage, className = 'aspect-square' }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (uploadedImage) {
      const url = URL.createObjectURL(uploadedImage);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [uploadedImage]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        onImageUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
  }

  return (
    <div 
      className={`relative w-full border-2 border-dashed border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800/50 rounded-2xl flex flex-col items-center justify-center text-center p-4 cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-all duration-300 group ${className}`}
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {previewUrl ? (
        <>
            <img src={previewUrl} alt="Product Preview" className="max-w-full max-h-full object-contain rounded-lg shadow-sm" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center rounded-2xl">
              <span className="text-white text-lg font-semibold opacity-0 group-hover:opacity-100 flex items-center gap-2 backdrop-blur-sm bg-black/30 px-4 py-2 rounded-full">
                <Icon name="upload" />
                Thay đổi ảnh
              </span>
            </div>
        </>
      ) : (
        <div className="text-gray-500 dark:text-slate-400">
            <div className="w-20 h-20 mx-auto bg-white dark:bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 shadow-sm transition-all duration-300">
                <Icon name="upload" className="w-10 h-10 text-gray-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400" />
            </div>
          <p className="font-bold text-indigo-600 dark:text-indigo-400 text-lg mb-1">Tải ảnh lên</p>
          <p className="text-sm">Kéo thả hoặc bấm vào đây</p>
          <p className="text-xs mt-2 opacity-70">PNG, JPG, WEBP</p>
        </div>
      )}
    </div>
  );
};