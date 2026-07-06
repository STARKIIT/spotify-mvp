import React, { useState, useEffect } from 'react';
import { Sparkles, Compass, Play, CheckCircle2, Ban, Check } from 'lucide-react';
import { usePlayback, JourneyIntent } from '../context/PlaybackContext';
import { generateJourneyOverview } from '../services/gemini';
import confetti from 'canvas-confetti';

export const AIJourney: React.FC = () => {
  const {
    isJourneyActive,
    journeyPath,
    journeyIntent,
    activeJourneyIndex,
    temporaryTaste,
    startJourney,
    endJourney,
    mergeTaste,
    playTrack
  } = usePlayback();

  // Configuration States
  const [selectedIntent, setSelectedIntent] = useState<JourneyIntent>('Focus');
  const [exploration, setExploration] = useState<number>(0.5);
  const [freshOnly, setFreshOnly] = useState<boolean>(true);
  
  // Active Journey States
  const [journeyOverview, setJourneyOverview] = useState<string>('Creating your path...');
  const [isOverviewLoading, setIsOverviewLoading] = useState<boolean>(false);
  const [hasMerged, setHasMerged] = useState<boolean>(false);

  // Intent metadata
  const intents: { name: JourneyIntent; emoji: string; desc: string; color: string }[] = [
    { name: 'Focus', emoji: '🧘', desc: 'Chill lofi & ambient tracks to concentrate.', color: 'from-[#1a2c3a] to-[#0a1b29]' },
    { name: 'Workout', emoji: '⚡', desc: 'High energy techno & rock beats to push limits.', color: 'from-[#3a1d1a] to-[#240c0a]' },
    { name: 'Relax', emoji: '🌊', desc: 'Melancholy shoegaze & acoustic to unwind.', color: 'from-[#172e29] to-[#081f1a]' },
    { name: 'Adventure', emoji: '🚀', desc: 'Wild transitions and multi-genre explorations.', color: 'from-[#2e173e] to-[#1c082b]' },
    { name: 'Surprise Me', emoji: '🎲', desc: 'A randomized path through different tempos.', color: 'from-[#3e2e17] to-[#2b1b08]' }
  ];

  // Fetch Journey Overview when a new journey starts
  useEffect(() => {
    if (isJourneyActive && journeyPath.length > 0) {
      const getOverview = async () => {
        setIsOverviewLoading(true);
        setHasMerged(false);
        try {
          const overviewText = await generateJourneyOverview(journeyIntent || 'Discovery', journeyPath);
          setJourneyOverview(overviewText);
        } catch (err) {
          console.error("Overview generation failed", err);
        } finally {
          setIsOverviewLoading(false);
        }
      };
      getOverview();
    }
  }, [isJourneyActive, journeyPath]);

  const handleStart = () => {
    startJourney(selectedIntent, exploration, freshOnly);
  };

  const handleMerge = () => {
    mergeTaste();
    setHasMerged(true);
    // Trigger premium confetti animation!
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#1ed760', '#1db954', '#ffffff']
    });
  };

  // Helper: Classification for badges
  const getNodeLabel = (index: number) => {
    if (index === 0) return { name: 'Familiar 🟥', style: 'border-rose-500 text-rose-400 bg-rose-950/20' };
    if (index <= 2) return { name: 'Bridge 🟣', style: 'border-purple-500 text-purple-400 bg-purple-950/20' };
    if (index <= 4) return { name: 'Discovery ⚪', style: 'border-neutral-500 text-neutral-300 bg-neutral-900/40' };
    return { name: 'Hidden Gem 💎', style: 'border-amber-500 text-amber-400 bg-amber-950/30 font-bold' };
  };

  const featureNames = ['Acoustic', 'Energy', 'Valence', 'Tempo', 'Electronica'];

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 scrollbar-none font-spotify select-none">
      
      {/* HEADER */}
      <div className="flex items-center space-x-2.5 mb-6 mt-4">
        <Compass size={24} className={isJourneyActive ? 'text-spotify-green animate-pulse' : 'text-spotify-silver'} />
        <h1 className="text-xl font-bold text-white">AI Journey</h1>
      </div>

      {/* --- SCREEN A: JOURNEY CONFIGURATION --- */}
      {!isJourneyActive ? (
        <div className="space-y-6 animate-slide-left">
          
          {/* Intent Grid Picker */}
          <div className="space-y-2.5">
            <label className="text-[10px] uppercase font-bold text-spotify-silver tracking-wider">Select Intent</label>
            <div className="space-y-2">
              {intents.map(intent => (
                <div 
                  key={intent.name}
                  onClick={() => setSelectedIntent(intent.name)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${
                    selectedIntent === intent.name 
                      ? 'bg-gradient-to-r ' + intent.color + ' border-spotify-green/50 shadow-md scale-[1.01]' 
                      : 'bg-neutral-900/60 border-neutral-800/80 hover:bg-neutral-800/40'
                  }`}
                >
                  <div className="flex items-center space-x-3.5">
                    <span className="text-2xl">{intent.emoji}</span>
                    <div className="text-left">
                      <h4 className="text-xs font-bold text-white leading-tight">{intent.name}</h4>
                      <p className="text-[10px] text-spotify-silver mt-0.5 leading-snug">{intent.desc}</p>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                    selectedIntent === intent.name ? 'border-spotify-green bg-spotify-green text-black' : 'border-neutral-600'
                  }`}>
                    {selectedIntent === intent.name && <Check size={10} strokeWidth={3} />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Exploration Slider */}
          <div className="space-y-3 bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <div className="flex justify-between items-center text-[10px] uppercase font-bold text-spotify-silver tracking-wider">
              <span>Exploration strength</span>
              <span className="text-spotify-green">
                {exploration < 0.33 ? 'Safe' : exploration < 0.66 ? 'Balanced' : 'Wild'}
              </span>
            </div>
            
            <input 
              type="range" 
              min="0.1" 
              max="1.0" 
              step="0.1" 
              value={exploration}
              onChange={(e) => setExploration(parseFloat(e.target.value))}
              className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-spotify-green"
            />
            
            <div className="flex justify-between text-[9px] text-neutral-500 font-semibold px-0.5">
              <span>Familiar</span>
              <span>Bridges</span>
              <span>Deep Discovery</span>
            </div>
          </div>

          {/* Fresh Journey Checkbox */}
          <div className="flex items-center justify-between bg-neutral-900/60 border border-neutral-800/60 rounded-xl p-3.5">
            <div className="text-left">
              <h4 className="text-xs font-bold text-white leading-tight">Fresh Journey</h4>
              <p className="text-[9px] text-spotify-silver mt-0.5">Exclude recently played tracks from recommendations.</p>
            </div>
            <button 
              onClick={() => setFreshOnly(!freshOnly)}
              className={`w-10 h-6 rounded-full p-0.5 transition-all duration-300 ${
                freshOnly ? 'bg-spotify-green' : 'bg-neutral-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-all shadow-md ${
                freshOnly ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Generate Button */}
          <button 
            onClick={handleStart}
            className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black font-bold text-xs uppercase tracking-wider py-3.5 rounded-full flex items-center justify-center space-x-2 hover:scale-[1.01] active:scale-95 transition-all shadow-md mt-4"
          >
            <Compass size={16} className="animate-spin-slow" />
            <span>Generate Journey Map</span>
          </button>

        </div>
      ) : (
        // --- SCREEN B: ACTIVE JOURNEY VIEW ---
        <div className="space-y-6 animate-slide-left">
          
          {/* Overview text from Gemini */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <h4 className="text-[9px] font-bold text-spotify-green uppercase tracking-widest mb-1.5 flex items-center">
              <Sparkles size={12} className="mr-1 text-spotify-green" fill="currentColor" />
              Journey Blueprint
            </h4>
            {isOverviewLoading ? (
              <div className="h-10 flex items-center text-neutral-500 text-xs italic animate-pulse">
                Analyzing vector spaces and drafting description...
              </div>
            ) : (
              <p className="text-xs text-white leading-relaxed italic">
                "{journeyOverview}"
              </p>
            )}
          </div>

          {/* Interactive Subway Path Map */}
          <div className="relative pl-6 py-2 select-none">
            {/* Subway Route Line background */}
            <div className="absolute left-[33px] top-4 bottom-4 w-1 bg-gradient-to-b from-rose-500 via-purple-600 to-amber-500 rounded-full" />
            
            {/* Active Glow line */}
            <div 
              className="absolute left-[33px] top-4 w-1 bg-spotify-green rounded-full transition-all duration-1000"
              style={{ height: `calc(${activeJourneyIndex / (journeyPath.length - 1 || 1) * 100}% - 4px)` }}
            />

            {/* Path Nodes */}
            <div className="space-y-5">
              {journeyPath.map((track, idx) => {
                const isPlayed = idx < activeJourneyIndex;
                const isCurrent = idx === activeJourneyIndex;
                const isLocked = idx > activeJourneyIndex;
                const { name: labelName, style: labelStyle } = getNodeLabel(idx);

                return (
                  <div 
                    key={track.id}
                    onClick={() => playTrack(track)}
                    className={`flex items-center space-x-4 relative cursor-pointer group ${
                      isCurrent ? 'scale-[1.01]' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    
                    {/* Circle Node Indicator */}
                    <div className="relative z-10 flex-shrink-0">
                      {isPlayed ? (
                        <div className="w-6 h-6 rounded-full bg-spotify-green flex items-center justify-center border border-neutral-950 shadow-md">
                          <CheckCircle2 size={16} fill="black" className="text-black" />
                        </div>
                      ) : isCurrent ? (
                        <div className="w-6 h-6 rounded-full bg-spotify-green flex items-center justify-center border-4 border-black ring-2 ring-spotify-green shadow-md animate-pulse">
                          <Play size={10} fill="black" className="text-black ml-0.5" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-neutral-900 border-2 border-neutral-600 flex items-center justify-center border-opacity-65 shadow-md">
                          <span className="text-[9px] font-bold text-neutral-400">{idx + 1}</span>
                        </div>
                      )}
                    </div>

                    {/* Track info card */}
                    <div className={`flex-1 flex items-center justify-between p-2 rounded-lg border transition-all ${
                      isCurrent 
                        ? 'bg-neutral-900 border-spotify-green/40 shadow-md' 
                        : isPlayed 
                        ? 'bg-neutral-900/30 border-neutral-800/40' 
                        : 'bg-neutral-950/20 border-neutral-900'
                    }`}>
                      <div className="flex items-center space-x-2.5 overflow-hidden">
                        <img 
                          src={track.coverUrl} 
                          alt={track.title} 
                          className={`w-9 h-9 object-cover rounded ${isLocked ? 'grayscale opacity-40' : ''}`}
                        />
                        <div className="text-left overflow-hidden">
                          <h4 className={`text-[10px] font-bold truncate leading-tight ${isCurrent ? 'text-spotify-green' : 'text-white'}`}>
                            {track.title}
                          </h4>
                          <p className="text-[9px] text-spotify-silver truncate leading-none mt-0.5">
                            {track.artist}
                          </p>
                        </div>
                      </div>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border border-opacity-20 uppercase tracking-wide flex-shrink-0 ${labelStyle}`}>
                        {labelName}
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          {/* Session Profile (Temporary taste display) */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <h4 className="text-[10px] font-bold text-white uppercase tracking-wider mb-3">Temporary Taste Shift</h4>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {temporaryTaste.map((val, idx) => (
                <div key={idx} className="space-y-1">
                  <span className="text-[8px] text-spotify-silver font-bold uppercase block">{featureNames[idx]}</span>
                  <div className="w-full h-12 bg-neutral-950 rounded relative flex flex-col justify-end overflow-hidden border border-neutral-800">
                    <div 
                      className="bg-spotify-green w-full transition-all duration-500 rounded-t"
                      style={{ height: `${val * 100}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-spotify-green font-bold block">{val.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Control Actions (Merge and End) */}
          <div className="space-y-2 select-none">
            <button 
              onClick={handleMerge}
              disabled={hasMerged}
              className={`w-full py-3.5 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-md transition-all ${
                hasMerged 
                  ? 'bg-neutral-800 text-neutral-500 border border-neutral-700/30' 
                  : 'bg-spotify-green hover:bg-spotify-green-hover text-black hover:scale-[1.01] active:scale-95'
              }`}
            >
              {hasMerged ? (
                <>
                  <Check size={14} strokeWidth={3} />
                  <span>Taste Merged Successfully</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} fill="currentColor" />
                  <span>Merge Taste Profile</span>
                </>
              )}
            </button>
            
            <button 
              onClick={endJourney}
              className="w-full bg-neutral-900 border border-neutral-800 text-rose-400 hover:text-rose-300 py-3 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-neutral-800/80 transition-all flex items-center justify-center space-x-1.5"
            >
              <Ban size={14} />
              <span>End AI Journey</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
