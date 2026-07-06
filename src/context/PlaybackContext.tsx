import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track, LIBRARY } from '../db/library';
import { Vector, cosineSimilarity, updateVector } from '../utils/vectorMath';

export interface DiscoveryHistoryItem {
  id: string;
  track: Track;
  outcome: 'Liked' | 'Skipped' | 'Heard';
  timestamp: string;
}

interface PlaybackContextType {
  // Playback State
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isRepeating: boolean;
  volume: number;
  
  // Library & Queue
  likedTrackIds: string[];
  queue: Track[];
  history: Track[];
  discoveryHistory: DiscoveryHistoryItem[];
  
  // Explore Mode & Toggles
  isExploreMode: boolean;
  setExploreMode: (val: boolean) => void;
  isNoRepeats: boolean;
  setNoRepeats: (val: boolean) => void;
  
  // Taste Profiles
  temporaryTaste: Vector;
  permanentTaste: Vector;
  tasteLog: string[];
  
  // Playlist Mixer (Create Tab)
  playlistName: string;
  setPlaylistName: (name: string) => void;
  playlistTracks: Track[];
  addTrackToPlaylist: (track: Track) => void;
  removeTrackFromPlaylist: (trackId: string) => void;
  
  // Controls
  playTrack: (track: Track, newQueue?: Track[]) => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleLike: (trackId: string) => void;
  toggleRepeat: () => void;
  
  // Explore Mode Interactions (X and checkmark)
  rejectTrack: (track: Track) => void;
  acceptTrack: (track: Track) => void;
  
  // Taste Graduation & Reset
  mergeTaste: () => void;
  resetTemporaryTaste: () => void;
  addDebugLog: (msg: string) => void;
}

const PlaybackContext = createContext<PlaybackContextType | undefined>(undefined);

// Default starting permanent taste (leaning Lofi / Ambient)
const DEFAULT_PERMANENT_TASTE: Vector = [0.5, 0.3, 0.5, 0.4, 0.4];

export const PlaybackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isRepeating, setIsRepeating] = useState<boolean>(false);
  const [volume, setVolumeState] = useState<number>(0.5);

  const [likedTrackIds, setLikedTrackIds] = useState<string[]>(['sg-1', 'ir-1', 'lf-1']); // Pre-like 3 popular tracks
  const [queue, setQueue] = useState<Track[]>([]);
  const [history, setHistory] = useState<Track[]>([]);
  const [discoveryHistory, setDiscoveryHistory] = useState<DiscoveryHistoryItem[]>([]);

  // Explore Toggles
  const [isExploreMode, setExploreModeState] = useState<boolean>(false);
  const [isNoRepeats, setNoRepeatsState] = useState<boolean>(false);

  // Playlist Mixer state (Create tab)
  const [playlistName, setPlaylistName] = useState<string>('My playlist #10');
  const [playlistTracks, setPlaylistTracks] = useState<Track[]>([]);

  // Taste Profiles
  const [permanentTaste, setPermanentTaste] = useState<Vector>(DEFAULT_PERMANENT_TASTE);
  const [temporaryTaste, setTemporaryTaste] = useState<Vector>(DEFAULT_PERMANENT_TASTE);
  const [tasteLog, setTasteLog] = useState<string[]>(['System initialized. Taste profiles loaded.']);

  // Refs for HTML5 Audio
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackStartTimeRef = useRef<number>(0);
  const hasLoggedCompletion = useRef<boolean>(false);

  // Initialize Audio Element
  useEffect(() => {
    const audio = new Audio();
    audio.volume = volume;
    audioRef.current = audio;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      
      // Completion signal: if played 80% (or 30s for demo)
      if (!hasLoggedCompletion.current && audio.duration > 0) {
        const percentPlayed = audio.currentTime / audio.duration;
        if (percentPlayed >= 0.8 || (audio.currentTime >= 20 && audio.duration > 20)) {
          triggerRLFeedback('complete', currentTrack);
          hasLoggedCompletion.current = true;
        }
      }
    };

    const onDurationChange = () => {
      setDuration(audio.duration || 0);
    };

    const onEnded = () => {
      handleTrackEnded();
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('ended', onEnded);
    };
  }, [currentTrack]);

  // Audio Playback effect
  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;
    
    if (audioRef.current.src !== currentTrack.audioUrl) {
      audioRef.current.src = currentTrack.audioUrl;
      audioRef.current.load();
      setCurrentTime(0);
      hasLoggedCompletion.current = false;
      trackStartTimeRef.current = Date.now();
    }

    if (isPlaying) {
      audioRef.current.play().catch(err => {
        console.error("Playback error:", err);
        setIsPlaying(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [currentTrack, isPlaying]);

  // Handle active explore state toggle
  const setExploreMode = (val: boolean) => {
    setExploreModeState(val);
    if (val) {
      // Initialize temporary session taste to permanent taste when entering Explore Mode
      setTemporaryTaste(permanentTaste);
      addDebugLog("Explore Mode activated. Created quarantined taste sandbox.");
    } else {
      addDebugLog("Explore Mode deactivated. Taste sandbox closed.");
    }
  };

  const setNoRepeats = (val: boolean) => {
    setNoRepeatsState(val);
    addDebugLog(`No-repeat session toggle turned ${val ? 'ON' : 'OFF'}.`);
  };

  const setVolume = (vol: number) => {
    const safeVol = Math.max(0, Math.min(1, vol));
    setVolumeState(safeVol);
    if (audioRef.current) {
      audioRef.current.volume = safeVol;
    }
  };

  const addDebugLog = (msg: string) => {
    setTasteLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 49)]);
  };

  // Helper to recalculate permanent taste average
  const recalculatePermanentTaste = (updatedLikedIds: string[]) => {
    const likedTracks = LIBRARY.filter(t => updatedLikedIds.includes(t.id));
    if (likedTracks.length === 0) return;

    const sumVector = [0, 0, 0, 0, 0] as [number, number, number, number, number];
    likedTracks.forEach(t => {
      t.embedding.forEach((val, i) => {
        sumVector[i] += val;
      });
    });

    const avgVector = sumVector.map(val => val / likedTracks.length) as Vector;
    setPermanentTaste(avgVector);
    addDebugLog(`Recalculated permanent taste profile from ${likedTracks.length} liked tracks.`);
  };

  // Reinforcement Learning: Apply Feedback
  const triggerRLFeedback = (signal: 'skip' | 'complete' | 'replay' | 'like' | 'reject', track: Track | null) => {
    if (!track) return;

    if (isExploreMode) {
      let weight = 0;
      let logMsg = '';
      let outcome: 'Liked' | 'Skipped' | 'Heard' = 'Heard';

      switch (signal) {
        case 'reject':
          weight = -0.3; // Strong negative
          logMsg = `Rejected "${track.title}" via HUD (-0.30 reward). Shifting session profile away.`;
          outcome = 'Skipped';
          break;
        case 'skip':
          weight = -0.2; // Regular skip
          logMsg = `Skipped "${track.title}" early (-0.20 reward). Shifting session profile away.`;
          outcome = 'Skipped';
          break;
        case 'complete':
          weight = 0.1; // Complete
          logMsg = `Completed listening to "${track.title}" (+0.10 reward). Reinforcing session profile.`;
          outcome = 'Heard';
          break;
        case 'replay':
          weight = 0.25; // Replayed
          logMsg = `Replayed "${track.title}" (+0.25 reward). Reinforcing session profile.`;
          outcome = 'Heard';
          break;
        case 'like':
          weight = 0.35; // Liked
          logMsg = `Accepted "${track.title}" (+0.35 reward). Adding permanent taste weight.`;
          outcome = 'Liked';
          break;
      }

      setTemporaryTaste(prev => {
        const nextTaste = updateVector(prev, track.embedding, weight);
        addDebugLog(`${logMsg}\nOld: [${prev.map(v=>v.toFixed(2)).join(', ')}]\nNew: [${nextTaste.map(v=>v.toFixed(2)).join(', ')}]`);
        return nextTaste;
      });

      // Record in Discovery History
      setDiscoveryHistory(prev => {
        const existingIdx = prev.findIndex(item => item.track.id === track.id);
        const newItem: DiscoveryHistoryItem = {
          id: track.id + '-' + Date.now(),
          track,
          outcome,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        
        if (existingIdx >= 0) {
          const updated = [...prev];
          // Liked takes priority
          if (updated[existingIdx].outcome !== 'Liked' || outcome === 'Liked') {
            updated[existingIdx] = { ...updated[existingIdx], outcome };
          }
          return updated;
        } else {
          return [newItem, ...prev];
        }
      });
    } else {
      // In standard mode, only likes modify the permanent taste
      if (signal === 'like') {
        addDebugLog(`Liked "${track.title}" in standard mode. Enhancing permanent taste.`);
      }
    }
  };

  // Play controls
  const playTrack = (track: Track, newQueue?: Track[]) => {
    if (currentTrack && currentTrack.id !== track.id) {
      // Log early skip if played for less than 15 seconds
      const secondsPlayed = (Date.now() - trackStartTimeRef.current) / 1000;
      if (secondsPlayed < 15 && currentTime < 15 && !hasLoggedCompletion.current) {
        triggerRLFeedback('skip', currentTrack);
      }
    }

    if (currentTrack && currentTrack.id !== track.id) {
      setHistory(prev => [currentTrack, ...prev].slice(0, 30));
    }

    setCurrentTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);
    hasLoggedCompletion.current = false;
    trackStartTimeRef.current = Date.now();

    if (newQueue) {
      setQueue(newQueue.filter(t => t.id !== track.id));
    } else if (isExploreMode) {
      // Automatically generate Explore Mode recommendations if no queue is set
      generateExploreQueue(track);
    }
  };

  const play = () => setIsPlaying(true);
  const pause = () => setIsPlaying(false);

  const next = () => {
    // Check skip duration before skipping
    const secondsPlayed = (Date.now() - trackStartTimeRef.current) / 1000;
    if (secondsPlayed < 15 && currentTime < 15 && !hasLoggedCompletion.current) {
      triggerRLFeedback('skip', currentTrack);
    }

    if (queue.length > 0) {
      const nextTrack = queue[0];
      setQueue(prev => prev.slice(1));
      if (currentTrack) {
        setHistory(prev => [currentTrack, ...prev].slice(0, 30));
      }
      playTrack(nextTrack);
    } else if (isExploreMode && currentTrack) {
      // Dynamic Explore Mode queue generation: if queue runs out, pull a new recommendation!
      const activeProfile = temporaryTaste;
      let candidates = [...LIBRARY].filter(t => t.id !== currentTrack.id);
      
      if (isNoRepeats) {
        const recentIds = history.map(t => t.id).concat([currentTrack.id]);
        candidates = candidates.filter(t => !recentIds.includes(t.id));
      }

      if (candidates.length > 0) {
        // Find track with best similarity
        const scored = candidates.map(track => ({
          track,
          similarity: cosineSimilarity(activeProfile, track.embedding)
        })).sort((a, b) => b.similarity - a.similarity);

        const nextTrack = scored[0].track;
        if (currentTrack) {
          setHistory(prev => [currentTrack, ...prev].slice(0, 30));
        }
        playTrack(nextTrack);
        addDebugLog(`Explore mode generated next candidate: "${nextTrack.title}" (${nextTrack.genre})`);
      } else {
        setIsPlaying(false);
      }
    } else {
      setIsPlaying(false);
    }
  };

  const prev = () => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      trackStartTimeRef.current = Date.now();
      triggerRLFeedback('replay', currentTrack);
    } else {
      if (history.length > 0) {
        const prevTrack = history[0];
        setHistory(prev => prev.slice(1));
        if (currentTrack) {
          setQueue(prev => [currentTrack, ...prev]);
        }
        playTrack(prevTrack);
      }
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleTrackEnded = () => {
    if (isRepeating) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
        triggerRLFeedback('replay', currentTrack);
      }
    } else {
      next();
    }
  };

  const toggleLike = (trackId: string) => {
    const isLiked = likedTrackIds.includes(trackId);
    let updatedLiked: string[];

    if (isLiked) {
      updatedLiked = likedTrackIds.filter(id => id !== trackId);
    } else {
      updatedLiked = [...likedTrackIds, trackId];
      const track = LIBRARY.find(t => t.id === trackId);
      if (track) {
        triggerRLFeedback('like', track);
      }
    }

    setLikedTrackIds(updatedLiked);
    recalculatePermanentTaste(updatedLiked);
  };

  const toggleRepeat = () => {
    setIsRepeating(!isRepeating);
  };

  // Explore Mode Actions (X and checkmark)
  const rejectTrack = (track: Track) => {
    triggerRLFeedback('reject', track);
    next();
  };

  const acceptTrack = (track: Track) => {
    // Like it
    if (!likedTrackIds.includes(track.id)) {
      toggleLike(track.id);
    } else {
      // Still log positive RL
      triggerRLFeedback('like', track);
    }
  };

  // Helper: generates a queue of 5 tracks around a seed song
  const generateExploreQueue = (seed: Track) => {
    let candidates = [...LIBRARY].filter(t => t.id !== seed.id);
    if (isNoRepeats) {
      const recentIds = history.map(t => t.id).concat([seed.id]);
      candidates = candidates.filter(t => !recentIds.includes(t.id));
    }

    // Sort by similarity to temporaryTaste
    const scored = candidates.map(track => ({
      track,
      similarity: cosineSimilarity(temporaryTaste, track.embedding)
    })).sort((a, b) => b.similarity - a.similarity);

    const newQueue = scored.slice(0, 5).map(s => s.track);
    setQueue(newQueue);
    addDebugLog(`Explore mode compiled 5 recommendations based on "${seed.title}".`);
  };

  // Taste Graduation & Reset
  const mergeTaste = () => {
    setPermanentTaste(temporaryTaste);
    addDebugLog("Graduated discoveries: merged temporary session taste into permanent taste.");
  };

  const resetTemporaryTaste = () => {
    setTemporaryTaste(permanentTaste);
    addDebugLog("Reset temporary session taste back to permanent taste vector.");
  };

  // Playlist Mixer Actions (Create Tab)
  const addTrackToPlaylist = (track: Track) => {
    if (playlistTracks.some(t => t.id === track.id)) return;
    setPlaylistTracks(prev => [...prev, track]);
    addDebugLog(`Added "${track.title}" to "${playlistName}".`);
  };

  const removeTrackFromPlaylist = (trackId: string) => {
    setPlaylistTracks(prev => prev.filter(t => t.id !== trackId));
    addDebugLog(`Removed track from "${playlistName}".`);
  };

  return (
    <PlaybackContext.Provider value={{
      currentTrack,
      isPlaying,
      currentTime,
      duration,
      isRepeating,
      volume,
      likedTrackIds,
      queue,
      history,
      discoveryHistory,
      
      // Explore Mode
      isExploreMode,
      setExploreMode,
      isNoRepeats,
      setNoRepeats,
      
      // Vectors
      temporaryTaste,
      permanentTaste,
      tasteLog,
      
      // Playlist Mixer
      playlistName,
      setPlaylistName,
      playlistTracks,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      
      // Playback Controls
      playTrack,
      play,
      pause,
      next,
      prev,
      seek,
      setVolume,
      toggleLike,
      toggleRepeat,
      
      // RL HUD Actions
      rejectTrack,
      acceptTrack,
      
      // Taste actions
      mergeTaste,
      resetTemporaryTaste,
      addDebugLog
    }}>
      {children}
    </PlaybackContext.Provider>
  );
};

export const usePlayback = () => {
  const context = useContext(PlaybackContext);
  if (context === undefined) {
    throw new Error('usePlayback must be used within a PlaybackProvider');
  }
  return context;
};
