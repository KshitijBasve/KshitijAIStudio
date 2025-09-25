
import React from 'react';
import { GeneratedMedia } from '../types';
import { DownloadIcon, ShareIcon } from './icons';

interface MediaCardProps {
  media: GeneratedMedia;
}

const MediaCard: React.FC<MediaCardProps> = ({ media }) => {

  const handleDownload = () => {
    const link = document.createElement('a');
    if (media.type === 'video' && media.blob) {
      link.href = URL.createObjectURL(media.blob);
      link.download = `kshitij-ai-video-${media.id}.mp4`;
    } else {
      link.href = media.url;
      link.download = `kshitij-ai-image-${media.id}.png`;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI Generated Media',
          text: `Check out this ${media.type} I created with Kshitij AI Studio! Prompt: "${media.prompt}"`,
          url: media.url,
        });
      } catch (error) {
        console.error('Error sharing:', error);
        alert("Sharing failed.");
      }
    } else {
        alert("Web Share API not supported in your browser. You can download the file and share it manually.");
    }
  };


  return (
    <div className="bg-gray-800 rounded-2xl overflow-hidden shadow-lg group relative">
      <div className="aspect-w-16 aspect-h-9">
        {media.type === 'image' ? (
          <img src={media.url} alt={media.prompt} className="w-full h-full object-cover" />
        ) : (
          <video src={media.url} controls loop className="w-full h-full object-cover" />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        <p className="text-white text-sm line-clamp-2">{media.prompt}</p>
        <div className="flex gap-2 mt-3">
          <button onClick={handleDownload} className="flex items-center gap-1.5 bg-white/20 text-white px-3 py-1.5 rounded-md text-xs font-semibold hover:bg-white/30 backdrop-blur-sm transition">
            <DownloadIcon className="w-4 h-4" />
            Download
          </button>
          <button onClick={handleShare} className="flex items-center gap-1.5 bg-white/20 text-white px-3 py-1.5 rounded-md text-xs font-semibold hover:bg-white/30 backdrop-blur-sm transition">
            <ShareIcon className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaCard;
