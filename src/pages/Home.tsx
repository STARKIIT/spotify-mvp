import React from 'react';
import { Sparkles, Play, Heart, Disc, Radio, Disc2, Flame } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { LIBRARY } from '../db/library';

interface HomeProps {
  setActiveTab: (tab: 'home' | 'search' | 'library' | 'create') => void;
  onStartDJ: () => void;
}

export const Home: React.FC<HomeProps> = ({ setActiveTab, onStartDJ }) => {
  const { playTrack, isExploreMode, setExploreMode } = usePlayback();

  // Get greeting based on current time
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good morning';
    if (hrs < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Play a random track in the specified genre
  const playGenreMix = (genre: string) => {
    const tracks = LIBRARY.filter(t => t.genre.toLowerCase().includes(genre.toLowerCase()));
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 scrollbar-none relative select-none">
      
      {/* Top Bar Greeting */}
      <h1 className="text-xl font-bold text-white mb-4 mt-4">{getGreeting()}</h1>

      {/* Category Filter Pills (Screen 1 Mockup) */}
      <div className="flex space-x-2 mb-6 overflow-x-auto scrollbar-none pb-1">
        <span className="text-[10px] px-3.5 py-1 bg-spotify-hover text-white rounded-full font-bold">
          All
        </span>
        <span className="text-[10px] px-3.5 py-1 bg-neutral-900 border border-neutral-850 text-spotify-silver rounded-full font-bold">
          Music
        </span>
        <span className="text-[10px] px-3.5 py-1 bg-neutral-900 border border-neutral-850 text-spotify-silver rounded-full font-bold">
          Podcasts
        </span>
        
        {/* Explorer Toggle Pill */}
        <button
          onClick={() => setExploreMode(!isExploreMode)}
          className={`text-[10px] px-3.5 py-1 rounded-full font-bold transition-all border flex items-center space-x-1 ${
            isExploreMode
              ? 'bg-spotify-green text-black border-spotify-green'
              : 'bg-neutral-900 border-neutral-850 text-spotify-silver hover:text-white'
          }`}
        >
          <Sparkles size={9} fill={isExploreMode ? "currentColor" : "none"} />
          <span>Explorer</span>
        </button>
      </div>

      {/* Grid: 6 Cards (Screen 1 Mockup) */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        
        {/* Card 1: Lana Del Rey Mix */}
        <div 
          onClick={() => playGenreMix('Dream Pop')}
          className="flex items-center space-x-2 bg-neutral-900/60 hover:bg-neutral-800/80 rounded-md overflow-hidden cursor-pointer transition-all border border-neutral-850/40 group relative h-12"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-teal-700 to-indigo-900 flex items-center justify-center text-white flex-shrink-0">
            <Disc2 size={20} className="animate-spin-slow text-teal-300" />
          </div>
          <div className="flex-1 overflow-hidden pr-2 flex items-center justify-between">
            <span className="text-[9px] font-bold text-white truncate leading-tight pr-1">Lana Del Rey Mix</span>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md flex-shrink-0">
              <Play size={8} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
        </div>

        {/* Card 2: Liked Songs */}
        <div 
          onClick={() => setActiveTab('library')}
          className="flex items-center space-x-2 bg-neutral-900/60 hover:bg-neutral-800/80 rounded-md overflow-hidden cursor-pointer transition-all border border-neutral-850/40 group relative h-12"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-900 flex items-center justify-center text-white flex-shrink-0">
            <Heart size={16} fill="white" className="text-white" />
          </div>
          <div className="flex-1 overflow-hidden pr-2 flex items-center justify-between">
            <span className="text-[9px] font-bold text-white truncate leading-tight pr-1">Liked Songs</span>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md flex-shrink-0">
              <Play size={8} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
        </div>

        {/* Card 3: AI DJ (glowing blue/green card) */}
        <div 
          onClick={onStartDJ}
          className="flex items-center space-x-2 bg-gradient-to-r from-neutral-900/90 to-spotify-green/10 hover:from-neutral-900 hover:to-spotify-green/20 rounded-md overflow-hidden cursor-pointer transition-all border border-spotify-green/20 group relative h-12"
        >
          <div className="w-12 h-12 bg-[#121212] border-r border-neutral-850 flex items-center justify-center flex-shrink-0 relative">
            <span className="absolute inset-1.5 rounded-full bg-gradient-to-tr from-cyan-400 to-spotify-green animate-pulse opacity-75 blur-[2px]" />
            <Sparkles size={16} className="text-black relative z-10 text-white" fill="currentColor" />
          </div>
          <div className="flex-1 overflow-hidden pr-2 flex items-center justify-between">
            <div className="overflow-hidden text-left">
              <span className="text-[9px] font-bold text-white leading-tight flex items-center space-x-1">
                <span>AI DJ</span>
                <span className="w-1.5 h-1.5 rounded-full bg-spotify-green animate-ping" />
              </span>
              <p className="text-[7px] text-spotify-silver truncate leading-none mt-0.5">Xavier Voice</p>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md flex-shrink-0">
              <Play size={8} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
        </div>

        {/* Card 4: Top 50 - Global */}
        <div 
          onClick={() => playGenreMix('Jazz')}
          className="flex items-center space-x-2 bg-neutral-900/60 hover:bg-neutral-800/80 rounded-md overflow-hidden cursor-pointer transition-all border border-neutral-850/40 group relative h-12"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-teal-950 flex items-center justify-center text-white flex-shrink-0">
            <span className="text-[10px] font-extrabold tracking-tighter">TOP 50</span>
          </div>
          <div className="flex-1 overflow-hidden pr-2 flex items-center justify-between">
            <span className="text-[9px] font-bold text-white truncate leading-tight pr-1">Top 50 - Global</span>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md flex-shrink-0">
              <Play size={8} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
        </div>

        {/* Card 5: New Music Friday India */}
        <div 
          onClick={() => playGenreMix('Hip Hop')}
          className="flex items-center space-x-2 bg-neutral-900/60 hover:bg-neutral-800/80 rounded-md overflow-hidden cursor-pointer transition-all border border-neutral-850/40 group relative h-12"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-purple-800 to-violet-950 flex items-center justify-center text-white flex-shrink-0">
            <Flame size={18} className="text-purple-300 animate-bounce" />
          </div>
          <div className="flex-1 overflow-hidden pr-2 flex items-center justify-between">
            <span className="text-[9px] font-bold text-white truncate leading-tight pr-1">New Music Friday</span>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md flex-shrink-0">
              <Play size={8} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
        </div>

        {/* Card 6: Focus Music for Work */}
        <div 
          onClick={() => playGenreMix('Ambient')}
          className="flex items-center space-x-2 bg-neutral-900/60 hover:bg-neutral-800/80 rounded-md overflow-hidden cursor-pointer transition-all border border-neutral-850/40 group relative h-12"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-rose-800 to-neutral-900 flex items-center justify-center text-white flex-shrink-0">
            <Disc size={18} className="text-rose-300" />
          </div>
          <div className="flex-1 overflow-hidden pr-2 flex items-center justify-between">
            <span className="text-[9px] font-bold text-white truncate leading-tight pr-1">Focus Instrumental</span>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md flex-shrink-0">
              <Play size={8} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
        </div>

      </div>

      {/* Section: Your Top Mixes */}
      <div className="mb-6">
        <h2 className="text-sm font-bold text-white mb-3">Your top mixes</h2>
        <div className="flex space-x-4 overflow-x-auto scrollbar-none pb-2">
          {LIBRARY.slice(8, 14).map(track => (
            <div 
              key={track.id}
              onClick={() => playTrack(track, LIBRARY)}
              className="flex-shrink-0 w-28 bg-neutral-900/40 p-2.5 rounded-xl border border-neutral-850/40 hover:bg-neutral-800/60 transition-all cursor-pointer group"
            >
              <div className="relative rounded-lg overflow-hidden shadow-md mb-2">
                <img 
                  src={track.coverUrl} 
                  alt={track.title}
                  className="w-24 h-24 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-7 h-7 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-lg hover:scale-105 transition-all">
                    <Play size={12} fill="currentColor" className="ml-0.5" />
                  </div>
                </div>
              </div>
              <h4 className="text-[9px] font-bold text-white truncate text-left">{track.title}</h4>
              <p className="text-[8px] text-spotify-silver truncate text-left mt-0.5">{track.artist} Mix</p>
            </div>
          ))}
        </div>
      </div>

      {/* Section: Recommended Stations */}
      <div className="mb-4">
        <h2 className="text-sm font-bold text-white mb-3">Recommended Stations</h2>
        <div className="flex space-x-4 overflow-x-auto scrollbar-none pb-2">
          {LIBRARY.slice(14, 20).map(track => (
            <div 
              key={track.id}
              onClick={() => playTrack(track, LIBRARY)}
              className="flex-shrink-0 w-28 bg-neutral-900/40 p-2.5 rounded-xl border border-neutral-850/40 hover:bg-neutral-800/60 transition-all cursor-pointer group"
            >
              <div className="relative rounded-lg overflow-hidden shadow-md mb-2">
                <img 
                  src={track.coverUrl} 
                  alt={track.title}
                  className="w-24 h-24 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-7 h-7 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-lg hover:scale-105 transition-all">
                    <Radio size={12} className="text-black" />
                  </div>
                </div>
              </div>
              <h4 className="text-[9px] font-bold text-white truncate text-left">{track.title} Radio</h4>
              <p className="text-[8px] text-spotify-silver truncate text-left mt-0.5">Based on {track.artist}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
