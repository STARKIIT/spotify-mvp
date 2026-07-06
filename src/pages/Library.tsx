import React, { useState } from 'react';
import { Heart, ArrowLeft, Play, Sparkles, Plus, X, Loader } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { LIBRARY, Track } from '../db/library';
import { generateAIPlaylist } from '../services/gemini';

export interface AIPlaylist {
  id: string;
  name: string;
  description: string;
  tracks: Track[];
  coverUrl: string;
  createdAt: string;
}

interface LibraryProps {
  aiPlaylists: AIPlaylist[];
  onAddAIPlaylist: (playlist: AIPlaylist) => void;
}

export const Library: React.FC<LibraryProps> = ({ aiPlaylists, onAddAIPlaylist }) => {
  const { likedTrackIds, playTrack, discoveryHistory } = usePlayback();
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [activePill, setActivePill] = useState<'playlists' | 'history'>('playlists');
  
  // Playlist Generation States
  const [showPromptModal, setShowPromptModal] = useState<boolean>(false);
  const [promptText, setPromptText] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedPlaylist, setGeneratedPlaylist] = useState<{ name: string; description: string; tracks: Track[] } | null>(null);

  // Get Liked tracks
  const likedTracks = LIBRARY.filter(t => likedTrackIds.includes(t.id));

  // Pre-configured basic playlists
  const staticPlaylists = [
    {
      id: 'static-1',
      name: 'Chill Shoegaze Mix',
      description: 'Slow chords and dream distortion.',
      tracks: LIBRARY.filter(t => t.genre === 'Shoegaze' || t.genre === 'Dream Pop'),
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
      creator: 'Spotify'
    },
    {
      id: 'static-2',
      name: 'Focus Instrumental',
      description: 'Clean acoustic and ambient soundscapes.',
      tracks: LIBRARY.filter(t => t.genre === 'Ambient' || t.genre === 'Jazz'),
      coverUrl: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=300&q=80',
      creator: 'Spotify'
    }
  ];

  // Combine static and AI playlists
  const allPlaylists = [
    ...staticPlaylists.map(p => ({ ...p, type: 'standard' })),
    ...aiPlaylists.map(p => ({ ...p, type: 'ai', creator: 'AI Playlist Generator' }))
  ];

  // Track list detail view helper
  const getSelectedPlaylistDetails = () => {
    if (selectedPlaylistId === 'liked') {
      return {
        name: 'Liked Songs',
        description: 'Your personal collection of favorites.',
        tracks: likedTracks,
        coverElement: (
          <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-900 flex items-center justify-center shadow-lg">
            <Heart size={36} fill="white" className="text-white" />
          </div>
        )
      };
    }

    const playlist = allPlaylists.find(p => p.id === selectedPlaylistId);
    if (playlist) {
      return {
        name: playlist.name,
        description: playlist.description,
        tracks: playlist.tracks,
        coverElement: (
          <img 
            src={playlist.coverUrl} 
            alt={playlist.name}
            className="w-24 h-24 object-cover rounded-lg shadow-lg border border-neutral-800"
          />
        )
      };
    }

    return null;
  };

  const playlistDetails = getSelectedPlaylistDetails();

  const handleGeneratePlaylist = async () => {
    if (!promptText.trim()) return;
    setIsGenerating(true);
    setGeneratedPlaylist(null);

    try {
      const playlist = await generateAIPlaylist(promptText, LIBRARY);
      setGeneratedPlaylist(playlist);
    } catch (err) {
      console.error("Failed to generate AI playlist.", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSavePlaylist = () => {
    if (!generatedPlaylist) return;

    // Determine coverUrl based on selected tracks or a nice default gradient
    const coverUrl = generatedPlaylist.tracks[0]?.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80';

    const newPlaylist: AIPlaylist = {
      id: `ai-${Date.now()}`,
      name: generatedPlaylist.name,
      description: generatedPlaylist.description,
      tracks: generatedPlaylist.tracks,
      coverUrl,
      createdAt: new Date().toLocaleDateString()
    };

    onAddAIPlaylist(newPlaylist);
    
    // Cleanup & navigate to the new playlist directly!
    setShowPromptModal(false);
    setPromptText('');
    setGeneratedPlaylist(null);
    setSelectedPlaylistId(newPlaylist.id);
  };

  const handleTagClick = (tag: string) => {
    setPromptText(tag);
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 scrollbar-none select-none relative">
      
      {/* 1. PLAYLIST DETAIL VIEW */}
      {playlistDetails ? (
        <div className="animate-slide-left mt-2">
          {/* Back button */}
          <button 
            onClick={() => setSelectedPlaylistId(null)}
            className="flex items-center space-x-2 text-spotify-silver hover:text-white mb-5 text-xs font-semibold"
          >
            <ArrowLeft size={16} />
            <span>Back to Library</span>
          </button>

          {/* Playlist Info Header */}
          <div className="flex items-center space-x-4 mb-6">
            {playlistDetails.coverElement}
            <div className="overflow-hidden flex-1">
              <h2 className="text-lg font-bold text-white leading-tight">{playlistDetails.name}</h2>
              <p className="text-[11px] text-spotify-silver mt-1.5 line-clamp-2 leading-relaxed">{playlistDetails.description}</p>
              <p className="text-[10px] text-spotify-green font-bold mt-2 uppercase tracking-wide">
                {playlistDetails.tracks.length} Tracks
              </p>
            </div>
          </div>

          {/* Play Playlist Floating Action Button */}
          {playlistDetails.tracks.length > 0 && (
            <button 
              onClick={() => playTrack(playlistDetails.tracks[0], playlistDetails.tracks)}
              className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3 rounded-full font-bold text-xs uppercase tracking-wider mb-6 flex items-center justify-center space-x-2 shadow-md hover:scale-[1.01] active:scale-95 transition-all"
            >
              <Play size={14} fill="currentColor" />
              <span>Play Playlist</span>
            </button>
          )}

          {/* Tracks List */}
          <div className="space-y-3">
            {playlistDetails.tracks.length === 0 ? (
              <p className="text-xs text-neutral-500 py-10 text-center">No tracks in this playlist yet.</p>
            ) : (
              playlistDetails.tracks.map((track, index) => (
                <div 
                  key={track.id}
                  onClick={() => playTrack(track, playlistDetails.tracks)}
                  className="flex items-center space-x-3 bg-neutral-900/30 hover:bg-neutral-800/50 p-2 rounded-lg cursor-pointer transition-all border border-neutral-800/10 group"
                >
                  <span className="text-xs text-neutral-500 w-4 text-center">{index + 1}</span>
                  <img 
                    src={track.coverUrl} 
                    alt={track.title}
                    className="w-10 h-10 object-cover rounded-md"
                  />
                  <div className="flex-1 overflow-hidden">
                    <h4 className="text-xs font-bold text-white truncate leading-tight">{track.title}</h4>
                    <p className="text-[10px] text-spotify-silver truncate leading-none mt-1">{track.artist}</p>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md">
                    <Play size={10} fill="currentColor" className="ml-0.5" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        // 2. MAIN LIBRARY DIRECTORY VIEW
        <div>
          {/* Header with '+' button */}
          <div className="flex justify-between items-center mb-6 mt-4">
            <h1 className="text-xl font-bold text-white">Your Library</h1>
            <button 
              onClick={() => setShowPromptModal(true)}
              className="text-spotify-silver hover:text-white p-2 rounded-full hover:bg-neutral-800/50 transition-all"
              title="Generate AI Playlist"
            >
              <Plus size={20} />
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex space-x-2 mb-6 overflow-x-auto scrollbar-none pb-1">
            <button 
              onClick={() => setActivePill('playlists')}
              className={`text-[10px] px-3.5 py-1 rounded-full font-bold select-none border transition-all ${
                activePill === 'playlists' 
                  ? 'bg-spotify-hover text-white border-neutral-800' 
                  : 'bg-transparent text-spotify-silver border-neutral-850 hover:text-white'
              }`}
            >
              Playlists
            </button>
            <button 
              onClick={() => setActivePill('history')}
              className={`text-[10px] px-3.5 py-1 rounded-full font-bold select-none border transition-all flex items-center space-x-1 ${
                activePill === 'history' 
                  ? 'bg-spotify-hover text-white border-neutral-800' 
                  : 'bg-transparent text-spotify-silver border-neutral-850 hover:text-white'
              }`}
            >
              <Sparkles size={10} className={activePill === 'history' ? 'text-spotify-green' : ''} />
              <span>Discovery History</span>
            </button>
          </div>

          {activePill === 'playlists' ? (
            <div className="space-y-4">
              
              {/* Liked Songs Entry Card */}
              <div 
                onClick={() => setSelectedPlaylistId('liked')}
                className="flex items-center space-x-4 bg-neutral-900/40 border border-neutral-800/40 p-3 rounded-xl cursor-pointer hover:bg-neutral-800/60 transition-all group"
              >
                <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-900 flex items-center justify-center shadow-md">
                  <Heart size={24} fill="white" className="text-white" />
                </div>
                <div className="overflow-hidden flex-1">
                  <h4 className="text-sm font-bold text-white truncate leading-tight group-hover:text-spotify-green transition-colors">Liked Songs</h4>
                  <p className="text-xs text-spotify-silver truncate leading-none mt-1.5">
                    Playlist • {likedTracks.length} songs
                  </p>
                </div>
              </div>

              {/* Other Playlists List */}
              {allPlaylists.map(playlist => (
                <div 
                  key={playlist.id}
                  onClick={() => setSelectedPlaylistId(playlist.id)}
                  className="flex items-center space-x-4 bg-neutral-900/20 border border-neutral-800/20 p-3 rounded-xl cursor-pointer hover:bg-neutral-800/40 transition-all group"
                >
                  <div className="relative">
                    <img 
                      src={playlist.coverUrl} 
                      alt={playlist.name}
                      className="w-14 h-14 object-cover rounded-lg shadow-md border border-neutral-800"
                    />
                    {playlist.type === 'ai' && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-spotify-green flex items-center justify-center shadow-md border border-neutral-950">
                        <Sparkles size={10} className="text-black" fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div className="overflow-hidden flex-1">
                    <h4 className="text-sm font-bold text-white truncate leading-tight group-hover:text-spotify-green transition-colors">
                      {playlist.name}
                    </h4>
                    <p className="text-xs text-spotify-silver truncate leading-none mt-1.5">
                      Playlist • {playlist.creator}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // DISCOVERY HISTORY VIEW
            <div className="space-y-3 animate-fade-in">
              {discoveryHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-6 text-center text-neutral-500 border border-dashed border-neutral-800 rounded-2xl">
                  <Sparkles size={28} className="text-neutral-600 mb-3 animate-pulse" />
                  <p className="text-xs leading-relaxed max-w-[200px]">
                    No discoveries logged yet. Start an <span className="text-spotify-green font-semibold">AI Journey</span> to explore new tracks!
                  </p>
                </div>
              ) : (
                discoveryHistory.map(item => (
                  <div 
                    key={item.id}
                    onClick={() => playTrack(item.track)}
                    className="flex items-center space-x-4 bg-neutral-900/30 border border-neutral-800/30 p-3 rounded-xl cursor-pointer hover:bg-neutral-800/50 transition-all group"
                  >
                    <img 
                      src={item.track.coverUrl} 
                      alt={item.track.title}
                      className="w-14 h-14 object-cover rounded-lg shadow-md border border-neutral-805"
                    />
                    <div className="overflow-hidden flex-1 text-left">
                      <h4 className="text-sm font-bold text-white truncate leading-tight group-hover:text-spotify-green transition-colors">
                        {item.track.title}
                      </h4>
                      <p className="text-xs text-spotify-silver truncate leading-none mt-1.5">
                        {item.track.artist}
                      </p>
                    </div>
                    <div className="flex flex-col items-end justify-between h-10 pr-1 flex-shrink-0">
                      <span className="text-[8px] text-neutral-500 font-semibold">{item.timestamp}</span>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border border-opacity-20 uppercase tracking-wider ${
                        item.outcome === 'Liked' 
                          ? 'bg-spotify-green/10 border-spotify-green text-spotify-green' 
                          : item.outcome === 'Skipped' 
                          ? 'bg-rose-500/10 border-rose-500 text-rose-400' 
                          : 'bg-neutral-800/40 border-neutral-700 text-neutral-300'
                      }`}>
                        {item.outcome}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* AI PLAYLIST GENERATOR PROMPT MODAL */}
      {showPromptModal && (
        <div className="absolute inset-0 bg-black/95 z-55 flex flex-col p-6 font-spotify justify-between animate-fade-in select-none">
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-neutral-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center">
              <Sparkles className="mr-1.5 text-spotify-green animate-pulse" size={16} fill="currentColor" />
              Create AI Playlist
            </h3>
            <button 
              onClick={() => {
                setShowPromptModal(false);
                setPromptText('');
                setGeneratedPlaylist(null);
              }} 
              className="text-spotify-silver hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Generator Interface */}
          <div className="flex-1 flex flex-col justify-center py-6">
            {!generatedPlaylist ? (
              // STEP A: ENTER PROMPT
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-spotify-silver tracking-wider">What's the vibe?</label>
                  <textarea 
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="e.g. Chill shoegaze tracks for coding on a rainy night..."
                    rows={4}
                    disabled={isGenerating}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-spotify-green/50 placeholder-neutral-600 leading-relaxed"
                  />
                </div>

                {/* Recommendation Tags */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-spotify-silver tracking-wider">Try these:</label>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => handleTagClick('flow state instrumentals for deep coding')}
                      className="text-[9px] px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:border-neutral-600 text-spotify-silver hover:text-white transition-all"
                    >
                      🧘 Flow State Code
                    </button>
                    <button 
                      onClick={() => handleTagClick('heavy industrial techno for intense weightlifting')}
                      className="text-[9px] px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:border-neutral-600 text-spotify-silver hover:text-white transition-all"
                    >
                      ⚡ Workout Hype
                    </button>
                    <button 
                      onClick={() => handleTagClick('melancholy shoegaze and dream pop to watch rain fall')}
                      className="text-[9px] px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:border-neutral-600 text-spotify-silver hover:text-white transition-all"
                    >
                      🌧️ Rainy Evening
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              // STEP B: PREVIEW GENERATED PLAYLIST
              <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-4 space-y-4 max-h-[360px] overflow-y-auto scrollbar-none animate-slide-left">
                <div className="flex items-center space-x-3.5 border-b border-neutral-800 pb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-spotify-green to-teal-800 rounded-md flex items-center justify-center shadow-inner">
                    <Sparkles size={20} className="text-black" fill="currentColor" />
                  </div>
                  <div className="overflow-hidden flex-1">
                    <span className="text-[9px] uppercase font-bold text-spotify-green tracking-wider">AI Curation</span>
                    <h4 className="text-sm font-bold text-white truncate leading-tight">{generatedPlaylist.name}</h4>
                    <p className="text-[10px] text-spotify-silver line-clamp-2 mt-1 leading-snug">{generatedPlaylist.description}</p>
                  </div>
                </div>

                {/* Track Preview List */}
                <div className="space-y-2.5">
                  {generatedPlaylist.tracks.map((track, idx) => (
                    <div key={track.id} className="flex items-center space-x-3">
                      <span className="text-[10px] text-neutral-500 w-4 text-center">{idx + 1}</span>
                      <img src={track.coverUrl} alt={track.title} className="w-8 h-8 object-cover rounded" />
                      <div className="overflow-hidden flex-1">
                        <h5 className="text-[11px] font-bold text-white truncate">{track.title}</h5>
                        <p className="text-[9px] text-spotify-silver truncate mt-0.5">{track.artist}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            {!generatedPlaylist ? (
              <button 
                onClick={handleGeneratePlaylist}
                disabled={isGenerating || !promptText.trim()}
                className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all disabled:opacity-50 disabled:hover:bg-spotify-green"
              >
                {isGenerating ? (
                  <>
                    <Loader className="animate-spin" size={14} />
                    <span>Planning paths...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} fill="currentColor" />
                    <span>Generate Playlist</span>
                  </>
                )}
              </button>
            ) : (
              <div className="flex space-x-3">
                <button 
                  onClick={() => setGeneratedPlaylist(null)}
                  className="flex-1 bg-neutral-900 border border-neutral-800 text-white py-3 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-neutral-800 transition-all"
                >
                  Regenerate
                </button>
                <button 
                  onClick={handleSavePlaylist}
                  className="flex-1 bg-spotify-green hover:bg-spotify-green-hover text-black py-3 rounded-full font-bold text-xs uppercase tracking-wider transition-all"
                >
                  Save to Library
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
