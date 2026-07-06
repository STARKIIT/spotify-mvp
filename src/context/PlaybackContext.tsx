import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track, LIBRARY } from '../db/library';
import { Vector, cosineSimilarity, updateVector } from '../utils/vectorMath';

export type JourneyIntent = 'Focus' | 'Workout' | 'Relax' | 'Adventure' | 'Surprise Me';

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
  
  // AI DJ & Journey States
  isJourneyActive: boolean;
  journeyPath: Track[];
  journeyIntent: JourneyIntent | null;
  explorationStrength: number; // 0 (Safe) to 1 (Wild)
  activeJourneyIndex: number;
  temporaryTaste: Vector;
  permanentTaste: Vector;
  tasteLog: string[];
  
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
  
  // Journey Actions
  startJourney: (intent: JourneyIntent, exploration: number, freshOnly: boolean) => void;
  endJourney: () => void;
  mergeTaste: () => void;
  
  // Debug Log Helper
  addDebugLog: (msg: string) => void;
}

const PlaybackContext = createContext<PlaybackContextType | undefined>(undefined);

// Default starting permanent taste (leaning slightly Indie Rock / Lofi)
const DEFAULT_PERMANENT_TASTE: Vector = [0.4, 0.6, 0.5, 0.5, 0.4];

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

  // AI & Recommendation State
  const [isJourneyActive, setIsJourneyActive] = useState<boolean>(false);
  const [journeyPath, setJourneyPath] = useState<Track[]>([]);
  const [journeyIntent, setJourneyIntent] = useState<JourneyIntent | null>(null);
  const [explorationStrength, setExplorationStrength] = useState<number>(0.5);
  const [activeJourneyIndex, setActiveJourneyIndex] = useState<number>(0);

  const [permanentTaste, setPermanentTaste] = useState<Vector>(DEFAULT_PERMANENT_TASTE);
  const [temporaryTaste, setTemporaryTaste] = useState<Vector>(DEFAULT_PERMANENT_TASTE);
  const [tasteLog, setTasteLog] = useState<string[]>(['System initialized. Permanent taste loaded.']);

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
      
      // RL Completion Signal: If track plays past 80% (or 30s for demo), trigger positive feedback
      if (!hasLoggedCompletion.current && audio.duration > 0) {
        const percentPlayed = audio.currentTime / audio.duration;
        if (percentPlayed >= 0.8 || (audio.currentTime >= 30 && audio.duration > 30)) {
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
    
    // If source changed, update it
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

  // Volume synchronization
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

  // Helper to calculate average vectors of liked tracks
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
  const triggerRLFeedback = (signal: 'skip' | 'complete' | 'replay' | 'like', track: Track | null) => {
    if (!track) return;

    if (isJourneyActive) {
      let weight = 0;
      let logMsg = '';

      switch (signal) {
        case 'skip':
          weight = -0.2; // Move away from this style
          logMsg = `Skipped "${track.title}" early (-0.20 reward). Shifting temporary profile away.`;
          break;
        case 'complete':
          weight = 0.1; // Succeeded
          logMsg = `Completed listening to "${track.title}" (+0.10 reward). Reinforcing temporary profile.`;
          break;
        case 'replay':
          weight = 0.25; // Loved it
          logMsg = `Replayed "${track.title}" (+0.25 reward). Shifting temporary profile closer.`;
          break;
        case 'like':
          weight = 0.35; // Loved it permanently
          logMsg = `Liked "${track.title}" (+0.35 reward). Adding permanent taste weight.`;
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
        const outcome = signal === 'skip' ? 'Skipped' : signal === 'like' ? 'Liked' : 'Heard';
        
        const newItem: DiscoveryHistoryItem = {
          id: track.id + '-' + Date.now(),
          track,
          outcome,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        
        if (existingIdx >= 0) {
          const updated = [...prev];
          if (updated[existingIdx].outcome !== 'Liked' || outcome === 'Liked') {
            updated[existingIdx] = { ...updated[existingIdx], outcome };
          }
          return updated;
        } else {
          return [newItem, ...prev];
        }
      });
    } else {
      // In normal mode, only likes shift the taste vector permanently
      if (signal === 'like') {
        addDebugLog(`Liked "${track.title}" in standard mode. Enhancing permanent taste.`);
      }
    }
  };

  // Play controls
  const playTrack = (track: Track, newQueue?: Track[]) => {
    if (currentTrack && currentTrack.id !== track.id) {
      // If we are playing a different track, log skip if played for less than 15 seconds
      const secondsPlayed = (Date.now() - trackStartTimeRef.current) / 1000;
      if (secondsPlayed < 15 && currentTime < 15 && !hasLoggedCompletion.current) {
        triggerRLFeedback('skip', currentTrack);
      }
    }

    // Update history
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
    }
  };

  const play = () => setIsPlaying(true);
  const pause = () => setIsPlaying(false);

  const next = () => {
    // Check skip duration on current track before skipping
    const secondsPlayed = (Date.now() - trackStartTimeRef.current) / 1000;
    if (secondsPlayed < 15 && currentTime < 15 && !hasLoggedCompletion.current) {
      triggerRLFeedback('skip', currentTrack);
    }

    if (isJourneyActive) {
      // If in Journey Mode, we proceed down the pre-calculated Journey Path
      const nextIndex = activeJourneyIndex + 1;
      if (nextIndex < journeyPath.length) {
        setActiveJourneyIndex(nextIndex);
        const nextTrack = journeyPath[nextIndex];
        playTrack(nextTrack);
        addDebugLog(`Moving to Journey Step ${nextIndex + 1}/${journeyPath.length}: "${nextTrack.title}" (${nextTrack.genre})`);
      } else {
        // End of journey
        addDebugLog("AI Journey completed! You reached the Hidden Gem.");
        setIsPlaying(false);
        setIsJourneyActive(false);
      }
    } else {
      // Standard queue behavior
      if (queue.length > 0) {
        const nextTrack = queue[0];
        setQueue(prev => prev.slice(1));
        if (currentTrack) {
          setHistory(prev => [currentTrack, ...prev].slice(0, 30));
        }
        playTrack(nextTrack);
      } else {
        setIsPlaying(false);
      }
    }
  };

  const prev = () => {
    // If track is more than 3 seconds in, restart it
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      trackStartTimeRef.current = Date.now();
      // Reinforcement: Replay event
      triggerRLFeedback('replay', currentTrack);
    } else {
      if (isJourneyActive) {
        const prevIndex = activeJourneyIndex - 1;
        if (prevIndex >= 0) {
          setActiveJourneyIndex(prevIndex);
          const prevTrack = journeyPath[prevIndex];
          playTrack(prevTrack);
        }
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
    let updated: string[];

    if (isLiked) {
      updated = likedTrackIds.filter(id => id !== trackId);
    } else {
      updated = [...likedTrackIds, trackId];
      // Positive feedback for Liking a song
      const track = LIBRARY.find(t => t.id === trackId);
      if (track) {
        triggerRLFeedback('like', track);
      }
    }

    setLikedTrackIds(updated);
    recalculatePermanentTaste(updated);
  };

  const toggleRepeat = () => {
    setIsRepeating(!isRepeating);
  };

  // AI Journey Management
  const startJourney = (intent: JourneyIntent, exploration: number, freshOnly: boolean) => {
    setIsJourneyActive(true);
    setJourneyIntent(intent);
    setExplorationStrength(exploration);
    setActiveJourneyIndex(0);
    
    // Initialize temporary session taste to current permanent taste
    setTemporaryTaste(permanentTaste);
    addDebugLog(`Started AI Journey: [Intent: ${intent}] [Exploration: ${exploration.toFixed(2)}]`);

    // --- Path Planner Algorithm ---
    // Paths are structured: 1. Familiar -> 2. Familiar/Bridge -> 3. Bridge -> 4. Discovery -> 5. Discovery -> 6. Hidden Gem
    // Let's filter available tracks into bands based on cosine similarity to permanentTaste
    
    // Candidate pool
    let candidates = [...LIBRARY];
    if (freshOnly) {
      // Exclude recently played songs (last 10 items in history)
      const recentIds = history.slice(0, 10).map(t => t.id);
      if (currentTrack) recentIds.push(currentTrack.id);
      candidates = candidates.filter(t => !recentIds.includes(t.id));
    }

    // Helper: Calculate similarity scores for all candidates
    const scoredCandidates = candidates.map(track => {
      const similarity = cosineSimilarity(permanentTaste, track.embedding);
      return { track, similarity };
    });

    const path: Track[] = [];

    // Step 1: Familiar (Highest similarity, similarity >= 0.8)
    const familiarPool = scoredCandidates
      .filter(c => c.similarity >= 0.75)
      .sort((a, b) => b.similarity - a.similarity);
    
    if (familiarPool.length > 0) {
      path.push(familiarPool[0].track);
    } else {
      // Fallback
      path.push(LIBRARY[0]); // Fade Into Violet
    }

    // Step 2: Familiar/Bridge Transition (similarity ~ 0.7)
    const bridge1Pool = scoredCandidates
      .filter(c => c.similarity >= 0.6 && c.similarity < 0.75 && !path.includes(c.track))
      .sort((a, b) => b.similarity - a.similarity);
    
    if (bridge1Pool.length > 0) {
      path.push(bridge1Pool[0].track);
    } else {
      path.push(LIBRARY[2]); // Soft Focus
    }

    // Step 3: Pure Bridge (similarity ~ 0.5 - 0.6)
    const bridge2Pool = scoredCandidates
      .filter(c => c.similarity >= 0.45 && c.similarity < 0.6 && !path.includes(c.track))
      .sort((a, b) => b.similarity - a.similarity);
      
    if (bridge2Pool.length > 0) {
      path.push(bridge2Pool[0].track);
    } else {
      path.push(LIBRARY[9]); // Warm Vinyl
    }

    // Step 4: Discovery (similarity ~ 0.3 - 0.45)
    const discovery1Pool = scoredCandidates
      .filter(c => c.similarity >= 0.25 && c.similarity < 0.45 && !path.includes(c.track))
      .sort((a, b) => a.similarity - b.similarity); // Pick closer to boundaries or random
      
    if (discovery1Pool.length > 0) {
      path.push(discovery1Pool[0].track);
    } else {
      path.push(LIBRARY[12]); // Pulse Horizon
    }

    // Step 5: Deep Discovery (similarity ~ 0.15 - 0.3)
    const discovery2Pool = scoredCandidates
      .filter(c => c.similarity >= 0.15 && c.similarity < 0.35 && !path.includes(c.track))
      .sort((a, b) => a.similarity - b.similarity);
      
    if (discovery2Pool.length > 0) {
      // Pick a different one
      const selected = discovery2Pool.find(c => !path.includes(c.track)) || discovery2Pool[0];
      path.push(selected.track);
    } else {
      path.push(LIBRARY[16]); // Deep Focus Space
    }

    // Step 6: Hidden Gem (low popularity, low similarity to original, or high distance)
    const gemPool = scoredCandidates
      .filter(c => c.track.popularity <= 0.45 && !path.includes(c.track))
      .sort((a, b) => a.similarity - b.similarity); // Wildest first
      
    if (gemPool.length > 0) {
      path.push(gemPool[0].track);
    } else {
      path.push(LIBRARY[7]); // Basement Lights
    }

    setJourneyPath(path);
    playTrack(path[0]);
    addDebugLog(`AI Planner generated 6-step discovery map.\nPath: ${path.map(t=>t.title).join(' -> ')}`);
  };

  const endJourney = () => {
    setIsJourneyActive(false);
    setJourneyIntent(null);
    setJourneyPath([]);
    addDebugLog("AI Journey terminated.");
  };

  const mergeTaste = () => {
    setPermanentTaste(temporaryTaste);
    addDebugLog("Merged temporary session discoveries into permanent taste profile.");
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
      isJourneyActive,
      journeyPath,
      journeyIntent,
      explorationStrength,
      activeJourneyIndex,
      temporaryTaste,
      permanentTaste,
      tasteLog,
      playTrack,
      play,
      pause,
      next,
      prev,
      seek,
      setVolume,
      toggleLike,
      toggleRepeat,
      startJourney,
      endJourney,
      mergeTaste,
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
