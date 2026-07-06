import React from 'react';
import { usePlayback } from '../context/PlaybackContext';

interface MobileFrameProps {
  children: React.ReactNode;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({ children }) => {
  const { currentTrack } = usePlayback();

  // Map genres/tracks to ambient glow gradient classes
  const getGlowGradient = () => {
    if (!currentTrack) return 'from-spotify-green/20 to-neutral-900';
    
    switch (currentTrack.genre) {
      case 'Shoegaze':
      case 'Dream Pop':
        return 'from-purple-600/30 via-fuchsia-900/20 to-neutral-950';
      case 'Indie Rock':
        return 'from-red-600/20 via-orange-950/20 to-neutral-950';
      case 'Lofi Chill':
        return 'from-sky-600/25 via-blue-900/15 to-neutral-950';
      case 'Techno':
        return 'from-emerald-600/25 via-teal-900/20 to-neutral-950';
      case 'Ambient':
        return 'from-indigo-600/20 via-slate-900/10 to-neutral-950';
      case 'Jazz':
        return 'from-amber-600/20 via-yellow-950/15 to-neutral-950';
      case 'Hip Hop':
        return 'from-yellow-600/20 via-neutral-900/10 to-neutral-950';
      default:
        return 'from-spotify-green/20 to-neutral-900';
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#070707] transition-all duration-1000 relative overflow-hidden p-0 sm:p-6">
      
      {/* Immersive Background Glow - Only visible on desktop */}
      <div 
        className={`absolute inset-0 bg-gradient-to-tr ${getGlowGradient()} filter blur-3xl opacity-60 scale-110 pointer-events-none transition-all duration-1000 hidden sm:block`} 
      />

      {/* Main Container: emulates phone on desktop, full screen on mobile */}
      <div className="relative w-full h-screen sm:w-[390px] sm:h-[844px] sm:rounded-[48px] bg-black sm:border-[8px] sm:border-neutral-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col sm:ring-1 sm:ring-neutral-700/50">
        
        {/* Mobile Status Bar - Only visible inside desktop shell */}
        <div className="hidden sm:flex justify-between items-center px-6 pt-3 pb-2 text-[11px] font-semibold text-neutral-400 select-none bg-neutral-950/80 backdrop-blur-md z-50">
          <span>12:45</span>
          {/* Mock Notch (Dynamic Island) */}
          <div className="w-[100px] h-[22px] bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2 border border-neutral-800/30 flex items-center justify-center">
            {currentTrack && (
              <span className="w-1.5 h-1.5 rounded-full bg-spotify-green animate-pulse absolute right-3" />
            )}
          </div>
          <div className="flex items-center space-x-1">
            {/* Battery, Wifi icons */}
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c3.9 3.51 10.02 3.22 13.56-.65 3.39-3.71 3.2-9.42-.43-12.89L16.2 7.14C17.31 8.52 18 10.18 18 12c0 3.31-2.69 6-6 6s-6-2.69-6-6 2.69-6 6-6c1.66 0 3.17.67 4.28 1.76L17.7 6.3C16.21 4.27 13.79 3 12 3zm0 4c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0 2c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z"/>
            </svg>
            <div className="w-5 h-2.5 border border-neutral-500 rounded-sm p-0.5 flex items-center">
              <div className="h-full w-3/4 bg-neutral-400 rounded-2xs" />
            </div>
          </div>
        </div>

        {/* Content Viewport */}
        <div className="flex-1 flex flex-col min-h-0 bg-gradient-to-b from-neutral-900 to-black select-none relative">
          {children}
        </div>

        {/* Home Indicator Bar - Only visible inside desktop shell */}
        <div className="hidden sm:block h-[18px] bg-black relative z-50">
          <div className="w-[120px] h-[4px] bg-neutral-600 rounded-full absolute bottom-1.5 left-1/2 -translate-x-1/2" />
        </div>

      </div>
    </div>
  );
};
