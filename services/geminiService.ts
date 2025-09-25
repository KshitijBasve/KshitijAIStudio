// FIX: Import 'GenerateVideosResponse' to correctly type the video generation operation.
import { GoogleGenAI, GenerateContentResponse, Modality, Operation, GenerateVideosResponse } from "@google/genai";
import { AspectRatio, VideoModel, ArtStyle } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getApiErrorMessage = (error: unknown): string => {
  let errorMessage = "An unknown error occurred. Please try again.";

  if (error instanceof Error) {
    errorMessage = error.message;
    // Check if the message contains a JSON object from the API
    const jsonStartIndex = errorMessage.indexOf('{');
    if (jsonStartIndex !== -1) {
        try {
            const errorJsonString = errorMessage.substring(jsonStartIndex);
            const parsedError = JSON.parse(errorJsonString);

            if (parsedError.error) {
                const { message, status } = parsedError.error;
                if (status === "RESOURCE_EXHAUSTED") {
                return `API Quota Exceeded: ${message}. Please check your Google AI project's billing and usage limits.`;
                }
                return `API Error: ${message || "An unspecified error occurred."}`;
            }
        } catch (e) {
            // Parsing failed, fall through to keyword check
        }
    }
    
    // Fallback for non-JSON error messages
    if (errorMessage.includes("RESOURCE_EXHAUSTED") || errorMessage.includes("429")) {
        return "API Quota Exceeded. Please check your Google AI project's billing and usage limits.";
    }
    if (errorMessage.includes("API key not valid")) {
        return "Invalid API Key. Please check your configuration.";
    }

  } else if (typeof error === 'string') {
    errorMessage = error;
  }
  
  return errorMessage;
};


export const fileToBase64 = (file: File): Promise<{mimeType: string, data: string}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const mimeType = result.split(';')[0].split(':')[1];
      const data = result.split(',')[1];
      resolve({ mimeType, data });
    };
    reader.onerror = (error) => reject(error);
  });
};

// Image Generation
export const generateImageFromApi = async (prompt: string, aspectRatio: AspectRatio, artStyle: ArtStyle): Promise<string> => {
  try {
    const finalPrompt = artStyle === ArtStyle.NONE 
      ? prompt 
      : `${artStyle} style, ${prompt}`;

    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: finalPrompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: aspectRatio,
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
    throw new Error("No image was generated.");
  } catch (error) {
    console.error("Error generating image:", error);
    const errorMessage = getApiErrorMessage(error);
    throw new Error(errorMessage);
  }
};

// Image Editing
export const editImageFromApi = async (prompt: string, imageFile: File): Promise<{imageUrl: string, textResponse: string}> => {
    try {
        const { mimeType, data: base64ImageData } = await fileToBase64(imageFile);
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    { inlineData: { data: base64ImageData, mimeType } },
                    { text: prompt },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        let imageUrl: string | null = null;
        let textResponse = "No text response from model.";

        const parts = response.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
            for (const part of parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    imageUrl = `data:image/png;base64,${base64ImageBytes}`;
                } else if (part.text) {
                    textResponse = part.text;
                }
            }
        }


        if (!imageUrl) throw new Error("No image was returned from the edit operation.");
        return { imageUrl, textResponse };

    } catch (error) {
        console.error("Error editing image:", error);
        const errorMessage = getApiErrorMessage(error);
        throw new Error(errorMessage);
    }
};

// Remove Background
export const removeBackgroundFromApi = async (imageFile: File): Promise<string> => {
    try {
        const { mimeType, data: base64ImageData } = await fileToBase64(imageFile);
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    { inlineData: { data: base64ImageData, mimeType } },
                    { text: "Please remove the background from this image, leaving only the main subject. The new background should be transparent." },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const parts = response.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
            for (const part of parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    return `data:image/png;base64,${base64ImageBytes}`;
                }
            }
        }

        throw new Error("No background-removed image was generated.");
    } catch (error) {
        console.error("Error removing background:", error);
        const errorMessage = getApiErrorMessage(error);
        throw new Error(errorMessage);
    }
};

// Remove Watermark
export const removeWatermarkFromApi = async (imageFile: File): Promise<string> => {
    try {
        const { mimeType, data: base64ImageData } = await fileToBase64(imageFile);
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    { inlineData: { data: base64ImageData, mimeType } },
                    { text: "Please carefully and completely remove any watermarks, logos, or text overlays from this image. Preserve the original image quality and details." },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const parts = response.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
            for (const part of parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    return `data:image/png;base64,${base64ImageBytes}`;
                }
            }
        }
        
        throw new Error("No watermark-removed image was generated.");
    } catch (error) {
        console.error("Error removing watermark:", error);
        const errorMessage = getApiErrorMessage(error);
        throw new Error(errorMessage);
    }
};


// Video Generation
export const generateVideoFromApi = async (
  prompt: string,
  imageFile: File | null,
  model: VideoModel,
  onProgress: (message: string) => void
): Promise<{ url: string, blob: Blob }> => {
  onProgress("Initializing video generation...");

  // Note: The UI allows selecting different models, but the API currently supports one.
  // We can adapt this if more models become available.
  const apiModel = 'veo-2.0-generate-001';
  
  // FIX: Use the correct `Operation<GenerateVideosResponse>` type for the video generation response.
  let operation: Operation<GenerateVideosResponse>;
  
  try {
    if (imageFile) {
        const { mimeType, data: base64ImageData } = await fileToBase64(imageFile);
        onProgress("Uploading image and starting generation...");
        operation = await ai.models.generateVideos({
            model: apiModel,
            prompt: prompt,
            image: { imageBytes: base64ImageData, mimeType },
            config: { numberOfVideos: 1 }
        });
    } else {
        onProgress("Starting prompt-only video generation...");
        operation = await ai.models.generateVideos({
            model: apiModel,
            prompt: prompt,
            config: { numberOfVideos: 1 }
        });
    }

    onProgress("Video generation request sent. Awaiting processing...");

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        onProgress("Checking video status... This can take a few minutes.");
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    onProgress("Video processing complete! Fetching video data...");

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Video generation succeeded, but no download link was found.");
    }

    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }
    
    const videoBlob = await videoResponse.blob();
    const videoUrl = URL.createObjectURL(videoBlob);
    
    onProgress("Video downloaded successfully!");
    return { url: videoUrl, blob: videoBlob };

  } catch (error) {
    console.error("Error generating video:", error);
    const errorMessage = getApiErrorMessage(error);
    onProgress(`Error: ${errorMessage}`);
    throw new Error(errorMessage);
  }
};