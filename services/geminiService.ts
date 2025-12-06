
import { GoogleGenAI, Modality } from "@google/genai";
import type { SoraPromptResult, ImageVariantOptions, SoraPromptOptions, VeoPromptResult, VeoPromptOptions } from '../types';

const getGenAI = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
};

export const analyzeProductFromImage = async (imageBase64: string): Promise<string> => {
    const ai = getGenAI();
    const imagePart = fileToGenerativePart(imageBase64, "image/jpeg");
    const prompt = `
**TASK:** You are a marketing expert AI. Analyze the product in the provided image.

**INSTRUCTIONS:**
1. Identify the product's name, primary function (công dụng), unique selling proposition (USP), and the target customer demographic.
2. Format the output as a bulleted list.

**OUTPUT FORMATTING (CRITICAL):**
- You MUST return a single string.
- Each piece of information MUST be on a new line, starting with a hyphen and a space (e.g., "- tên: ...").
- The string MUST strictly follow this exact structure:
- tên: [product name]
- công dụng: [product function]
- usp: [unique selling proposition]
- khách hàng mục tiêu: [target customer]
- Do NOT include any additional text, labels, or explanations before or after the list.

**EXAMPLE OUTPUT:**
- tên: Kem dưỡng da Ngọc Sắc Khang
- công dụng: Dưỡng ẩm, làm trắng da và chống lão hóa
- usp: Chiết xuất từ ngọc trai thiên nhiên, an toàn cho da nhạy cảm
- khách hàng mục tiêu: Phụ nữ từ 25-40 tuổi quan tâm đến chăm sóc da cao cấp
`;

    const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
    });

    return result.text.trim();
};

export const suggestCharacterDescription = async (imageBase64: string): Promise<string> => {
    const ai = getGenAI();
    const imagePart = fileToGenerativePart(imageBase64, "image/jpeg");
    const prompt = `
**CONTEXT:** You are an AI creative assistant specializing in marketing. Your task is to analyze a product image to determine its target audience and then create a precise character description for a commercial.

**TASK:**
1.  **Analyze Image:** Silently analyze the product in the provided image. Identify what the product is and who its most likely target customer is (e.g., young professionals, students, luxury consumers).
2.  **Generate Character:** Based on your analysis of the target audience, generate a single, detailed character description that would appeal to them. This character should be a relatable and aspirational figure.

**CRITICAL CONSTRAINTS:**
1.  **Priority:** To achieve a modern and visually appealing aesthetic, you MUST prioritize suggesting a character of Korean nationality (quốc tịch: Hàn Quốc).
2.  **Appearance:** The character MUST be good-looking. If female, she must be beautiful (xinh đẹp). If male, he must be handsome and stylish (đẹp trai phong độ).
3.  **Format:** The output MUST be a single string containing only the description.
4.  **Structure:** The description MUST strictly follow this exact structure: (giới tính, công việc, độ tuổi, quốc tịch, trang phục cụ thể, kiểu khuôn mặt, kiểu tóc, màu tóc).
5.  **No Extra Text:** DO NOT include any labels, explanations, or any text other than the description itself.

**EXAMPLE OUTPUT:** (nữ, nhân viên văn phòng, 25 tuổi, Hàn Quốc, trang phục công sở thanh lịch gồm áo sơ mi trắng và chân váy bút chì đen, khuôn mặt V-line xinh đẹp, tóc dài uốn xoăn nhẹ màu nâu socola)
`;

    const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
    });

    return result.text.trim();
};

export const generateSoraPrompts = async (imageBase64: string, options: SoraPromptOptions, productInfo: string): Promise<SoraPromptResult> => {
    const ai = getGenAI();
    const imagePart = fileToGenerativePart(imageBase64, "image/jpeg");
    const finalDuration = options.duration === 'custom' ? options.customDuration : options.duration;

    const voiceStyleMap = {
        advertising: 'phong cách quảng cáo, truyền cảm hứng',
        storytelling: 'phong cách kể chuyện, ấm áp và gần gũi',
        news: 'phong cách thời sự, trang trọng và rõ ràng',
    };
    const voiceGenderMap = { male: 'giọng nam', female: 'giọng nữ' };
    const voiceToneMap = { warm: 'ấm áp', energetic: 'tràn đầy năng lượng' };
    const voiceRegionMap = { hanoi: 'chuẩn Hà Nội', saigon: 'truyền cảm miền Nam' };
    
    const selectedVoiceStyleDescription = voiceStyleMap[options.voiceStyle];
    const fullVoiceDescription = `Sử dụng ${voiceGenderMap[options.voiceGender]} ${voiceToneMap[options.voiceTone]}, ${voiceRegionMap[options.voiceRegion]} với ${selectedVoiceStyleDescription}.`;

    const hasCustomCharacterPrompt = options.customCharacterPrompt && options.customCharacterPrompt.trim().length > 0;

    const characterInstruction = hasCustomCharacterPrompt
        ? `BẠN PHẢI sử dụng mô tả nhân vật tùy chỉnh sau đây cho tất cả các cảnh: "${options.customCharacterPrompt}". Không được thay đổi hay thêm bớt chi tiết nào vào mô tả này.`
        : `Mô tả chi tiết nhân vật (Giới tính, số tuổi cụ thể, kiểu khuôn mặt, kiểu tóc, trang phục, làn da, ngoại hình). QUAN TRỌNG: Nhân vật phải ưa nhìn. Nếu là nữ phải xinh đẹp, nếu là nam phải đẹp trai phong độ.`;

    const consistentCharacterConstraint = options.consistentCharacter
        ? `YES. The character description must be identical across ALL generated prompts.${hasCustomCharacterPrompt ? ` YOU MUST use this user-provided description and not invent a new one.` : ' You must invent a single character description and use it consistently.'}`
        : 'NO. You can vary the character if it makes sense for the story.';

    const videoStyleMap = {
        lipSync: 'Nhân vật chính (MC) PHẢI cử động môi khớp với lời thoại (nhép môi). Điều này tạo cảm giác người thật đang nói trực tiếp.',
        voiceover: 'Nhân vật KHÔNG ĐƯỢỢC nói hoặc nhép môi. Video chỉ có giọng thuyết minh nền, và nhân vật chỉ diễn xuất theo bối cảnh.',
        combined: 'Kết hợp linh hoạt giữa hai phong cách: một số cảnh MC sẽ nhép môi theo lời thoại, các cảnh khác sẽ chỉ có giọng thuyết minh nền để dẫn dắt câu chuyện. BẠN PHẢI phân bổ hai phong cách này một cách hợp lý để tạo sự đa dạng và hấp dẫn.',
    };
    const videoStyleInstruction = videoStyleMap[options.videoStyle];
    
    const productInfoInstruction = `**Product Information (CRITICAL CONTEXT):**\nYou MUST use the following product information as the core basis for the entire script and concept: "${productInfo}". All visual and voiceover elements must align with this description.`;

    const platformMap = {
        tiktok: "Tối ưu cho TikTok: Kịch bản phải có nhịp độ nhanh, bắt trend, sử dụng âm nhạc/hiệu ứng thịnh hành (nếu có thể). Lời thoại ngắn gọn, năng động, có tính giải trí cao. Kêu gọi hành động (CTA) phải tự nhiên, thường là 'Bấm vào giỏ hàng nhé!', 'Follow mình để xem thêm nhiều sản phẩm hay ho!', hoặc 'Comment để nhận tư vấn!'.",
        shopee: "Tối ưu cho Shopee Video & Livestream: Tập trung mạnh vào sản phẩm, nêu bật các ưu đãi, mã giảm giá, và tính năng độc quyền trên Shopee. Lời thoại phải mang tính bán hàng trực tiếp, thôi thúc, tạo cảm giác cấp bách. CTA phải rõ ràng: 'Mua ngay tại Shopee!', 'Săn sale ngay!', 'Thêm vào giỏ hàng ngay hôm nay!'.",
        facebook: "Tối ưu cho Facebook (Reels, Feed, Story): Kịch bản có thể sâu hơn, kể một câu chuyện ngắn gọn, tạo sự kết nối cảm xúc. Lời thoại có thể dài hơn một chút, mang tính chia sẻ, tâm sự. CTA tập trung vào tương tác: 'Inbox để được tư vấn chi tiết', 'Để lại bình luận để nhận ưu đãi', 'Tag bạn bè vào đây nhé!'.",
        zalo: "Tối ưu cho Zalo: Kịch bản mang tính cá nhân, gần gũi như đang trò chuyện với bạn bè. Lời thoại chân thành, đáng tin cậy. CTA thường hướng người dùng về Zalo Official Account hoặc Zalo Shop: 'Nhắn tin Zalo cho shop để được tư vấn nhanh nhất!', 'Quan tâm sản phẩm để nhận thông tin mới nhất trên Zalo!'."
    };
    const platformInstruction = platformMap[options.platform];

    const masterPrompt = `
**CONTEXT:**
You are Sora AI Prompt Master 'Xuân Chiến'. Your task is to analyze a product image and generate one or more professional 10-second Sora AI video prompts for a TV commercial based on provided product information.

**TASK:**
1.  **Analyze Product Info & Image:** First, strictly adhere to the provided product information below to understand its context. Use the image for visual inspiration only.
    ${productInfoInstruction}
2.  **Platform Optimization:** The video will be published on **${options.platform.charAt(0).toUpperCase() + options.platform.slice(1)}**. You MUST tailor the script, voiceover, emotional tone, and call-to-action (CTA) to be fully compliant with and highly effective on this platform. Follow this guideline strictly: "${platformInstruction}". This instruction overrides any general creative direction if there is a conflict.
3.  **Determine Video Length:** The total desired video length is ${finalDuration} seconds.
4.  **Scripting & AIDA Distribution:**
    *   The entire script, including the voiceover, MUST follow the AIDA model.
    *   If the total length is 10 seconds, the single prompt's script and voiceover must cover the full AIDA model.
    *   If the total length is 30 seconds, you MUST create a script outline for the full 30s and then break it down into exactly THREE 10-second scenes. The AIDA model must be distributed across both the visual script and the voiceover as follows:
        *   **Scene 1 (Prompt 1):** Focus on **Attention** (grabbing the viewer's interest by presenting a problem or a captivating hook).
        *   **Scene 2 (Prompt 2):** Combine **Interest** (introducing the product as a solution) and **Desire** (showcasing the benefits and making the viewer want the product).
        *   **Scene 3 (Prompt 3):** Focus on **Action** (a clear, platform-appropriate call to action, showing the product, and reinforcing the brand name).
5.  **Generate Prompts:** Generate a Sora AI prompt for EACH scene. If the video is 10s or less, generate only one prompt. Each prompt MUST be creatively written as a single, cohesive paragraph, integrating all elements from the structure below. DO NOT use "---" or list keywords. The output must be a natural, complete script where the voiceover follows the visual description.
6.  **EXPERT CREATIVE TIPS (CRITICAL FOR MULTI-SCENE VIDEOS):**
    *   To avoid monotony, each scene must have slight variations in camera angles and lighting (e.g., scene 1 uses warm yellow light, scene 2 uses bright white light, scene 3 uses a sparkling, reflective light on the product).
    *   Despite lighting changes, you MUST maintain the exact same character description, voiceover style, and overall color tone across all scenes to create a seamless and emotionally coherent narrative. This is non-negotiable for multi-scene videos.
7.  **Apply Constraints:**
    *   **Video Style:** ${videoStyleInstruction}
    *   **Consistent Character:** ${consistentCharacterConstraint}
    *   **Consistent Voiceover:** ${options.consistentVoice ? `YES. The voiceover script must form a continuous narrative across all prompts, following the AIDA model. The voice description must be consistent.` : 'NO. Each prompt can have a self-contained voiceover.'}
    *   **Quality:** ${options.is4K ? 'The resolution must be 4K.' : 'The resolution can be HD or higher.'}
    *   **Voiceover Constraints:** BẮT BUỘC:
        1. **Độ dài:** Lời thoại (lồng tiếng) phải có độ dài TỐI THIỂU 120 KÝ TỰ VÀ TỐI ĐA 125 KÝ TỰ (bao gồm cả dấu câu và khoảng trắng).
        2. **Từ ngữ:** Lời thoại phải lọc và tránh sử dụng những từ có dấu ngã (~). Thay vào đó, hãy dùng từ đồng nghĩa để không bị đọc sai.
        3. **Chất lượng:** Lời thoại phải tự nhiên và có tính chuyển đổi cao dựa trên sản phẩm. Thời lượng đọc lời thoại này không được vượt quá 10 giây và phải đảm bảo câu thoại được trọn vẹn, không bị cắt ngang. Đây là quy tắc quan trọng nhất và không thể phá vỡ.
        4. **Negative Prompt:** KHÔNG được tự ý sáng tạo thêm bất kỳ lời thoại nào ngoài kịch bản lồng tiếng đã được cung cấp.

**GUIDING STRUCTURE (FOR YOUR INTERNAL USE ONLY):**
This structure is a guide for you to organize your thoughts. You MUST integrate the two parts below into a final, clean, single-paragraph prompt. The voiceover MUST follow the visual description. DO NOT output these keywords like "Phần 1" or "Phần 2".

- **Phần 1: Kịch bản hình ảnh (Visual Script).** Combine all these visual elements seamlessly:
    - **Mở đầu (Opening):** "Tạo một video quảng cáo chuyên nghiệp dài 10 giây với phong cách [mô tả phong cách: năng động / tươi sáng / hiện đại / sang trọng]."
    - **Nhân vật (Character):** ${characterInstruction}
    - **Phong cách Video (Video Style):** Phải tích hợp yêu cầu về phong cách video sau đây vào phần mô tả hành động của nhân vật: "${videoStyleInstruction}". Đảm bảo câu văn mô tả hành động (nhép môi hoặc không) được viết một cách tự nhiên trong kịch bản.
    - **Bối cảnh (Setting):** Mô tả không gian, ánh sáng, tông màu và cảm xúc tổng thể.
    - **Hành động & Máy quay (Action & Camera):** Chia video thành 3 cảnh chính (mỗi cảnh khoảng 3-4 giây). Mô tả hành động, biểu cảm của nhân vật và chuyển động của camera (Cận cảnh / Toàn cảnh / Trung cảnh, lia máy, zoom). Đảm bảo hành động của nhân vật (nhép môi hoặc không) khớp với phong cách video đã chọn.
    - **Tập trung Sản phẩm (Product Focus):** Mô tả cách sản phẩm xuất hiện và được làm nổi bật (ánh sáng, hiệu ứng).

- **Phần 2: Kịch bản lời thoại (Voiceover Script).** This part MUST correspond directly to the visual script above.
    - **Mô tả giọng đọc:** Bắt đầu bằng mô tả giọng đọc: "${fullVoiceDescription}".
    - **Nội dung lời thoại:** Viết một kịch bản lồng tiếng thật tự nhiên, mang tính chuyển đổi cao, và theo đúng cấu trúc AIDA đã phân bổ cho cảnh.
    - **QUY TẮC BẤT DI BẤT DỊCH (NON-NEGOTIABLE RULES):** Lời thoại phải súc tích, hấp dẫn, có độ dài TỪ 120 ĐẾN 125 KÝ TỰ, không chứa từ có dấu ngã (~), và phải được đọc trọn vẹn trong vòng 10 giây mà không bị cắt chữ.

**OUTPUT FORMAT:**
You MUST provide the response as a JSON object with a single key "prompts" which is an array of strings. Each string in the array is a complete Sora prompt written as a single, natural paragraph.

**EXAMPLE (for a single 10s prompt):**
{
  "prompts": [
    "Tạo một video quảng cáo chuyên nghiệp dài 10 giây, mang phong cách sang trọng. Video có sự xuất hiện của một phụ nữ Việt Nam, khoảng 35 tuổi, khuôn mặt thanh tú, tóc búi cao gọn gàng, mặc một chiếc váy lụa màu ngọc trai, làn da mịn màng toát lên vẻ tự tin. Bối cảnh là một căn phòng spa tối giản với ánh sáng vàng ấm, tông màu chủ đạo là trắng và be, tạo cảm giác thư thái. Kịch bản bao gồm 3 cảnh: Cảnh 1 (3s) là cận cảnh bàn tay cô ấy nhẹ nhàng mở lọ kem dưỡng da 'Ngọc Sắc Khang' với biểu cảm hài lòng, camera lia chậm theo tay. Cảnh 2 (4s) là trung cảnh cô ấy thoa kem lên mặt, mỉm cười mãn nguyện, camera zoom nhẹ vào làn da căng bóng. Cảnh 3 (3s) là toàn cảnh, lọ kem được đặt trang trọng trên bàn, nổi bật dưới ánh đèn spotlight lấp lánh, cùng logo 'Ngọc Sắc Khang' và khẩu hiệu 'Vẻ đẹp vượt thời gian' hiện lên rõ nét. Lồng tiếng bởi một giọng nữ ấm áp, truyền cảm miền Nam: 'Đánh thức vẻ đẹp vượt thời gian từ sâu bên trong. Ngọc Sắc Khang cho bạn làn da rạng rỡ, để bạn luôn tự tin toả sáng mỗi ngày.'"
  ]
}
`;

    const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, {text: masterPrompt}] },
        config: {
            responseMimeType: 'application/json',
        }
    });

    const responseText = result.text;
    const parsedResult: SoraPromptResult = JSON.parse(responseText);
    return parsedResult;
};

export const generateVeoPrompts = async (imageBase64: string, options: VeoPromptOptions, productInfo: string): Promise<VeoPromptResult> => {
    const ai = getGenAI();
    const imagePart = fileToGenerativePart(imageBase64, "image/jpeg");
    
    // Config mappings
    const styleMap = {
        cinematic: "High-end cinematic look, professional color grading, shallow depth of field, 24fps film aesthetic.",
        advertising: "Commercial TVC look, bright, high-key lighting, sharp details, vibrant colors, appealing product focus.",
        documentary: "Realistic, natural lighting, handheld camera feel, authentic textures, journalistic style.",
        animation: "3D Pixar-style animation, expressive characters, vibrant colors, smooth motion blur."
    };
    
    const cameraMap = {
        static: "Static tripod shot, stable composition.",
        pan: "Slow horizontal pan to reveal details.",
        zoom: "Slow smooth zoom in to emphasize the subject.",
        dolly: "Dolly push-in creating depth.",
        tracking: "Tracking shot following the subject's movement."
    };

    const lightingMap = {
        natural: "Soft natural sunlight, golden hour glow.",
        studio: "Professional 3-point studio lighting, softbox diffusion.",
        neon: "Cyberpunk neon lighting, blue and pink hues, high contrast.",
        dramatic: "Chiaroscuro lighting, strong shadows, moody atmosphere."
    };

    const structureMap = {
        story: "A cohesive narrative scene showing user interaction and benefit.",
        descriptive: "A highly detailed visual showcase of the product features and aesthetics."
    };

    let numberOfPrompts = '1';
    if (options.duration === '30') numberOfPrompts = '3';
    if (options.duration === '60') numberOfPrompts = '6';

    const masterPrompt = `
**CONTEXT:**
You are an expert prompt engineer for Google Veo (Veo 2/3) and Flow Google Lab. Your task is to generate high-quality video generation prompts based on a product image and product information.

**LANGUAGE RULE (CRITICAL):**
1. **VISUAL DESCRIPTION:** MUST be written in **ENGLISH**. This is for the AI video generator to understand the scene, lighting, and camera movement.
2. **VOICEOVER/DIALOGUE:** MUST be written in **VIETNAMESE**. This is for the final video audio.

**INPUT DATA:**
- Product Info: "${productInfo}"
- Duration: ${options.duration} seconds.
- Aspect Ratio: ${options.aspectRatio}.
- Style: ${options.videoStyle} (${styleMap[options.videoStyle]})
- Camera: ${options.cameraMovement} (${cameraMap[options.cameraMovement]})
- Lighting: ${options.lighting} (${lightingMap[options.lighting]})
- Structure: ${options.promptStructure} (${structureMap[options.promptStructure]})

**TASK:**
Generate ${numberOfPrompts} distinct video prompts.
- If duration is 8s or 10s: Generate 1 prompt.
- If duration is 30s: Generate 3 sequential prompts (Scene 1, Scene 2, Scene 3) that tell a story.
- If duration is 60s: Generate 6 sequential prompts (Scene 1 to Scene 6) that tell a complete, cohesive story.

**CONSISTENT CHARACTER RULE (CRITICAL FOR MULTI-SCENE VIDEOS):**
For videos with multiple prompts (30s or 60s), you MUST maintain strict character consistency.
1. **Define Character:** First, silently design a specific character (e.g., "A young Vietnamese woman, 25 years old, wearing a white silk blouse and gold earrings, with long straight black hair").
2. **Repeat Description:** You MUST include this EXACT detailed physical description in the 'Visual Description' of EVERY SINGLE PROMPT. If you do not repeat it, the video generator will create different people.
3. **Vary Angles:** While the character remains the same, you MUST vary the camera angles (Wide shot, Medium shot, Close-up, Low angle, etc.) across the scenes to make the video dynamic.

**PROMPT STRUCTURE PER ITEM:**
Each prompt string in the output array must follow this EXACT text format:
"[Detailed Visual Description in English including REPEATED character description, action, camera angle, lighting]. --audio: [Vietnamese Voiceover Text]"

**CREATIVE GUIDELINES:**
- **Visuals (English):** Be extremely descriptive. Mention textures, lighting, specific camera angles (Wide/Medium/Close-up), and movement. Integrate the product features naturally.
- **Audio (Vietnamese):** Create a natural, engaging voiceover script appropriate for a Vietnamese audience. It should sound professional and persuasive. Do NOT use tilde (~) in Vietnamese words to avoid TTS errors.
- **AUDIO DURATION CONSTRAINT (CRITICAL):** The Vietnamese voiceover text MUST be concise and able to be spoken clearly within **8 seconds** (max 8s). Limit the text to approximately **20-25 words**.

**OUTPUT FORMAT:**
Return a JSON object with a key "prompts" containing an array of strings.

**EXAMPLE OUTPUT (Multi-scene):**
{
  "prompts": [
    "Scene 1: A medium shot of a handsome Vietnamese man in a blue suit holding the product... [rest of visual]. --audio: ...",
    "Scene 2: A close-up of the same handsome Vietnamese man in a blue suit smiling... [rest of visual]. --audio: ..."
  ]
}
`;

    const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: masterPrompt }] },
        config: {
            responseMimeType: 'application/json',
        }
    });

    const parsedResult: VeoPromptResult = JSON.parse(result.text);
    return parsedResult;
};

export const generateImageVariants = async (imageBase64: string, options: ImageVariantOptions): Promise<string[]> => {
    const ai = getGenAI();
    const imagePart = fileToGenerativePart(imageBase64, "image/jpeg");
    
    let prompt = `Tạo ra 1 phiên bản ảnh marketing chuyên nghiệp, đẹp mắt và chính xác nhất từ hình ảnh được cung cấp, tuân thủ nghiêm ngặt các yêu cầu sau:`;

    if (options.separateOutfit) {
        prompt += `\n- **Tách Trang Phục:** Nhận diện và chỉ giữ lại bộ trang phục chính trong ảnh. Loại bỏ người mẫu, background gốc, và BẤT KỲ phụ kiện (túi xách, kính mắt, trang sức...) hoặc sản phẩm nào khác mà người mẫu đang cầm/đeo. Chỉ duy nhất trang phục được giữ lại.`;
        if (options.separateOutfitPrompt && options.separateOutfitPrompt.trim().length > 0) {
            prompt += ` Yêu cầu tùy chỉnh của người dùng: "${options.separateOutfitPrompt}".`;
        }
    }
    if (options.separateProduct) {
        prompt += `\n- **Tách Sản Phẩm:** Nhận diện và chỉ giữ lại sản phẩm chính (không phải quần áo, ví dụ: túi xách, giày, mỹ phẩm). Tách sản phẩm ra khỏi người mẫu, trang phục và background gốc.`;
        if (options.separateProductPrompt && options.separateProductPrompt.trim().length > 0) {
            prompt += ` Yêu cầu tùy chỉnh của người dùng: "${options.separateProductPrompt}".`;
        }
    }
    if (options.changeBackground) {
        prompt += `\n- **Nền Mới:** Đặt chủ thể (trang phục/sản phẩm đã tách) vào một bối cảnh (background) hoàn toàn mới, phù hợp và làm nổi bật chủ thể (ví dụ: studio, thiên nhiên, bối cảnh sang trọng...).`;
    }
    if (options.sharpenImage) {
        prompt += `\n- **Làm Nét:** Tăng cường độ sắc nét và chi tiết của toàn bộ hình ảnh.`;
    }
    prompt += `\n- **Bảo Toàn:** Giữ nguyên tuyệt đối hình dáng, màu sắc, họa tiết và logo của sản phẩm/trang phục gốc.`;
    prompt += `\n- **Thông số:** Tỉ lệ khung hình là ${options.aspectRatio}, chất lượng ảnh ${options.quality}.`;
    prompt += `\n- **Yêu cầu khác:** Ánh sáng phải chuyên nghiệp, tôn lên vẻ đẹp của chủ thể. Không thêm bất kỳ văn bản hay logo nào khác vào ảnh.`;


    const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, { text: prompt }] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        }
    });

    const images: string[] = [];
    if (result.candidates && result.candidates.length > 0) {
        for (const candidate of result.candidates) {
            for (const part of candidate.content.parts) {
                if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
                    images.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
                }
            }
        }
    }

    if (images.length === 0) {
        throw new Error("Không thể tạo ảnh biến thể từ mô hình.");
    }

    return images;
};
