import React, { useState, useCallback, useMemo } from 'react';
import { AspectRatio, GeneratedMedia, ArtStyle } from '../types';
import { generateImageFromApi, editImageFromApi, removeBackgroundFromApi, removeWatermarkFromApi } from '../services/geminiService';
import { UploadIcon, GenerateIcon, ImageGeneratorIcon, RemoveBackgroundIcon, RemoveWatermarkIcon } from './icons';
import MediaCard from './MediaCard';
import LoadingSpinner from './LoadingSpinner';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [artStyle, setArtStyle] = useState<ArtStyle>(ArtStyle.NONE);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isQuickActionLoading, setIsQuickActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<GeneratedMedia[]>([]);

  const isEditing = useMemo(() => !!imageFile, [imageFile]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleGenerate = useCallback(async () => {
    if (!prompt || isLoading || isQuickActionLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      let resultUrl: string;
      if (isEditing && imageFile) {
        const { imageUrl } = await editImageFromApi(prompt, imageFile);
        resultUrl = imageUrl;
      } else {
        resultUrl = await generateImageFromApi(prompt, aspectRatio, artStyle);
      }
      
      const newMedia: GeneratedMedia = {
        id: new Date().toISOString(),
        url: resultUrl,
        prompt: prompt,
        type: 'image',
      };
      setResults(prev => [newMedia, ...prev]);

    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, aspectRatio, artStyle, imageFile, isLoading, isEditing, isQuickActionLoading]);

  const handleQuickAction = useCallback(async (action: 'removeBg' | 'removeWm') => {
    if (!imageFile || isLoading || isQuickActionLoading) return;

    setIsQuickActionLoading(action);
    setError(null);

    try {
      let resultUrl: string;
      let resultPrompt: string;

      if (action === 'removeBg') {
        resultUrl = await removeBackgroundFromApi(imageFile);
        resultPrompt = 'Background removed from the uploaded image.';
      } else { // removeWm
        resultUrl = await removeWatermarkFromApi(imageFile);
        resultPrompt = 'Watermark removed from the uploaded image.';
      }
      
      const newMedia: GeneratedMedia = {
        id: new Date().toISOString(),
        url: resultUrl,
        prompt: resultPrompt,
        type: 'image',
      };
      setResults(prev => [newMedia, ...prev]);

    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsQuickActionLoading(null);
    }
  }, [imageFile, isLoading, isQuickActionLoading]);


  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full">
      {/* Control Panel */}
      <div className="lg:w-1/3 bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col gap-6 h-fit">
        <h2 className="text-xl font-bold text-white">{isEditing ? "Edit Image" : "Generate Image"}</h2>
        
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-400 mb-2">Prompt</label>
          <textarea
            id="prompt"
            rows={isEditing ? 3 : 5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={isEditing ? "e.g., Make the lion wear a crown" : "e.g., A majestic lion in a futuristic city, cinematic lighting"}
            className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
          />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                {isEditing ? "Source Image" : "Optional Source Image (for editing)"}
            </label>
            {imagePreview ? (
                <div className="space-y-4">
                    <div className="relative group">
                        <img src={imagePreview} alt="Preview" className="w-full rounded-lg object-cover" />
                        <button onClick={clearImage} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                     <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Quick Actions</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => handleQuickAction('removeBg')}
                                disabled={!!isQuickActionLoading || isLoading}
                                className="flex items-center justify-center gap-2 bg-gray-700 text-white font-semibold py-2 px-3 rounded-lg hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-600/50 disabled:cursor-not-allowed text-sm"
                            >
                                {isQuickActionLoading === 'removeBg' ? <LoadingSpinner/> : <RemoveBackgroundIcon />}
                                <span>{isQuickActionLoading === 'removeBg' ? 'Working...' : 'Remove BG'}</span>
                            </button>
                            <button
                                onClick={() => handleQuickAction('removeWm')}
                                disabled={!!isQuickActionLoading || isLoading}
                                className="flex items-center justify-center gap-2 bg-gray-700 text-white font-semibold py-2 px-3 rounded-lg hover:bg-gray-600 transition-colors duration-200 disabled:bg-gray-600/50 disabled:cursor-not-allowed text-sm"
                            >
                                {isQuickActionLoading === 'removeWm' ? <LoadingSpinner/> : <RemoveWatermarkIcon />}
                                <span>{isQuickActionLoading === 'removeWm' ? 'Working...' : 'Remove Watermark'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg bg-gray-700 hover:bg-gray-600 transition">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadIcon className="w-8 h-8 mb-2 text-gray-400"/>
                        <p className="mb-1 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    </div>
                    <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
            )}
        </div>

        {!isEditing && (
          <>
            <div>
              <label htmlFor="aspect-ratio" className="block text-sm font-medium text-gray-400 mb-2">Aspect Ratio</label>
              <select
                id="aspect-ratio"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
              >
                {Object.values(AspectRatio).map(ratio => (
                  <option key={ratio} value={ratio}>{ratio}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="art-style" className="block text-sm font-medium text-gray-400 mb-2">Art Style</label>
              <select
                id="art-style"
                value={artStyle}
                onChange={(e) => setArtStyle(e.target.value as ArtStyle)}
                className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
              >
                {Object.values(ArtStyle).map(style => (
                  <option key={style} value={style}>{style}</option>
                ))}
              </select>
            </div>
          </>
        )}

        <button
          onClick={handleGenerate}
          disabled={isLoading || !prompt || !!isQuickActionLoading}
          className="w-full flex items-center justify-center gap-2 bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          {isLoading ? <LoadingSpinner /> : <GenerateIcon />}
          <span>{isLoading ? 'Generating...' : (isEditing ? 'Edit with Prompt' : 'Generate Image')}</span>
        </button>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      </div>

      {/* Results Gallery */}
      <div className="lg:w-2/3">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {results.map(media => (
            <MediaCard key={media.id} media={media} />
          ))}
        </div>
        {results.length === 0 && !isLoading && !isQuickActionLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 bg-gray-800 rounded-2xl p-8">
                <ImageGeneratorIcon className="w-16 h-16 mb-4"/>
                <h3 className="text-xl font-semibold">Your generated images will appear here</h3>
                <p className="mt-1">Use the controls on the left to start creating.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;