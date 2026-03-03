import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: 'AIzaSyBfMcICQzb0kifeV81vL9BB4ZDwi2knjnQ' });

async function run() {
  const designContext = `This specific cupboard design must strictly feature a matte cabinet exterior matching hex color #EFEFEF, and doors in a wood finish matching hex color #8B5A2B. It features sleek-edge handles matching hex color #333333. Generate the design from our color palette only with matching knobs.`;
  const prompt = `${designContext} A highly detailed interior view of an open modern wardrobe cupboard. The internal shelving is beautifully contrasting with the exterior doors. Neatly organized shelves, a few hanging garments in neutral tones, and integrated warm LED strip lighting illuminating the wardrobe's interior. Photorealistic, 8k.`;

  console.log("Testing generation with prompt:", prompt);
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [
        { text: prompt }
      ]
    },
    config: { imageConfig: { aspectRatio: '16:9' } }
  });

  const parts = response.candidates?.[0]?.content?.parts || [];
  parts.forEach(p => {
    if (p.inlineData) console.log('GOT IMAGE:', p.inlineData.mimeType);
    if (p.text) console.log('GOT TEXT:', p.text.substring(0, 50));
  });
}

run().catch(console.error);
