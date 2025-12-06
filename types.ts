
export interface SoraPromptResult {
  prompts: string[];
}

export interface VeoPromptResult {
  prompts: string[];
}

export interface ImageVariantOptions {
  separateOutfit: boolean;
  separateOutfitPrompt?: string;
  separateProduct: boolean;
  separateProductPrompt?: string;
  changeBackground: boolean;
  sharpenImage: boolean;
  aspectRatio: '1:1' | '9:16' | '16:9';
  quality: 'hd' | '2k';
}

export interface SoraPromptOptions {
    platform: 'tiktok' | 'shopee' | 'facebook' | 'zalo';
    duration: '10' | '30' | '60' | 'custom';
    customDuration: string;
    consistentCharacter: boolean;
    customCharacterPrompt?: string;
    consistentVoice: boolean;
    videoStyle: 'lipSync' | 'voiceover' | 'combined';
    voiceStyle: 'advertising' | 'storytelling' | 'news';
    voiceGender: 'male' | 'female';
    voiceTone: 'warm' | 'energetic';
    voiceRegion: 'hanoi' | 'saigon';
    is4K: boolean;
}

export interface VeoPromptOptions {
    aspectRatio: '16:9' | '9:16' | '1:1';
    duration: '8' | '10' | '30' | '60';
    videoStyle: 'cinematic' | 'advertising' | 'documentary' | 'animation';
    cameraMovement: 'static' | 'pan' | 'zoom' | 'dolly' | 'tracking';
    lighting: 'natural' | 'studio' | 'neon' | 'dramatic';
    promptStructure: 'story' | 'descriptive';
}