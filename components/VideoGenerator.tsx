import React, { useState, useCallback, useEffect } from 'react';
import { VideoModel, GeneratedMedia } from '../types';
import { generateVideoFromApi } from '../services/geminiService';
import { UploadIcon, GenerateIcon } from './icons';
import MediaCard from './MediaCard';

const reassuringMessages = [
    "Warming up the AI's creative circuits...",
    "Teaching pixels to dance...",
    "Gathering stardust for your video...",
    "This is where the magic happens. Please wait...",
    "Composing a symphony of light and motion...",
    "Our AI is working hard on your masterpiece...",
    "Almost there! Adding the final touches...",
];

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [videoModel, setVideoModel] = useState<VideoModel>(VideoModel.VEO_2);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<GeneratedMedia[]>([]);

  useEffect(() => {
    // FIX: Use `window.setInterval` and `window.clearInterval` to resolve type conflict
    // between Node.js (`NodeJS.Timeout`) and browser (`number`) typings for interval IDs.
    let interval: number;
    if (isLoading) {
      // Set an initial message immediately
      setProgressMessage(reassuringMessages[0]);
      // Cycle through messages
      let messageIndex = 1;
      interval = window.setInterval(() => {
        setProgressMessage(reassuringMessages[messageIndex % reassuringMessages.length]);
        messageIndex++;
      }, 5000);
    }
    return () => window.clearInterval(interval);
  }, [isLoading]);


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
    if (!prompt || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const { url, blob } = await generateVideoFromApi(prompt, imageFile, videoModel, setProgressMessage);
      const newMedia: GeneratedMedia = {
        id: new Date().toISOString(),
        url,
        prompt: prompt,
        type: 'video',
        blob,
      };
      setResults(prev => [newMedia, ...prev]);

    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      setProgressMessage(''); // Clear progress on error
    } finally {
      setIsLoading(false);
    }
  }, [prompt, videoModel, imageFile, isLoading]);

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full">
      {/* Control Panel */}
      <div className="lg:w-1/3 bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col gap-6 h-fit">
        <h2 className="text-xl font-bold text-white">Generate Video</h2>
        
        <div>
          <label htmlFor="prompt-video" className="block text-sm font-medium text-gray-400 mb-2">Prompt</label>
          <textarea
            id="prompt-video"
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A neon hologram of a cat driving a sports car at top speed"
            className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
          />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Optional Source Image</label>
            {imagePreview ? (
                <div className="relative group">
                    <img src={imagePreview} alt="Preview" className="w-full rounded-lg object-cover" />
                    <button onClick={clearImage} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            ) : (
                <label htmlFor="video-image-upload" className="cursor-pointer flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg bg-gray-700 hover:bg-gray-600 transition">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadIcon className="w-8 h-8 mb-2 text-gray-400"/>
                        <p className="mb-1 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> an image</p>
                    </div>
                    <input id="video-image-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
            )}
        </div>

        <div>
          <label htmlFor="video-model" className="block text-sm font-medium text-gray-400 mb-2">Video Model</label>
          <select
            id="video-model"
            value={videoModel}
            onChange={(e) => setVideoModel(e.target.value as VideoModel)}
            className="w-full bg-gray-700 border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition"
          >
            {Object.values(VideoModel).map(model => (
              <option key={model} value={model}>{model}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isLoading || !prompt}
          className="w-full flex items-center justify-center gap-2 bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-secondary transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          {isLoading ? (
             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
          ) : <GenerateIcon />}
          <span>{isLoading ? 'Generating...' : 'Generate Video'}</span>
        </button>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      </div>

      {/* Results Gallery */}
      <div className="lg:w-2/3">
         {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 bg-gray-800 rounded-2xl p-8 mb-6">
                <svg className="animate-pulse-fast h-16 w-16 text-brand-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.82m5.84-2.56a12.022 12.022 0 00-11.68 0M15.59 14.37a6 6 0 00-5.84-7.38v4.82m5.84 2.56a12.022 12.022 0 0111.68 0M8.25 4.5a7.5 7.5 0 0110.63 0" />
                </svg>
                <h3 className="text-xl font-semibold mt-4 text-white">Generation in Progress</h3>
                <p className="mt-2">{progressMessage}</p>
                <p className="mt-4 text-xs text-gray-500">Video generation can take several minutes. Please keep this page open.</p>
            </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map(media => (
            <MediaCard key={media.id} media={media} />
          ))}
        </div>
        {results.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 bg-gray-800 rounded-2xl p-8">
                 <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                </svg>
                <h3 className="text-xl font-semibold">Your generated videos will appear here</h3>
                <p className="mt-1">Use the controls on the left to start creating.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;
