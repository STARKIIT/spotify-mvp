import React, { useState } from 'react';
import { Search as SearchIcon, X, Play } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { LIBRARY, Track } from '../db/library';

export const Search: React.FC = () => {
  const { playTrack } = usePlayback();
  const [query, setQuery] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  // Genre list with styles
  const genres = [
    { name: 'Shoegaze', color: 'from-purple-600 to-indigo-900', img: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=150&q=80' },
    { name: 'Dream Pop', color: 'from-fuchsia-600 to-purple-800', img: 'https://images.unsplash.com/photo-1464802686167-b939a6910659?w=150&q=80' },
    { name: 'Indie Rock', color: 'from-red-600 to-orange-800', img: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=150&q=80' },
    { name: 'Lofi Chill', color: 'from-sky-500 to-blue-800', img: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?w=150&q=80' },
    { name: 'Techno', color: 'from-emerald-500 to-teal-800', img: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=150&q=80' },
    { name: 'Ambient', color: 'from-cyan-500 to-blue-900', img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=150&q=80' },
    { name: 'Jazz', color: 'from-amber-500 to-yellow-800', img: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=150&q=80' },
    { name: 'Hip Hop', color: 'from-yellow-600 to-orange-900', img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&q=80' }
  ];

  // Filtered tracks
  const getFilteredTracks = (): Track[] => {
    let list = [...LIBRARY];
    if (selectedGenre) {
      list = list.filter(t => t.genre === selectedGenre);
    }
    if (query.trim() !== '') {
      const q = query.toLowerCase();
      list = list.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
      );
    }
    return list;
  };

  const filteredTracks = getFilteredTracks();

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 scrollbar-none select-none">
      <h1 className="text-xl font-bold text-white mb-4 mt-4">Search</h1>

      {/* Search Input Box */}
      <div className="relative mb-5">
        <input 
          type="text" 
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (selectedGenre) setSelectedGenre(null); // Clear genre filter on active search typing
          }}
          placeholder="What do you want to listen to?"
          className="w-full bg-[#242424] text-white text-xs pl-10 pr-10 py-3 rounded-full border border-transparent focus:border-white/20 focus:outline-none placeholder-spotify-silver font-medium shadow-inner"
        />
        <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-spotify-silver" size={16} />
        {query && (
          <button 
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-spotify-silver hover:text-white"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Search Filter state (Genre selected) Header */}
      {selectedGenre && (
        <div className="flex justify-between items-center bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 mb-4 animate-fade-in">
          <span className="text-xs text-white font-bold">Genre: {selectedGenre}</span>
          <button 
            onClick={() => setSelectedGenre(null)}
            className="text-xs text-spotify-silver hover:text-white font-bold flex items-center space-x-1"
          >
            <span>Clear Filter</span>
            <X size={14} />
          </button>
        </div>
      )}

      {/* SEARCH RESULTS OR BROWSE GENRES */}
      {query || selectedGenre ? (
        // Results List
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-spotify-silver uppercase tracking-wider mb-2">
            {filteredTracks.length} Results Found
          </h3>
          {filteredTracks.length === 0 ? (
            <p className="text-xs text-neutral-500 py-6 text-center">No songs match your search criteria.</p>
          ) : (
            filteredTracks.map(track => (
              <div 
                key={track.id}
                onClick={() => playTrack(track, filteredTracks)}
                className="flex items-center space-x-3 bg-neutral-900/40 hover:bg-neutral-800/60 p-2 rounded-lg cursor-pointer transition-all border border-neutral-800/20 group"
              >
                <img 
                  src={track.coverUrl} 
                  alt={track.title}
                  className="w-10 h-10 object-cover rounded-md"
                />
                <div className="flex-1 overflow-hidden">
                  <h4 className="text-xs font-bold text-white truncate">{track.title}</h4>
                  <p className="text-[10px] text-spotify-silver truncate mt-0.5">{track.artist} • {track.genre}</p>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-md">
                  <Play size={12} fill="currentColor" className="ml-0.5" />
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        // Browse Categories Grid
        <div>
          <h2 className="text-sm font-bold text-white mb-3">Browse all</h2>
          <div className="grid grid-cols-2 gap-3">
            {genres.map(genre => (
              <div 
                key={genre.name}
                onClick={() => setSelectedGenre(genre.name)}
                className={`relative h-[84px] bg-gradient-to-br ${genre.color} rounded-lg p-3 cursor-pointer overflow-hidden shadow-md hover:scale-[1.02] active:scale-95 transition-all group`}
              >
                <span className="text-xs font-bold text-white leading-tight break-words pr-8">
                  {genre.name}
                </span>
                <img 
                  src={genre.img} 
                  alt={genre.name}
                  className="absolute w-12 h-12 object-cover rounded-md shadow-md rotate-[25deg] translate-x-3 translate-y-3 right-0 bottom-0 group-hover:scale-110 transition-all duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
