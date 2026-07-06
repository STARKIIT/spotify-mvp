import React, { useEffect, useState, useRef } from 'react';
import { ArrowLeft, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { usePlayback } from '../context/PlaybackContext';
import { generateDJIntro } from '../services/gemini';
import { LIBRARY, Track } from '../db/library';

interface AIDJProps {
  onClose: () => void;
}

export const AIDJ: React.FC<AIDJProps> = ({ onClose }) => {
  const { playTrack, history, isExploreMode, setExploreMode, isNoRepeats, setNoRepeats } = usePlayback();
  
  const [statusText, setStatusText] = useState<string>('Tuning in...');
  const [speechText, setSpeechText] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [targetTrack, setTargetTrack] = useState<Track | null>(null);
  
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // 1. Select a target track to introduce
    // Prefer a track in their genre sweet spot (e.g. Shoegaze or Lofi)
    const selectTrack = (): Track => {
      // Pick a random track from the catalog for the DJ to introduce
      const randomIndex = Math.floor(Math.random() * LIBRARY.length);
      return LIBRARY[randomIndex];
    };

    const track = selectTrack();
    setTargetTrack(track);

    // 2. Fetch DJ Intro Script
    const fetchIntro = async () => {
      setStatusText('Analyzing your taste...');
      try {
        const script = await generateDJIntro('Likhit', history, track);
        setSpeechText(script);
        setStatusText('On Air');
        speakScript(script, track);
      } catch (err) {
        console.error("Failed to generate DJ script, playing track immediately.", err);
        // Fallback
        playTrack(track, LIBRARY);
        onClose();
      }
    };

    fetchIntro();

    return () => {
      // Stop speaking if DJ view unmounts
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakScript = (text: string, track: Track) => {
    if (!window.speechSynthesis) {
      // Browser doesn't support Text-to-Speech
      playTrack(track, LIBRARY);
      onClose();
      return;
    }

    // Cancel any active speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    speechRef.current = utterance;
    
    // Attempt to select a nice calm English voice
    const voices = window.speechSynthesis.getVoices();
    // Prefer Google UK English Male or standard English voices
    const preferredVoice = voices.find(v => v.lang.includes('en') && v.name.includes('Google')) ||
                           voices.find(v => v.lang.includes('en')) || 
                           voices[0];
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.rate = 1.0; // Calm, normal speed
    utterance.pitch = 0.95; // Slightly deeper voice

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      // Play track and close overlay
      playTrack(track, LIBRARY);
      onClose();
    };

    utterance.onerror = (e) => {
      console.error("Speech Synthesis Error:", e);
      setIsSpeaking(false);
      playTrack(track, LIBRARY);
      onClose();
    };

    // If muted, we don't speak, we just wait a few seconds to let them read it then play
    if (isMuted) {
      setTimeout(() => {
        playTrack(track, LIBRARY);
        onClose();
      }, 4000);
    } else {
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSkip = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (targetTrack) {
      playTrack(targetTrack, LIBRARY);
    }
    onClose();
  };

  const handleToggleMute = () => {
    if (!isMuted) {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      setIsMuted(true);
      // Automatically skip in 3 seconds since it's muted
      setTimeout(() => {
        if (targetTrack) {
          playTrack(targetTrack, LIBRARY);
        }
        onClose();
      }, 3000);
    } else {
      setIsMuted(false);
      if (speechText && targetTrack) {
        speakScript(speechText, targetTrack);
      }
    }
  };

  return (
    <div className="absolute inset-0 bg-black z-50 flex flex-col p-6 text-center justify-between font-spotify select-none animate-slide-up">
      {/* Header */}
      <div className="flex justify-between items-center">
        <button 
          onClick={handleSkip} 
          className="text-spotify-silver hover:text-white flex items-center space-x-1.5 text-xs font-semibold"
        >
          <ArrowLeft size={16} />
          <span>Exit DJ</span>
        </button>

        {/* Toggles and status */}
        <div className="flex items-center space-x-2">
          {/* No Repeats Toggle */}
          <button
            onClick={() => setNoRepeats(!isNoRepeats)}
            className={`text-[7px] font-extrabold uppercase px-2 py-1 rounded border transition-all ${
              isNoRepeats
                ? 'bg-spotify-green text-black border-spotify-green'
                : 'bg-neutral-900 text-spotify-silver border-neutral-800'
            }`}
          >
            No Repeats
          </button>

          {/* Explorer Toggle */}
          <button
            onClick={() => setExploreMode(!isExploreMode)}
            className={`text-[7px] font-extrabold uppercase px-2 py-1 rounded border transition-all flex items-center space-x-0.5 ${
              isExploreMode
                ? 'bg-spotify-green text-black border-spotify-green'
                : 'bg-neutral-900 text-spotify-silver border-neutral-800'
            }`}
          >
            <Sparkles size={6} fill={isExploreMode ? "currentColor" : "none"} />
            <span>Explorer</span>
          </button>

          <div className="flex items-center space-x-1 bg-neutral-900 border border-neutral-800 rounded-full px-2.5 py-1">
            <span className={`w-1.5 h-1.5 rounded-full ${isSpeaking ? 'bg-spotify-green animate-ping' : 'bg-neutral-600'}`} />
            <span className="text-[8px] font-bold text-white uppercase tracking-wider">{statusText}</span>
          </div>
        </div>
      </div>

      {/* Pulsing DJ Sphere */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-8 py-6">
        <div className="relative flex items-center justify-center">
          {/* Inner ring */}
          <div className={`w-36 h-36 rounded-full bg-spotify-green/10 border border-spotify-green/20 absolute flex items-center justify-center ${isSpeaking ? 'animate-pulse-slow' : ''}`} />
          {/* Pulsing Orb */}
          <div className={`w-24 h-24 rounded-full bg-gradient-to-tr from-spotify-green to-emerald-700 flex items-center justify-center shadow-[0_0_30px_rgba(30,215,96,0.4)] ${isSpeaking ? 'scale-105 transition-all' : ''}`}>
            <Sparkles size={36} className="text-black animate-spin-slow" fill="currentColor" />
          </div>
        </div>

        {/* Captions Screen */}
        <div className="max-w-[280px] space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-widest text-spotify-silver">AI DJ Xavier</h2>
          <div className="min-h-[80px] flex items-center justify-center">
            {speechText ? (
              <p className="text-xs text-white leading-relaxed italic px-2 font-medium">
                "{speechText}"
              </p>
            ) : (
              <p className="text-xs text-neutral-500 animate-pulse">
                Analyzing recent spins and queuing up the vibes...
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-4">
        {/* Sensitive data disclaimer (Screen 3 mockup) */}
        <p className="text-[9px] text-neutral-500 font-semibold max-w-[220px] mx-auto leading-relaxed">
          You're talking to an AI DJ. Do not include sensitive data.
        </p>

        {targetTrack && (
          <div className="bg-neutral-900/40 border border-neutral-800/40 rounded-xl p-3 flex items-center space-x-3 text-left max-w-xs mx-auto">
            <img 
              src={targetTrack.coverUrl} 
              alt={targetTrack.title}
              className="w-10 h-10 object-cover rounded-md border border-neutral-800"
            />
            <div className="overflow-hidden flex-1">
              <span className="text-[9px] uppercase font-bold text-spotify-green tracking-wider">Upcoming track</span>
              <h4 className="text-xs font-bold text-white truncate leading-tight">{targetTrack.title}</h4>
              <p className="text-[10px] text-spotify-silver truncate leading-none mt-1">{targetTrack.artist}</p>
            </div>
          </div>
        )}

        <div className="flex space-x-3 justify-center max-w-xs mx-auto">
          {/* Mute toggle */}
          <button 
            onClick={handleToggleMute}
            className="p-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-full transition-all border border-neutral-800"
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          
          {/* Skip Intro */}
          <button 
            onClick={handleSkip}
            className="flex-1 bg-white hover:scale-105 active:scale-95 text-black rounded-full font-bold text-xs uppercase tracking-wider py-3 flex items-center justify-center space-x-1.5 shadow-md transition-all"
          >
            <Play size={12} fill="currentColor" />
            <span>Skip Intro</span>
          </button>
        </div>
      </div>
    </div>
  );
};
