import { useState, useEffect } from 'react';
import { Settings, Sparkles, X } from 'lucide-react';
import { MobileFrame } from './components/MobileFrame';
import { BottomNav } from './components/BottomNav';
import { Player } from './components/Player';
import { Home } from './pages/Home';
import { Search } from './pages/Search';
import { Library, AIPlaylist } from './pages/Library';
import { CreatePlaylist } from './pages/CreatePlaylist';
import { AIDJ } from './pages/AIDJ';

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'library' | 'create'>('home');
  const [showDJOverlay, setShowDJOverlay] = useState<boolean>(false);
  const [aiPlaylists, setAiPlaylists] = useState<AIPlaylist[]>([]);
  
  // Settings Modal State
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [apiKey, setApiKey] = useState<string>('');

  // Load API Key from local storage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key') || '';
    setApiKey(savedKey);
  }, []);

  const handleSaveApiKey = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    setShowSettings(false);
  };

  // Helper to render active screen content
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home setActiveTab={setActiveTab} onStartDJ={() => setShowDJOverlay(true)} />;
      case 'search':
        return <Search />;
      case 'library':
        return (
          <Library 
            aiPlaylists={aiPlaylists} 
            onAddAIPlaylist={(newPlaylist) => setAiPlaylists(prev => [...prev, newPlaylist])} 
          />
        );
      case 'create':
        return <CreatePlaylist />;
      default:
        return <Home setActiveTab={setActiveTab} onStartDJ={() => setShowDJOverlay(true)} />;
    }
  };

  return (
    <MobileFrame>
      {/* Top Header Controls (Settings Gear Icon) */}
      <div className="absolute top-4 right-4 sm:top-[22px] sm:right-6 z-40 select-none">
        <button 
          onClick={() => setShowSettings(true)}
          className="text-spotify-silver hover:text-white p-2 rounded-full hover:bg-neutral-800/50 transition-all"
          title="Settings"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Main Screen Content Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {renderContent()}
      </div>

      {/* Music Player (Floats at bottom above navigation) */}
      <Player />

      {/* Navigation Bar */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Settings Modal (Overlay inside the phone mockup) */}
      {showSettings && (
        <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-55 flex flex-col p-6 items-center justify-center animate-fade-in font-spotify select-none">
          <div className="w-full max-w-xs bg-neutral-900 border border-neutral-800 rounded-2xl p-5 relative shadow-2xl">
            <button 
              onClick={() => setShowSettings(false)}
              className="absolute top-4 right-4 text-spotify-silver hover:text-white"
            >
              <X size={18} />
            </button>
            <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wide flex items-center">
              <Sparkles className="mr-1.5 text-spotify-green" size={16} fill="currentColor" />
              Gemini Configuration
            </h3>
            <p className="text-[10px] text-spotify-silver mb-4 leading-relaxed">
              Enter your Google AI Studio API Key. This will be saved locally in your browser storage and used to generate DJ speech scripts & AI playlists.
            </p>
            <input 
              type="password" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AI Studio API Key"
              className="w-full bg-neutral-950 text-white text-xs px-3 py-2.5 rounded-lg border border-neutral-800 focus:border-spotify-green focus:outline-none mb-4 font-mono"
            />
            <div className="flex space-x-2">
              <button 
                onClick={handleSaveApiKey}
                className="flex-1 bg-spotify-green hover:bg-spotify-green-hover text-black py-2 rounded-full font-bold text-xs uppercase tracking-wide transition-all"
              >
                Save
              </button>
              <button 
                onClick={() => {
                  setApiKey('');
                  localStorage.removeItem('gemini_api_key');
                  setShowSettings(false);
                }}
                className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-full font-bold text-xs uppercase tracking-wide transition-all"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI DJ Overlay */}
      {showDJOverlay && (
        <AIDJ onClose={() => setShowDJOverlay(false)} />
      )}
    </MobileFrame>
  );
}

export default App;
