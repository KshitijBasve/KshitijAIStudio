
import React, { useState } from 'react';
import { ActiveTab } from './types';
import { ImageGeneratorIcon, VideoGeneratorIcon, LogoIcon } from './components/icons';
import ImageGenerator from './components/ImageGenerator';
import VideoGenerator from './components/VideoGenerator';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>(ActiveTab.IMAGE);

  const renderTabContent = () => {
    switch (activeTab) {
      case ActiveTab.IMAGE:
        return <ImageGenerator />;
      case ActiveTab.VIDEO:
        return <VideoGenerator />;
      default:
        return <ImageGenerator />;
    }
  };

  const TabButton: React.FC<{
    tab: ActiveTab;
    label: string;
    icon: React.ReactNode;
  }> = ({ tab, label, icon }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
        activeTab === tab
          ? 'bg-brand-primary text-white shadow-lg'
          : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 font-sans flex flex-col">
      <header className="bg-gray-800/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <LogoIcon className="h-8 w-8 text-brand-primary"/>
            <h1 className="text-2xl font-bold text-white tracking-tight">Kshitij AI Studio</h1>
          </div>
          <nav className="flex items-center gap-2 p-1 bg-gray-800 rounded-xl">
            <TabButton tab={ActiveTab.IMAGE} label="Image Generation" icon={<ImageGeneratorIcon />} />
            <TabButton tab={ActiveTab.VIDEO} label="Video Generation" icon={<VideoGeneratorIcon />} />
          </nav>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        {renderTabContent()}
      </main>
    </div>
  );
};

export default App;
