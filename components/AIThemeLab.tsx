import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { generateThemeFromPrompt } from '../services/geminiService';
import { Mic, Send, Wand2, RefreshCw, Save, Trash2, RotateCcw, Play, Check } from 'lucide-react';
import { AppSettings } from '../types';

export const AIThemeLab: React.FC = () => {
  const { updateSettings, resetToDefaults, saveCurrentTheme, savedThemes, applySavedTheme, deleteSavedTheme } = useSettings();
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastPrompt, setLastPrompt] = useState('');

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setIsGenerating(true);
    setLastPrompt(input);
    
    const newSettings = await generateThemeFromPrompt(input);
    
    if (newSettings) {
        updateSettings(newSettings as Partial<AppSettings>);
    } else {
        alert("NEXUS could not generate a theme. Try again.");
    }
    
    setIsGenerating(false);
  };

  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Browser doesn't support speech recognition.");
      return;
    }
    
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognition.start();
      recognition.onresult = (event: any) => {
        const speechResult = event.results[0][0].transcript;
        setInput(speechResult);
        handleGenerate(); // Auto generate on voice
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    }
  };

  const PRESETS = [
    "Cyberpunk 2077 Night City style",
    "Minimalist White & Grey iOS 18",
    "Matrix Green Code rain",
    "Iron Man HUD Red & Gold",
    "Deep Ocean Blue Calm",
    "Retro Vaporwave 80s Purple",
    "Military Stealth Tactical Green"
  ];

  return (
    <div className="h-full flex flex-col relative px-6 py-6 overflow-y-auto no-scrollbar pb-32">
       
       {/* Hero Section */}
       <div className="text-center mb-8 relative">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[var(--primary)] blur-[100px] opacity-20 pointer-events-none"></div>
           <h1 className="text-4xl font-display font-black italic text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 relative z-10">
              AI THEME <span className="text-[var(--primary)]">LAB</span>
           </h1>
           <p className="text-[10px] font-tech text-[var(--secondary)] uppercase tracking-[0.3em] font-bold mt-2">
              Powered by NEXUS 1.00
           </p>
       </div>

       {/* Input Area */}
       <div className="relative z-20 mb-8">
           <div className="glass-panel p-2 rounded-2xl flex items-center gap-2 border border-[var(--primary)]/30 shadow-[0_0_20px_rgba(var(--primary-rgb),0.2)]">
                <button 
                    onClick={handleMicClick}
                    className={`p-4 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                >
                    <Mic size={20} />
                </button>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                    placeholder="Describe your dream theme..."
                    className="flex-1 bg-transparent border-none outline-none text-white font-body text-sm placeholder-gray-500 h-full"
                />
                <button 
                    onClick={handleGenerate}
                    disabled={isGenerating || !input.trim()}
                    className="p-4 rounded-xl bg-[var(--primary)] text-white hover:opacity-90 disabled:opacity-50 transition-all shadow-lg"
                >
                    {isGenerating ? <RefreshCw size={20} className="animate-spin" /> : <Wand2 size={20} />}
                </button>
           </div>
           
           {/* Chips */}
           <div className="flex gap-2 overflow-x-auto mt-4 pb-2 no-scrollbar">
               {PRESETS.map((preset, i) => (
                   <button
                      key={i}
                      onClick={() => { setInput(preset); handleGenerate(); }}
                      className="whitespace-nowrap px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase hover:bg-[var(--primary)]/20 hover:border-[var(--primary)] transition-all"
                   >
                       {preset}
                   </button>
               ))}
           </div>
       </div>

       {/* Controls */}
       <div className="grid grid-cols-2 gap-4 mb-8">
           <button 
              onClick={() => {
                  const name = prompt("Name your theme:", lastPrompt || "My Custom Theme");
                  if (name) saveCurrentTheme(name);
              }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 hover:bg-green-500/20 hover:border-green-500 transition-all group"
           >
               <Save size={18} className="group-hover:text-green-500" />
               <span className="text-xs font-bold uppercase">Save Theme</span>
           </button>
           
           <button 
              onClick={resetToDefaults}
              className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 hover:bg-red-500/20 hover:border-red-500 transition-all group"
           >
               <RotateCcw size={18} className="group-hover:text-red-500" />
               <span className="text-xs font-bold uppercase">Reset Original</span>
           </button>
       </div>

       {/* Saved Themes */}
       {savedThemes.length > 0 && (
           <div className="space-y-4">
               <h3 className="text-xs font-tech font-bold uppercase tracking-widest text-gray-500 border-b border-white/10 pb-2">Your Creations</h3>
               <div className="grid gap-3">
                   {savedThemes.map((theme) => (
                       <div key={theme.id} className="glass-card p-4 rounded-xl flex items-center justify-between group">
                           <div className="flex items-center gap-3">
                               <div 
                                  className="w-10 h-10 rounded-lg shadow-lg"
                                  style={{ background: `linear-gradient(135deg, ${theme.settings.customTheme?.bg || '#000'}, ${theme.settings.customTheme?.primary || '#fff'})` }}
                               ></div>
                               <div>
                                   <h4 className="font-display font-bold text-sm text-white">{theme.name}</h4>
                                   <p className="text-[10px] text-gray-500 font-mono">{new Date(theme.createdAt).toLocaleDateString()}</p>
                               </div>
                           </div>
                           <div className="flex gap-2">
                               <button 
                                  onClick={() => applySavedTheme(theme)}
                                  className="p-2 rounded-lg bg-white/5 hover:bg-green-500/20 text-gray-400 hover:text-green-500"
                                  title="Apply"
                               >
                                   <Play size={16} fill="currentColor" />
                               </button>
                               <button 
                                  onClick={() => deleteSavedTheme(theme.id)}
                                  className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-500"
                                  title="Delete"
                               >
                                   <Trash2 size={16} />
                               </button>
                           </div>
                       </div>
                   ))}
               </div>
           </div>
       )}

    </div>
  );
};