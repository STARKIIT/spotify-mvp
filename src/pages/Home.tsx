import React from 'react';
import { Compass, Sparkles, Play } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { LIBRARY } from '../db/library';

interface HomeProps {
  setActiveTab: (tab: 'home' | 'search' | 'library' | 'journey') => void;
  onStartDJ: () => void;
}

export const Home: React.FC<HomeProps> = ({ setActiveTab, onStartDJ }) => {
  const { playTrack } = usePlayback();

  // Get greeting based on current time
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good morning';
    if (hrs < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Select 6 tracks for quick access grid
  const quickAccessTracks = LIBRARY.slice(0, 6);

  // Jump Back In tracks (horizontal scroll)
  const jumpBackInTracks = LIBRARY.slice(6, 12);

  // Recently played tracks
  const recentlyPlayedTracks = LIBRARY.slice(12, 18);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 scrollbar-none relative">
      
      {/* Top Bar Greeting */}
      <h1 className="text-xl font-bold text-white mb-5 mt-4">{getGreeting()}</h1>

      {/* Made for You: Prominent AI Entry Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        
        {/* Card 1: AI DJ Card */}
        <div 
          onClick={onStartDJ}
          className="relative bg-gradient-to-br from-[#121212] via-[#1a2e22] to-[#0a4220] border border-neutral-800 rounded-xl p-3 flex flex-col justify-between h-[120px] cursor-pointer hover:scale-[1.02] transition-all group overflow-hidden shadow-lg"
        >
          {/* Pulsing Green Ambient Background */}
          <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-spotify-green/20 filter blur-xl group-hover:bg-spotify-green/30 transition-all" />
          
          <div className="flex justify-between items-start">
            <div className="w-8 h-8 rounded-full bg-spotify-green flex items-center justify-center text-black">
              <Sparkles size={16} fill="currentColor" />
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md">
              <Play size={12} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
          <div>
            <h3 className="text-white text-xs font-bold font-spotify uppercase tracking-wide">AI DJ</h3>
            <p className="text-[9px] text-spotify-silver mt-0.5 line-clamp-2">Listen to Xavier introduce tracks in real-time voice.</p>
          </div>
        </div>

        {/* Card 2: AI Journey Card */}
        <div 
          onClick={() => setActiveTab('journey')}
          className="relative bg-gradient-to-br from-[#121212] via-[#241738] to-[#451254] border border-neutral-800 rounded-xl p-3 flex flex-col justify-between h-[120px] cursor-pointer hover:scale-[1.02] transition-all group overflow-hidden shadow-lg"
        >
          {/* Pulsing Purple Ambient Background */}
          <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-purple-500/10 filter blur-xl group-hover:bg-purple-500/20 transition-all" />
          
          <div className="flex justify-between items-start">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white">
              <Compass size={16} className="text-white animate-spin-slow" />
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-purple-500 text-white flex items-center justify-center shadow-md">
              <Play size={12} fill="currentColor" className="ml-0.5" />
            </div>
          </div>
          <div>
            <h3 className="text-white text-xs font-bold font-spotify uppercase tracking-wide">AI Journey</h3>
            <p className="text-[9px] text-spotify-silver mt-0.5 line-clamp-2">Build a guided path from Familiar to Hidden Gems.</p>
          </div>
        </div>

      </div>

      {/* Grid: 6 Quick Access Tracks */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        {quickAccessTracks.map(track => (
          <div 
            key={track.id}
            onClick={() => playTrack(track, LIBRARY)}
            className="flex items-center space-x-2 bg-neutral-900/60 hover:bg-neutral-800/80 rounded-md overflow-hidden cursor-pointer transition-all border border-neutral-800/30 group"
          >
            <img 
              src={track.coverUrl} 
              alt={track.title} 
              className="w-12 h-12 object-cover"
            />
            <div className="flex-1 overflow-hidden pr-2 py-1 flex items-center justify-between">
              <div className="overflow-hidden">
                <h4 className="text-[10px] font-bold text-white truncate leading-snug">{track.title}</h4>
                <p className="text-[9px] text-spotify-silver truncate leading-none mt-0.5">{track.artist}</p>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md">
                <Play size={10} fill="currentColor" className="ml-0.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Horizontal Scroll Section: Jump Back In */}
      <div className="mb-6">
        <h2 className="text-sm font-bold text-white mb-3">Jump Back In</h2>
        <div className="flex space-x-4 overflow-x-auto scrollbar-none pb-2 select-none">
          {jumpBackInTracks.map(track => (
            <div 
              key={track.id}
              onClick={() => playTrack(track, LIBRARY)}
              className="flex-shrink-0 w-28 bg-neutral-900/50 p-2.5 rounded-lg border border-neutral-800/40 hover:bg-neutral-800/60 transition-all cursor-pointer group"
            >
              <div className="relative rounded-md overflow-hidden shadow-md mb-2">
                <img 
                  src={track.coverUrl} 
                  alt={track.title}
                  className="w-24 h-24 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-lg hover:scale-105 transition-all">
                    <Play size={14} fill="currentColor" className="ml-0.5" />
                  </div>
                </div>
              </div>
              <h4 className="text-[10px] font-bold text-white truncate">{track.title}</h4>
              <p className="text-[9px] text-spotify-silver truncate mt-0.5">{track.artist}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Horizontal Scroll Section: Recently Played */}
      <div className="mb-4">
        <h2 className="text-sm font-bold text-white mb-3">Recently Played</h2>
        <div className="flex space-x-4 overflow-x-auto scrollbar-none pb-2 select-none">
          {recentlyPlayedTracks.map(track => (
            <div 
              key={track.id}
              onClick={() => playTrack(track, LIBRARY)}
              className="flex-shrink-0 w-28 bg-neutral-900/50 p-2.5 rounded-lg border border-neutral-800/40 hover:bg-neutral-800/60 transition-all cursor-pointer group"
            >
              <div className="relative rounded-md overflow-hidden shadow-md mb-2">
                <img 
                  src={track.coverUrl} 
                  alt={track.title}
                  className="w-24 h-24 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-lg hover:scale-105 transition-all">
                    <Play size={14} fill="currentColor" className="ml-0.5" />
                  </div>
                </div>
              </div>
              <h4 className="text-[10px] font-bold text-white truncate">{track.title}</h4>
              <p className="text-[9px] text-spotify-silver truncate mt-0.5">{track.artist}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
