import React from 'react';
import { Terminal, TrendingUp, X } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { cosineSimilarity } from '../utils/vectorMath';
import { LIBRARY } from '../db/library';

interface AIDebuggerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIDebugger: React.FC<AIDebuggerProps> = ({ isOpen, onClose }) => {
  const {
    isExploreMode,
    temporaryTaste,
    permanentTaste,
    tasteLog,
    mergeTaste,
    currentTrack
  } = usePlayback();

  if (!isOpen) return null;

  const featureNames = ['Acousticness 🎻', 'Energy ⚡', 'Valence ☀️', 'Tempo ⏱️', 'Electronica 🎛️'];

  // Helper to get similarity scores of library tracks relative to current active taste
  const activeTaste = isExploreMode ? temporaryTaste : permanentTaste;
  const topRecommendations = [...LIBRARY]
    .map(track => ({
      track,
      similarity: cosineSimilarity(activeTaste, track.embedding)
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5);

  return (
    <div className="absolute inset-0 bg-black/95 z-55 flex flex-col p-6 font-mono text-xs select-text">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-neutral-800 pb-3 mb-4 select-none">
        <div className="flex items-center space-x-2 text-spotify-green">
          <Terminal size={18} />
          <span className="font-bold tracking-wider text-sm">RL RECOMMENDER CONSOLE</span>
        </div>
        <button onClick={onClose} className="text-neutral-400 hover:text-white p-1">
          <X size={20} />
        </button>
      </div>

      {/* Vectors Display (Progress bars) */}
      <div className="space-y-4 mb-4 select-none">
        <h3 className="text-white text-xs font-semibold uppercase tracking-wider flex items-center">
          <TrendingUp className="mr-1.5 text-spotify-green" size={14} />
          Vector Embeddings (5D Taste Profile)
        </h3>
        
        <div className="grid grid-cols-2 gap-4 bg-neutral-900 border border-neutral-800 rounded-xl p-3">
          {/* Permanent Taste */}
          <div className="text-left">
            <h4 className="text-[10px] text-spotify-silver uppercase mb-2 font-bold">Permanent Taste</h4>
            <div className="space-y-2">
              {permanentTaste.map((val, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex justify-between text-[9px] text-neutral-400">
                    <span>{featureNames[idx]}</span>
                    <span>{val.toFixed(2)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-spotify-silver transition-all duration-500" 
                      style={{ width: `${val * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Temporary Taste (Active Session) */}
          <div className="text-left">
            <h4 className="text-[10px] text-spotify-green uppercase mb-2 font-bold flex items-center justify-between">
              <span>Session Taste (RL)</span>
              {isExploreMode && <span className="animate-pulse text-[8px] px-1.5 py-0.5 rounded bg-spotify-green/20 text-spotify-green border border-spotify-green/30">Active</span>}
            </h4>
            <div className="space-y-2">
              {temporaryTaste.map((val, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex justify-between text-[9px] text-neutral-300">
                    <span>{featureNames[idx]}</span>
                    <span>{val.toFixed(2)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${isExploreMode ? 'bg-spotify-green' : 'bg-spotify-silver'}`} 
                      style={{ width: `${val * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Promotion Action */}
        {isExploreMode && (
          <div className="flex justify-between items-center bg-spotify-green/10 border border-spotify-green/20 rounded-lg p-2.5 text-left">
            <span className="text-[9px] text-neutral-350 mr-2">Graduate temporary session taste weights to your permanent profile:</span>
            <button 
              onClick={() => {
                mergeTaste();
              }}
              className="px-2 py-1 rounded bg-spotify-green hover:bg-spotify-green-hover text-black font-semibold text-[10px] uppercase select-none transition-all flex-shrink-0"
            >
              Merge Taste
            </button>
          </div>
        )}
      </div>

      {/* Top 5 Recommendation Candidates */}
      <div className="mb-4 select-none">
        <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-2">
          Current Top Recommendations (Cosine Sim)
        </h3>
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 text-neutral-400 text-[9px] uppercase bg-neutral-950">
                <th className="px-3 py-1.5">Track</th>
                <th className="px-3 py-1.5">Genre</th>
                <th className="px-3 py-1.5 text-right">Similarity Score</th>
              </tr>
            </thead>
            <tbody>
              {topRecommendations.map(({ track, similarity }, i) => (
                <tr 
                  key={track.id} 
                  className={`border-b border-neutral-800/50 hover:bg-neutral-800/30 ${
                    currentTrack?.id === track.id ? 'bg-spotify-green/5 text-spotify-green font-bold' : 'text-neutral-300'
                  }`}
                >
                  <td className="px-3 py-1.5 truncate max-w-[120px]">
                    {i+1}. {track.title}
                  </td>
                  <td className="px-3 py-1.5 text-[9px] text-neutral-400">{track.genre}</td>
                  <td className="px-3 py-1.5 text-right font-semibold">
                    {(similarity * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live RL Signal Logs */}
      <div className="flex-1 flex flex-col min-h-0 select-text">
        <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-2">
          Reinforcement Learning Log Console
        </h3>
        <div className="flex-1 bg-black border border-neutral-800 rounded-xl p-3 overflow-y-auto text-[10px] text-emerald-400 space-y-1.5 scrollbar-thin text-left">
          {tasteLog.length === 0 ? (
            <span className="text-neutral-600 font-semibold">No signals recorded yet. Play/skip tracks to trigger RL rewards.</span>
          ) : (
            tasteLog.map((log, index) => (
              <div 
                key={index} 
                className={`whitespace-pre-wrap leading-relaxed ${
                  log.includes('Rejected') || log.includes('early') ? 'text-rose-400 font-semibold' : 
                  log.includes('Complete') || log.includes('Accepted') ? 'text-emerald-400 font-semibold' : 
                  log.includes('Replayed') ? 'text-purple-400 font-semibold' : 'text-neutral-400'
                }`}
              >
                {log}
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
