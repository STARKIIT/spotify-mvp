import React, { useState } from 'react';
import { Play, Pause, SkipForward, SkipBack, Heart, ChevronDown, Repeat, BarChart2, X, Check, Sparkles } from 'lucide-react';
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
    isExploreMode,
    setExploreMode,
    isNoRepeats,
    setNoRepeats,
    permanentTaste,
    playlistName,
    play,
    pause,
    next,
    prev,
    seek,
    toggleLike,
    toggleRepeat,
    rejectTrack,
    acceptTrack
  } = usePlayback();

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showDebugger, setShowDebugger] = useState<boolean>(false);

  if (!currentTrack) return null;

  const isLiked = likedTrackIds.includes(currentTrack.id);

  // Cosine similarity to permanent taste
  const similarity = cosineSimilarity(permanentTaste, currentTrack.embedding);

  // Classify current track
  const getTrackLabel = (): { label: string; color: string; desc: string } => {
    if (isExploreMode) {
      if (similarity >= 0.75) {
        return { 
          label: 'Familiar', 
          color: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
          desc: 'Quarantined matching song from your familiar taste space.' 
        };
      } else if (similarity >= 0.45) {
        return { 
          label: 'Bridge', 
          color: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
          desc: 'A transitional song connecting your known taste to new areas.' 
        };
      } else {
        return { 
          label: 'Discovery', 
          color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
          desc: 'A completely new song outside your typical playlist.' 
        };
      }
    } else {
      if (similarity >= 0.75) {
        return { 
          label: 'Familiar', 
          color: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
          desc: 'Matches your core listening profile.' 
        };
      } else if (similarity >= 0.45) {
        return { 
          label: 'Bridge', 
          color: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
          desc: 'Shares attributes with your favorites.' 
        };
      } else {
        return { 
          label: 'Discovery', 
          color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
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
          className={`absolute bottom-[60px] left-2 right-2 bg-neutral-900/95 backdrop-blur-md border rounded-xl px-4 py-2.5 flex items-center justify-between z-30 shadow-lg cursor-pointer hover:bg-neutral-800/90 transition-all select-none ${
            isExploreMode ? 'border-purple-500/30' : 'border-neutral-800'
          }`}
        >
          {/* Track Details */}
          <div className="flex items-center space-x-3 overflow-hidden flex-1 mr-4 text-left">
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
            <span className={`text-[8px] px-2 py-0.5 rounded-full border border-opacity-35 tracking-wide font-bold uppercase ${color}`}>
              {isExploreMode ? 'Explore' : label}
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
              className={`h-full transition-all ${isExploreMode ? 'bg-purple-500' : 'bg-spotify-green'}`}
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
            <button onClick={() => setIsExpanded(false)} className="text-white hover:scale-105 transition-all flex items-center">
              <ChevronDown size={28} />
            </button>
            
            {/* Explorer Toggle button (Screen 2 mockup) */}
            <button
              onClick={() => setExploreMode(!isExploreMode)}
              className={`text-[8px] font-extrabold uppercase px-2.5 py-1.5 rounded border transition-all flex items-center space-x-1 ${
                isExploreMode
                  ? 'bg-spotify-green text-black border-spotify-green'
                  : 'bg-neutral-950 text-spotify-silver border-neutral-800 hover:border-neutral-600'
              }`}
            >
              <Sparkles size={8} fill={isExploreMode ? "currentColor" : "none"} />
              <span>Explorer</span>
            </button>

            <div className="text-center min-w-0 px-2 flex-1">
              <span className="text-[10px] uppercase tracking-wider text-spotify-silver truncate block">
                {isExploreMode ? 'Explore Sandbox' : 'Now Playing'}
              </span>
              <span className="text-[8px] text-neutral-500 font-bold block truncate mt-0.5">
                {playlistName}
              </span>
            </div>

            {/* No Repeats Toggle (Screen 2 mockup) */}
            <button
              onClick={() => setNoRepeats(!isNoRepeats)}
              className={`text-[8px] font-extrabold uppercase px-2.5 py-1.5 rounded border transition-all mr-2 ${
                isNoRepeats
                  ? 'bg-spotify-green text-black border-spotify-green'
                  : 'bg-neutral-950 text-spotify-silver border-neutral-800 hover:border-neutral-600'
              }`}
            >
              No Repeats
            </button>

            <button 
              onClick={() => setShowDebugger(true)}
              className={`text-white p-2 rounded-full transition-all hover:bg-neutral-800 ${isExploreMode ? 'text-spotify-green animate-pulse' : 'text-neutral-400'}`}
              title="Show AI Debugger Console"
            >
              <BarChart2 size={22} />
            </button>
          </div>

          {/* Large Spinning Album Art */}
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            <div className={`relative w-64 h-64 sm:w-72 sm:h-72 shadow-[0_20px_40px_rgba(0,0,0,0.6)] rounded-full border-[8px] overflow-hidden bg-neutral-950 flex items-center justify-center transition-colors ${
              isExploreMode ? 'border-purple-650' : 'border-neutral-900'
            }`}>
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
            <div className="flex justify-between items-center text-left">
              <div className="overflow-hidden flex-1 mr-4">
                <h2 className="text-xl font-bold text-white truncate">{currentTrack.title}</h2>
                <p className="text-sm text-spotify-silver truncate mt-1">{currentTrack.artist}</p>
              </div>

              {/* Title controls: reject (X) and accept (Check) in explorer mode, or normal heart (Screen 2 mockup) */}
              {isExploreMode ? (
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {/* Reject (X) */}
                  <button
                    onClick={() => rejectTrack(currentTrack)}
                    className="w-9 h-9 rounded-full border border-neutral-850 flex items-center justify-center text-rose-500 hover:text-rose-400 hover:bg-neutral-800/40 hover:scale-105 active:scale-95 transition-all shadow-md"
                    title="Reject (Skip and nudge away)"
                  >
                    <X size={16} />
                  </button>
                  {/* Accept (Check) */}
                  <button
                    onClick={() => acceptTrack(currentTrack)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md ${
                      isLiked 
                        ? 'bg-spotify-green text-black' 
                        : 'bg-neutral-900 text-white border border-neutral-800 hover:border-neutral-600 hover:text-spotify-green'
                    }`}
                    title="Accept (Add to Liked and graduate)"
                  >
                    <Check size={16} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => toggleLike(currentTrack.id)}
                  className={`transition-all hover:scale-110 active:scale-95 flex-shrink-0 ${
                    isLiked ? 'text-spotify-green' : 'text-spotify-silver hover:text-white'
                  }`}
                >
                  <Heart size={24} fill={isLiked ? 'currentColor' : 'none'} />
                </button>
              )}
            </div>

            {/* AI Recommendation Context Box: Highlights in purple if Explore Mode is active */}
            <div className={`border rounded-xl p-3 flex items-start space-x-3 transition-colors ${
              isExploreMode 
                ? 'bg-purple-950/20 border-purple-500/30' 
                : 'bg-neutral-900/60 border-neutral-800'
            }`}>
              <div className={`mt-0.5 text-[8px] px-2 py-0.5 rounded-full border tracking-wide font-bold uppercase ${
                isExploreMode 
                  ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' 
                  : color
              }`}>
                {isExploreMode ? 'Explore Sandbox' : label}
              </div>
              <p className="text-[11px] text-spotify-near-white flex-1 leading-relaxed text-left">
                {isExploreMode 
                  ? `Quarantined suggestion. Cosine similarity: ${(similarity * 100).toFixed(0)}% Match. Track features: ${currentTrack.bpm} BPM, key: ${currentTrack.key}. Accepted tracks graduate to permanent taste.` 
                  : desc
                }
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
                className={`h-full transition-all ${isExploreMode ? 'bg-purple-500' : 'bg-spotify-green'}`}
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
                className={`w-14 h-14 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md ${
                  isExploreMode ? 'bg-purple-500 text-white' : 'bg-white text-black'
                }`}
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
