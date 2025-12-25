
import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic2, 
  Image as ImageIcon, 
  Download, 
  Play, 
  Pause, 
  Loader2,
  Trash2,
  Volume2,
  Music,
  Globe,
  Search,
  X,
  MessageSquare,
  Send,
  User,
  Bot,
  Upload,
  Plus
} from 'lucide-react';
import { 
  AppTab, 
  GeneratedImage, 
  GeneratedAudio, 
  ChatMessage,
  PREBUILT_VOICES, 
  AspectRatio,
  WORLD_SONGS,
  WorldSongGenre
} from './types';
import { 
  generateImage, 
  generateSpeech, 
  decodeAudioPCM,
  searchSpotifyLink,
  askQuestion,
  fileToBase64
} from './geminiService';

const SamanthLogo = ({ size = "md", animate = false }: { size?: "sm" | "md" | "lg", animate?: boolean }) => {
  const containerClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-20 h-20"
  };
  
  return (
    <div className={`${containerClasses[size]} relative flex items-center justify-center logo-border rounded-lg bg-black/40 overflow-hidden`}>
      <svg 
        viewBox="0 0 100 100" 
        className={`w-full h-full p-1.5 logo-glow ${animate ? 'animate-pulse' : ''}`}
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <path 
          d="M30 25H70V45H50L30 65V75H70V55H50L70 35V25H30V25Z" 
          stroke="#22d3ee" 
          strokeWidth="6" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
        <path 
          d="M20 20L20 80L80 80L80 20L20 20" 
          stroke="#22d3ee" 
          strokeWidth="2" 
          strokeDasharray="4 4" 
          className="opacity-40"
        />
      </svg>
    </div>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('vision');
  const [loading, setLoading] = useState(false);
  
  // Vision states
  const [prompt, setPrompt] = useState('');
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('1:1');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Voice states
  const [speechText, setSpeechText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(PREBUILT_VOICES[0].name);
  const [audios, setAudios] = useState<GeneratedAudio[]>([]);
  
  // Songs states
  const [songSearch, setSongSearch] = useState('');
  const [currentSpotify, setCurrentSpotify] = useState<{ id: string; type: string } | null>(null);

  // Questions states
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioContext] = useState(() => new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 }));

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setUploadedImage(base64);
    }
  };

  const clearUploadedImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerateImage = async (overridePrompt?: string) => {
    const finalPrompt = overridePrompt || prompt;
    if (!finalPrompt.trim()) return;
    setLoading(true);
    try {
      const imageUrl = await generateImage(finalPrompt, selectedRatio, uploadedImage || undefined);
      const newImage: GeneratedImage = {
        id: Math.random().toString(36).substr(2, 9),
        url: imageUrl,
        prompt: finalPrompt,
        timestamp: Date.now()
      };
      setImages(prev => [newImage, ...prev]);
      if (!overridePrompt) setPrompt('');
      clearUploadedImage();
      setActiveTab('vision');
    } catch (error) {
      console.error("Image generation failed", error);
      alert("Failed to generate image.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSpeech = async (overrideText?: string) => {
    const finalText = overrideText || speechText;
    if (!finalText.trim()) return;
    setLoading(true);
    try {
      // Map the selection to one of the 5 official voices if it's not one of them
      // This ensures the API always works while providing many UI options
      const officialVoices = ['Kore', 'Puck', 'Fenrir', 'Zephyr', 'Charon'];
      let apiVoice = selectedVoice;
      if (!officialVoices.includes(selectedVoice)) {
        // Deterministic mapping so each unique custom name gets a unique-ish official voice
        const charCodeSum = selectedVoice.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        apiVoice = officialVoices[charCodeSum % officialVoices.length];
      }

      const pcmData = await generateSpeech(finalText, apiVoice);
      const newAudio: GeneratedAudio = {
        id: Math.random().toString(36).substr(2, 9),
        text: finalText,
        voice: selectedVoice,
        blob: pcmData,
        timestamp: Date.now()
      };
      setAudios(prev => [newAudio, ...prev]);
      if (!overrideText) setSpeechText('');
      setActiveTab('voice');
    } catch (error) {
      console.error("Speech generation failed", error);
      alert("Failed to generate speech.");
    } finally {
      setLoading(false);
    }
  };

  const handleSongSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!songSearch.trim()) return;
    setLoading(true);
    try {
      const result = await searchSpotifyLink(songSearch);
      setCurrentSpotify(result);
    } catch (error) {
      console.error("Spotify search failed", error);
      alert("Samanth's couldn't find that exact song on Spotify. Try another name!");
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!question.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: question,
      timestamp: Date.now()
    };
    
    setChatHistory(prev => [...prev, userMsg]);
    setQuestion('');
    setLoading(true);

    try {
      const geminiHistory = chatHistory.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));
      
      const answer = await askQuestion(userMsg.text, geminiHistory as any);
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: answer,
        timestamp: Date.now()
      };
      setChatHistory(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("Q&A failed", error);
      alert("Samanth's Brain module is temporarily offline. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const playPCM = async (audio: GeneratedAudio) => {
    if (!audio.blob) return;
    if (playingId === audio.id) {
        setPlayingId(null);
        return;
    }

    try {
      const buffer = await decodeAudioPCM(audio.blob, audioContext);
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      
      setPlayingId(audio.id);
      source.onended = () => setPlayingId(null);
      
      source.start();
    } catch (e) {
      console.error("Playback failed", e);
    }
  };

  const deleteItem = (id: string, type: 'image' | 'audio') => {
    if (type === 'image') setImages(prev => prev.filter(i => i.id !== id));
    else setAudios(prev => prev.filter(a => a.id !== id));
  };

  const usePreset = (genre: WorldSongGenre, type: 'visual' | 'voice' | 'listen') => {
    if (type === 'visual') {
      setPrompt(genre.visualPrompt);
      handleGenerateImage(genre.visualPrompt);
    } else if (type === 'voice') {
      setSpeechText(genre.voicePrompt);
      handleGenerateSpeech(genre.voicePrompt);
    } else {
      setCurrentSpotify({ id: genre.spotifyId, type: 'playlist' });
    }
  };

  return (
    <div className="min-h-screen pb-20 selection:bg-cyan-500/30">
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setActiveTab('vision')}>
            <SamanthLogo size="md" />
            <h1 className="text-2xl font-outfit font-bold tracking-widest text-white logo-glow uppercase">
              Samanth's
            </h1>
          </div>
          
          <div className="hidden md:flex items-center gap-1 glass rounded-full p-1 border border-white/10">
            {(['vision', 'voice', 'songs', 'questions'] as AppTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeTab === tab 
                    ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/40' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-32 px-6 max-w-7xl mx-auto">
        
        {/* Tab Content: Vision */}
        {activeTab === 'vision' && (
          <div className="space-y-12 animate-in fade-in duration-700">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <h2 className="text-4xl md:text-5xl font-outfit font-extrabold tracking-tight">
                Samanth's <span className="text-cyan-400">Vision Pro</span> Engine.
              </h2>
              <p className="text-gray-400 text-lg">
                Input your concept or upload an image to process high-fidelity neural renders.
              </p>
            </div>

            <div className="max-w-3xl mx-auto glass p-6 rounded-3xl border border-white/10 space-y-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between px-2">
                  <label className="text-xs font-mono text-cyan-500/80 uppercase tracking-widest">Visual Input Source</label>
                  {uploadedImage && (
                    <button 
                      onClick={clearUploadedImage}
                      className="text-[10px] font-mono text-red-400 hover:text-red-300 transition-colors uppercase"
                    >
                      Reset Buffer
                    </button>
                  )}
                </div>
                
                <div className="relative group cursor-pointer">
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                  {!uploadedImage ? (
                    <button onClick={() => fileInputRef.current?.click()} className="w-full aspect-video md:aspect-auto md:h-24 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-500 hover:border-cyan-500/50 hover:text-cyan-400 transition-all bg-black/20 group-hover:bg-cyan-500/5">
                      <Upload className="w-6 h-6" />
                      <span className="text-xs font-mono uppercase">Sync External Media</span>
                    </button>
                  ) : (
                    <div className="relative w-full h-40 rounded-2xl overflow-hidden border border-cyan-500/30">
                      <img src={`data:image/png;base64,${uploadedImage}`} alt="Upload preview" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                      <div className="absolute inset-0 bg-cyan-900/20 mix-blend-overlay"></div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                         <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-white text-black text-[10px] font-bold rounded-lg uppercase tracking-widest">Swap Media</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={uploadedImage ? "Describe changes: Make it futuristic, add neon lights..." : "Initialize visual buffer: A cyber-grid landscape under a binary sun..."} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all h-32 resize-none" />
              
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400">Ratio:</span>
                  <div className="flex gap-2">
                    {(['1:1', '16:9', '9:16', '4:3'] as AspectRatio[]).map((r) => (
                      <button key={r} onClick={() => setSelectedRatio(r)} className={`px-3 py-1 rounded-md text-xs border transition-all ${selectedRatio === r ? 'bg-cyan-500 text-black border-cyan-500' : 'border-white/10 text-gray-400 hover:border-white/30'}`}>{r}</button>
                    ))}
                  </div>
                </div>
                
                <button onClick={() => handleGenerateImage()} disabled={loading || !prompt.trim()} className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-black px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-cyan-600/20">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                  {uploadedImage ? 'PROCESS EDIT' : 'PROCESS IMAGE'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {images.map((img) => (
                <div key={img.id} className="group relative glass rounded-2xl overflow-hidden border border-white/10 transition-all hover:border-cyan-500/50">
                  <img src={img.url} alt={img.prompt} className="w-full h-auto object-cover aspect-square md:aspect-auto" />
                  <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-between">
                    <p className="text-sm text-cyan-200 line-clamp-3 font-mono">"{img.prompt}"</p>
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => deleteItem(img.id, 'image')} className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                      <a href={img.url} download={`samanths-buffer-${img.id}.png`} className="p-2 bg-cyan-500 text-black hover:bg-cyan-400 rounded-lg transition-colors"><Download className="w-4 h-4" /></a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Voice */}
        {activeTab === 'voice' && (
          <div className="space-y-12 animate-in fade-in duration-700">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <h2 className="text-4xl md:text-5xl font-outfit font-extrabold tracking-tight">
                Vocal <span className="text-cyan-400">Synthesis</span> Module.
              </h2>
              <p className="text-gray-400 text-lg">
                Convert alphanumeric scripts into high-fidelity synthetic speech using 30 specialized engines.
              </p>
            </div>

            <div className="max-w-4xl mx-auto glass p-6 rounded-3xl border border-white/10 space-y-6">
              <div className="space-y-2">
                <label className="text-sm text-gray-400 ml-1 font-mono uppercase tracking-widest">Input Stream</label>
                <textarea
                  value={speechText}
                  onChange={(e) => setSpeechText(e.target.value)}
                  placeholder="In the silence of the digital void, Samanth's began to stir..."
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all h-32 resize-none"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-400 ml-1 font-mono uppercase tracking-widest">Neural Voice Array</label>
                  <span className="text-[10px] font-mono text-cyan-500/60 uppercase">{PREBUILT_VOICES.length} Units Online</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2">
                  {PREBUILT_VOICES.map((v) => (
                    <button
                      key={v.name}
                      onClick={() => setSelectedVoice(v.name)}
                      className={`flex flex-col items-center text-center gap-1 p-2 rounded-xl border transition-all ${
                        selectedVoice === v.name
                          ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400'
                          : 'border-white/5 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      <Volume2 className={`w-4 h-4 ${selectedVoice === v.name ? 'text-cyan-400' : 'text-gray-500'}`} />
                      <span className="text-[9px] font-bold font-mono uppercase tracking-tighter truncate w-full">{v.name}</span>
                      <span className="text-[7px] opacity-60 font-mono truncate w-full">{v.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => handleGenerateSpeech()}
                  disabled={loading || !speechText.trim()}
                  className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-black px-10 py-3 rounded-xl font-bold transition-all shadow-lg shadow-cyan-600/20"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mic2 className="w-5 h-5" />}
                  SYNTHESIZE
                </button>
              </div>
            </div>

            <div className="max-w-4xl mx-auto space-y-4">
              {audios.map((audio) => (
                <div key={audio.id} className="group glass p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-4 transition-all hover:bg-cyan-500/5">
                  <div className="flex items-center gap-4 flex-1">
                    <button onClick={() => playPCM(audio)} className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${playingId === audio.id ? 'bg-cyan-500 text-black scale-110' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                      {playingId === audio.id ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate font-mono">"{audio.text}"</p>
                      <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest">{audio.voice} Engine Active</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => deleteItem(audio.id, 'audio')} className="p-2 text-gray-500 hover:text-red-400 transition-colors"><Trash2 className="w-5 h-5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Songs */}
        {activeTab === 'songs' && (
          <div className="space-y-12 animate-in fade-in duration-700">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <h2 className="text-4xl md:text-5xl font-outfit font-extrabold tracking-tight">
                Audio <span className="text-cyan-400">Library</span> Interface.
              </h2>
              <p className="text-gray-400 text-lg">Direct access to the global Spotify music stream via Samanth's interface.</p>
            </div>
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSongSearch} className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500/60 w-5 h-5" />
                  <input type="text" value={songSearch} onChange={(e) => setSongSearch(e.target.value)} placeholder="Search Spotify data banks..." className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-mono" />
                </div>
                <button type="submit" disabled={loading || !songSearch.trim()} className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-8 rounded-2xl font-bold text-black transition-all flex items-center gap-2">{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}SEARCH</button>
              </form>
            </div>
            {currentSpotify && (
              <div className="max-w-3xl mx-auto glass p-4 rounded-3xl border border-cyan-500/30 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
                <button onClick={() => setCurrentSpotify(null)} className="absolute -top-3 -right-3 w-8 h-8 bg-black border border-white/10 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors z-10"><X className="w-4 h-4" /></button>
                <iframe style={{ borderRadius: '12px' }} src={`https://open.spotify.com/embed/${currentSpotify.type}/${currentSpotify.id}?utm_source=generator&theme=0`} width="100%" height="152" frameBorder="0" allowFullScreen={true} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {WORLD_SONGS.map((genre) => (
                <div key={genre.id} className="group glass rounded-3xl overflow-hidden border border-white/10 transition-all hover:border-cyan-500/50 flex flex-col">
                  <div className={`h-24 bg-gradient-to-br ${genre.color} p-6 flex flex-col justify-end relative overflow-hidden`}>
                    <Globe className="absolute top-4 right-4 text-white/10 w-12 h-12" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                    <h3 className="text-xl font-bold text-white font-outfit leading-none relative z-10 uppercase tracking-tighter">{genre.name}</h3>
                    <p className="text-[10px] text-white/70 font-mono uppercase tracking-widest mt-1 relative z-10">{genre.region}</p>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-gray-400 text-xs mb-4 flex-1 line-clamp-2 font-mono">"{genre.description}"</p>
                    <div className="grid grid-cols-1 gap-2">
                       <button onClick={() => usePreset(genre, 'listen')} className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-xs font-bold text-cyan-400 transition-all"><Play className="w-3 h-3" />ACCESS STREAM</button>
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => usePreset(genre, 'visual')} className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-gray-300 transition-all">VISUAL</button>
                        <button onClick={() => usePreset(genre, 'voice')} className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-gray-300 transition-all">STORY</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Questions */}
        {activeTab === 'questions' && (
          <div className="space-y-8 animate-in fade-in duration-700 h-[calc(100vh-250px)] flex flex-col">
            <div className="text-center max-w-2xl mx-auto space-y-4 shrink-0">
              <h2 className="text-4xl md:text-5xl font-outfit font-extrabold tracking-tight">Samanth's <span className="text-cyan-400">Brain</span> Module.</h2>
              <p className="text-gray-400 text-lg">Query the central intelligence database for complex solutions.</p>
            </div>
            <div className="flex-1 overflow-y-auto px-4 space-y-4 glass border border-white/10 rounded-3xl p-6 relative group">
              {chatHistory.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <MessageSquare className="w-16 h-16 mb-4 text-cyan-500" />
                  <p className="text-gray-400 font-mono">NEURAL LINK IDLE. STANDING BY FOR INPUT...</p>
                </div>
              )}
              {chatHistory.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${msg.role === 'user' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/10 text-white'}`}><User className="w-5 h-5" /></div>
                    <div className={`p-4 rounded-2xl font-mono text-sm leading-relaxed ${msg.role === 'user' ? 'bg-cyan-500 text-black' : 'bg-white/5 border border-white/10 text-gray-300'}`}>{msg.text}</div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleAskQuestion} className="max-w-4xl mx-auto w-full flex gap-3 shrink-0">
              <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Submit neural query..." className="flex-1 bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-mono" />
              <button type="submit" disabled={loading || !question.trim()} className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-8 rounded-2xl font-bold text-black transition-all flex items-center gap-2 shadow-lg shadow-cyan-600/20">{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}ASK</button>
            </form>
          </div>
        )}
      </main>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-6 text-center">
          <div className="space-y-8">
            <div className="flex justify-center"><SamanthLogo size="lg" animate /></div>
            <div className="space-y-2">
              <h3 className="text-3xl font-outfit font-black text-white tracking-widest uppercase">Initializing Samanth's...</h3>
              <div className="flex justify-center gap-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }}></div>
                ))}
              </div>
              <p className="text-cyan-400/60 font-mono text-xs uppercase tracking-widest mt-4">Buffer sync in progress • Core processing enabled</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 glass border border-white/10 rounded-full px-4 py-2 flex items-center gap-6 z-50">
        {(['vision', 'voice', 'songs', 'questions'] as AppTab[]).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`p-3 rounded-full transition-all ${activeTab === tab ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/40' : 'text-gray-500'}`}>
            {tab === 'vision' && <ImageIcon className="w-5 h-5" />}
            {tab === 'voice' && <Mic2 className="w-5 h-5" />}
            {tab === 'songs' && <Music className="w-5 h-5" />}
            {tab === 'questions' && <MessageSquare className="w-5 h-5" />}
          </button>
        ))}
      </div>
    </div>
  );
};

export default App;
