import React from 'react';
import { Home, Search, Library, Compass } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: 'home' | 'search' | 'library' | 'journey') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const { isJourneyActive } = usePlayback();

  return (
    <div className="w-full bg-[#121212] border-t border-neutral-900 px-6 py-2 pb-3 sm:pb-2 flex justify-between items-center z-40 select-none">
      
      {/* Home Tab */}
      <button 
        onClick={() => setActiveTab('home')}
        className={`flex flex-col items-center space-y-1 transition-all duration-200 ${
          activeTab === 'home' ? 'text-white scale-105 font-medium' : 'text-spotify-silver hover:text-white'
        }`}
      >
        <Home size={20} className={activeTab === 'home' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
        <span className="text-[10px]">Home</span>
      </button>

      {/* Search Tab */}
      <button 
        onClick={() => setActiveTab('search')}
        className={`flex flex-col items-center space-y-1 transition-all duration-200 ${
          activeTab === 'search' ? 'text-white scale-105 font-medium' : 'text-spotify-silver hover:text-white'
        }`}
      >
        <Search size={20} className={activeTab === 'search' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
        <span className="text-[10px]">Search</span>
      </button>

      {/* Library Tab */}
      <button 
        onClick={() => setActiveTab('library')}
        className={`flex flex-col items-center space-y-1 transition-all duration-200 ${
          activeTab === 'library' ? 'text-white scale-105 font-medium' : 'text-spotify-silver hover:text-white'
        }`}
      >
        <Library size={20} className={activeTab === 'library' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
        <span className="text-[10px]">Library</span>
      </button>

      {/* AI Journey Tab */}
      <button 
        onClick={() => setActiveTab('journey')}
        className={`flex flex-col items-center space-y-1 transition-all duration-200 relative ${
          activeTab === 'journey' ? 'text-spotify-green scale-105 font-semibold' : 'text-spotify-silver hover:text-white'
        }`}
      >
        {isJourneyActive && (
          <span className="absolute top-0 right-3 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-spotify-green opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-spotify-green"></span>
          </span>
        )}
        <Compass size={20} className={activeTab === 'journey' ? 'stroke-[2.5px] text-spotify-green' : 'stroke-[1.8px]'} />
        <span className="text-[10px]">AI Journey</span>
      </button>

    </div>
  );
};
