import React, { useState } from 'react';
import { Play, Pause, SkipForward, SkipBack, Heart, ChevronDown, Repeat, BarChart2 } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { cosineSimilarity } from '../utils/vectorMath';
import { AIDebugger } from './AIDebugger';

export const Player: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    isRepeating,
    likedTrackIds,
    isJourneyActive,
    journeyPath,
    journeyIntent,
    activeJourneyIndex,
    permanentTaste,
    play,
    pause,
    next,
    prev,
    seek,
    toggleLike,
    toggleRepeat
  } = usePlayback();

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showDebugger, setShowDebugger] = useState<boolean>(false);

  if (!currentTrack) return null;

  const isLiked = likedTrackIds.includes(currentTrack.id);

  // Classify current track
  const getTrackLabel = (): { label: string; color: string; desc: string } => {
    if (isJourneyActive) {
      // In Journey Mode, label is determined by the journey step
      if (activeJourneyIndex === 0) {
        return { 
          label: 'Familiar', 
          color: 'bg-rose-500 text-white border-rose-400',
          desc: 'Selected from your top genres and liked history.' 
        };
      } else if (activeJourneyIndex <= 2) {
        return { 
          label: 'Bridge', 
          color: 'bg-purple-600 text-white border-purple-500',
          desc: 'A transitional song connecting your known taste to new areas.' 
        };
      } else if (activeJourneyIndex <= 4) {
        return { 
          label: 'Discovery', 
          color: 'bg-white text-black border-neutral-200',
          desc: 'A completely new song outside your typical playlist.' 
        };
      } else {
        return { 
          label: 'Hidden Gem 💎', 
          color: 'bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 text-black border-amber-300 font-bold',
          desc: 'An undiscovered song with low popularity that matches your temporary taste!' 
        };
      }
    } else {
      // Standard mode: classify by cosine similarity to permanentTaste
      const similarity = cosineSimilarity(permanentTaste, currentTrack.embedding);
      if (similarity >= 0.75) {
        return { 
          label: 'Familiar', 
          color: 'bg-rose-500 text-white border-rose-400',
          desc: 'Matches your core listening profile.' 
        };
      } else if (similarity >= 0.45) {
        return { 
          label: 'Bridge', 
          color: 'bg-purple-600 text-white border-purple-500',
          desc: 'Shares attributes with your favorites.' 
        };
      } else {
        return { 
          label: 'Discovery', 
          color: 'bg-white text-black border-neutral-200',
          desc: 'Uncharted territory for your profile.' 
        };
      }
    }
  };

  const { label, color, desc } = getTrackLabel();

  // Time format helper
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newTime = (clickX / width) * duration;
    seek(newTime);
  };

  return (
    <>
      {/* 1. MINIMIZED BAR */}
      {!isExpanded && (
        <div 
          onClick={() => setIsExpanded(true)}
          className="absolute bottom-[60px] left-2 right-2 bg-neutral-900/95 backdrop-blur-md border border-neutral-800 rounded-xl px-4 py-2.5 flex items-center justify-between z-30 shadow-lg cursor-pointer hover:bg-neutral-800/90 transition-all select-none"
        >
          {/* Track Details */}
          <div className="flex items-center space-x-3 overflow-hidden flex-1 mr-4">
            <img 
              src={currentTrack.coverUrl} 
              alt={currentTrack.title}
              className={`w-10 h-10 rounded-md object-cover ${isPlaying ? 'animate-album-spin' : ''}`}
            />
            <div className="overflow-hidden flex-1">
              <h4 className="text-sm font-semibold text-white truncate leading-tight">{currentTrack.title}</h4>
              <p className="text-xs text-spotify-silver truncate leading-none mt-1">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Badge & Controls */}
          <div className="flex items-center space-x-3">
            <span className={`text-[9px] px-2 py-0.5 rounded-full border border-opacity-30 tracking-wide font-semibold ${color}`}>
              {label}
            </span>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                isPlaying ? pause() : play();
              }}
              className="text-white hover:scale-105 active:scale-95 transition-all"
            >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="text-white hover:scale-105 active:scale-95 transition-all"
            >
              <SkipForward size={18} fill="currentColor" />
            </button>
          </div>

          {/* Tiny Progress Bar at bottom of minimized bar */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-neutral-800 rounded-b-xl overflow-hidden">
            <div 
              className="h-full bg-spotify-green transition-all" 
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* 2. EXPANDED VIEW */}
      {isExpanded && (
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 to-black z-50 flex flex-col p-6 animate-slide-up select-none">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <button onClick={() => setIsExpanded(false)} className="text-white hover:scale-105 transition-all">
              <ChevronDown size={28} />
            </button>
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-wider text-spotify-silver">
                {isJourneyActive ? `${journeyIntent} Journey` : 'Now Playing'}
              </span>
              {isJourneyActive && (
                <div className="text-[11px] text-spotify-green font-semibold">
                  Step {activeJourneyIndex + 1} of {journeyPath.length}
                </div>
              )}
            </div>
            <button 
              onClick={() => setShowDebugger(true)}
              className={`text-white p-2 rounded-full transition-all hover:bg-neutral-800 ${isJourneyActive ? 'text-spotify-green animate-pulse' : 'text-neutral-400'}`}
              title="Show AI Debugger Console"
            >
              <BarChart2 size={22} />
            </button>
          </div>

          {/* Large Spinning Album Art */}
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 shadow-[0_20px_40px_rgba(0,0,0,0.6)] rounded-full border-[8px] border-neutral-900 overflow-hidden bg-neutral-950 flex items-center justify-center">
              {/* Spinning Disc Effect */}
              <div 
                className={`absolute w-full h-full bg-cover rounded-full transition-transform duration-1000 ${
                  isPlaying ? 'animate-album-spin' : 'animate-album-spin animate-album-spin-paused'
                }`}
                style={{ backgroundImage: `url(${currentTrack.coverUrl})` }}
              />
              {/* Center Spindle Hole */}
              <div className="absolute w-12 h-12 bg-black rounded-full border-4 border-neutral-900 shadow-inner z-10 flex items-center justify-center">
                <div className="w-3 h-3 bg-neutral-800 rounded-full" />
              </div>
            </div>
          </div>

          {/* Song Info & Recommendation Card */}
          <div className="space-y-4 mb-4">
            <div className="flex justify-between items-center">
              <div className="overflow-hidden flex-1 mr-4">
                <h2 className="text-xl font-bold text-white truncate">{currentTrack.title}</h2>
                <p className="text-sm text-spotify-silver truncate mt-1">{currentTrack.artist}</p>
              </div>
              <button 
                onClick={() => toggleLike(currentTrack.id)}
                className={`transition-all hover:scale-110 active:scale-95 ${
                  isLiked ? 'text-spotify-green' : 'text-spotify-silver hover:text-white'
                }`}
              >
                <Heart size={24} fill={isLiked ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* AI Recommendation Context Box */}
            <div className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-3 flex items-start space-x-3">
              <div className={`mt-0.5 text-[9px] px-2 py-0.5 rounded-full border border-opacity-30 tracking-wide font-bold uppercase ${color}`}>
                {label}
              </div>
              <p className="text-xs text-spotify-near-white flex-1 leading-relaxed">
                {desc}
              </p>
            </div>
          </div>

          {/* Progress Bar & Timers */}
          <div className="space-y-2 mb-6">
            <div 
              onClick={handleProgressBarClick}
              className="w-full h-1 bg-neutral-800 rounded-full overflow-hidden cursor-pointer hover:h-1.5 transition-all relative group"
            >
              <div 
                className="h-full bg-spotify-green transition-all" 
                style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
              />
              <div 
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${(currentTime / (duration || 1)) * 100}% - 6px)` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-spotify-silver">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-between items-center mb-8 px-4">
            <button 
              onClick={toggleRepeat}
              className={`transition-all hover:scale-105 active:scale-95 ${
                isRepeating ? 'text-spotify-green' : 'text-spotify-silver hover:text-white'
              }`}
              title="Repeat"
            >
              <Repeat size={20} className={isRepeating ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
            </button>

            <div className="flex items-center space-x-6">
              <button 
                onClick={prev}
                className="text-spotify-silver hover:text-white hover:scale-105 active:scale-95 transition-all"
                title="Previous"
              >
                <SkipBack size={28} fill="currentColor" />
              </button>

              <button 
                onClick={isPlaying ? pause : play}
                className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>

              <button 
                onClick={next}
                className="text-spotify-silver hover:text-white hover:scale-105 active:scale-95 transition-all"
                title="Next"
              >
                <SkipForward size={28} fill="currentColor" />
              </button>
            </div>

            <div className="w-5" /> {/* Empty spacing for layout symmetry */}
          </div>
        </div>
      )}

      {/* AIDebugger Panel Overlay */}
      {showDebugger && (
        <AIDebugger isOpen={showDebugger} onClose={() => setShowDebugger(false)} />
      )}
    </>
  );
};
