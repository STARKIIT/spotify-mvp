import React, { useState } from 'react';
import { Sparkles, Plus, Play, Trash2, RefreshCw, Music } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { LIBRARY, Track } from '../db/library';
import { cosineSimilarity } from '../utils/vectorMath';
import confetti from 'canvas-confetti';

export const CreatePlaylist: React.FC = () => {
  const {
    isExploreMode,
    setExploreMode,
    isNoRepeats,
    setNoRepeats,
    temporaryTaste,
    playlistTracks,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    playlistName,
    setPlaylistName,
    playTrack
  } = usePlayback();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(playlistName);

  // Calculate total duration in minutes
  const totalDurationMin = Math.round(
    playlistTracks.reduce((acc, curr) => acc + curr.duration, 0) / 60
  );

  // Generate recommendations based on the temporary taste profile
  const getRecommendations = (): Track[] => {
    // Exclude tracks already in the playlist
    const playlistIds = playlistTracks.map(t => t.id);
    let candidates = LIBRARY.filter(t => !playlistIds.includes(t.id));

    // Sort by cosine similarity to temporaryTaste
    const scored = candidates.map(track => {
      const sim = cosineSimilarity(temporaryTaste, track.embedding);
      return { track, sim };
    }).sort((a, b) => b.sim - a.sim);

    // Take top 5
    return scored.slice(0, 5).map(s => s.track);
  };

  const recommendations = getRecommendations();

  const handleSaveTitle = () => {
    if (tempTitle.trim()) {
      setPlaylistName(tempTitle.trim());
    }
    setIsEditingTitle(false);
  };

  const handleAddTrack = (track: Track) => {
    addTrackToPlaylist(track);
    // Shoot confetti for a nice touch!
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#1ed760', '#a855f7', '#ffffff']
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-[#1c1c1c] to-spotify-dark p-6 overflow-y-auto scrollbar-thin select-none">
      
      {/* Top Header Navigation */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-3 text-white">
          <Music size={20} className="text-spotify-green animate-pulse" />
          <span className="font-bold text-sm tracking-wide uppercase">Playlist Mixer</span>
        </div>

        {/* Toggles */}
        <div className="flex space-x-2">
          {/* No Repeats Button */}
          <button
            onClick={() => setNoRepeats(!isNoRepeats)}
            className={`text-[8px] font-extrabold uppercase px-2.5 py-1.5 rounded border transition-all ${
              isNoRepeats
                ? 'bg-spotify-green text-black border-spotify-green'
                : 'bg-neutral-900 text-spotify-silver border-neutral-800 hover:border-neutral-600'
            }`}
          >
            No Repeats
          </button>

          {/* Explorer Button */}
          <button
            onClick={() => setExploreMode(!isExploreMode)}
            className={`text-[8px] font-extrabold uppercase px-2.5 py-1.5 rounded border transition-all flex items-center space-x-1 ${
              isExploreMode
                ? 'bg-spotify-green text-black border-spotify-green'
                : 'bg-neutral-900 text-spotify-silver border-neutral-800 hover:border-neutral-600'
            }`}
          >
            <Sparkles size={8} />
            <span>Explorer</span>
          </button>
        </div>
      </div>

      {/* Playlist Meta Header */}
      <div className="flex items-center space-x-4 bg-neutral-900/40 p-4 rounded-2xl border border-neutral-800/40 mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-neutral-800 to-neutral-950 border border-neutral-850 rounded-xl flex items-center justify-center shadow-lg relative group">
          <Music size={28} className="text-neutral-500 group-hover:text-spotify-green transition-colors" />
          {isExploreMode && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-spotify-green flex items-center justify-center border border-neutral-900">
              <Sparkles size={8} className="text-black" />
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {isEditingTitle ? (
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={tempTitle}
                onChange={e => setTempTitle(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={e => e.key === 'Enter' && handleSaveTitle()}
                className="bg-neutral-950 text-xs font-bold text-white px-2 py-1 rounded border border-neutral-800 focus:outline-none focus:border-spotify-green max-w-[120px]"
                autoFocus
              />
              <button onClick={handleSaveTitle} className="text-[10px] text-spotify-green font-bold">Save</button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-extrabold text-white truncate max-w-[150px]">{playlistName}</h2>
              <button
                onClick={() => {
                  setTempTitle(playlistName);
                  setIsEditingTitle(true);
                }}
                className="text-[10px] text-spotify-green hover:underline font-semibold"
              >
                Change
              </button>
            </div>
          )}
          <p className="text-[10px] text-spotify-silver mt-1">Mixed by Likhit</p>
          <p className="text-[9px] text-neutral-500 font-bold mt-1.5 uppercase tracking-wider">
            {playlistTracks.length} tracks • {totalDurationMin} min
          </p>
        </div>
      </div>

      {/* Tracks in current playlist */}
      <div className="flex-1 min-h-0 flex flex-col mb-6">
        <h3 className="text-xs font-bold text-white mb-3 uppercase tracking-wider flex items-center">
          <span>Tracks in Playlist</span>
          <span className="ml-1.5 px-1.5 py-0.5 bg-neutral-800 text-[8px] text-spotify-silver rounded-full font-bold">
            {playlistTracks.length}
          </span>
        </h3>

        <div className="flex-1 bg-neutral-900/10 border border-neutral-900 rounded-2xl p-3 overflow-y-auto scrollbar-none space-y-2.5 min-h-[140px] max-h-[220px]">
          {playlistTracks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-neutral-500 py-10">
              <Plus size={20} className="text-neutral-600 mb-2 animate-bounce" />
              <p className="text-[10px] leading-relaxed max-w-[180px]">
                Your playlist is empty. Tap <span className="text-spotify-green font-semibold">+ Add</span> on the recommendations below to build it!
              </p>
            </div>
          ) : (
            playlistTracks.map((track, index) => (
              <div
                key={track.id}
                className="flex items-center space-x-3 bg-neutral-900/30 border border-neutral-850/20 p-2.5 rounded-xl hover:bg-neutral-800/40 transition-all group"
              >
                <span className="text-[10px] text-neutral-500 w-4 text-center font-bold">{index + 1}</span>
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  className="w-9 h-9 object-cover rounded-md"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-white truncate leading-tight">{track.title}</h4>
                  <p className="text-[9px] text-spotify-silver truncate leading-none mt-1">{track.artist}</p>
                </div>
                {/* Technical stats */}
                <div className="text-[9px] text-neutral-500 text-right pr-2 select-none">
                  <div>{track.bpm} BPM</div>
                  <div className="text-spotify-green mt-0.5">{track.key}</div>
                </div>
                {/* Trash icon */}
                <button
                  onClick={() => removeTrackFromPlaylist(track.id)}
                  className="opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-400 p-1.5 rounded transition-opacity"
                  title="Remove from playlist"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recommendations Box */}
      <div className="flex-shrink-0">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
            <span>Recommended Songs</span>
            {isExploreMode && (
              <span className="ml-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                Quarantined
              </span>
            )}
          </h3>
          <span className="text-[9px] text-spotify-green font-bold flex items-center space-x-1 cursor-pointer">
            <RefreshCw size={8} />
            <span>Shuffle</span>
          </span>
        </div>

        <div className="space-y-2.5">
          {recommendations.map(track => {
            return (
              <div
                key={track.id}
                className={`flex items-center space-x-3 p-2.5 rounded-xl transition-all group cursor-pointer ${
                  isExploreMode
                    ? 'bg-purple-900/10 border border-purple-900/20 hover:bg-purple-900/20'
                    : 'bg-neutral-900/20 border border-neutral-800/20 hover:bg-neutral-800/40'
                }`}
              >
                <div className="relative">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-10 h-10 object-cover rounded-md"
                  />
                  <button
                    onClick={() => playTrack(track)}
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-md transition-opacity"
                  >
                    <Play size={12} fill="white" className="text-white" />
                  </button>
                </div>
                
                <div className="flex-1 min-w-0 text-left">
                  <h4 className="text-xs font-bold text-white truncate leading-tight group-hover:text-spotify-green transition-colors">
                    {track.title}
                  </h4>
                  <p className="text-[9px] text-spotify-silver truncate leading-none mt-1">
                    {track.artist}
                  </p>
                </div>

                {/* Technical Parameters */}
                <div className="text-[9px] text-neutral-500 text-right pr-2">
                  <div>{track.bpm} BPM</div>
                  <div className="text-spotify-green mt-0.5">{track.key}</div>
                </div>

                {/* Add button */}
                <button
                  onClick={() => handleAddTrack(track)}
                  className={`w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-all ${
                    isExploreMode 
                      ? 'bg-purple-500 text-white hover:bg-purple-400' 
                      : 'bg-spotify-green text-black hover:bg-spotify-green-hover'
                  }`}
                  title="Add to playlist"
                >
                  <Plus size={12} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
