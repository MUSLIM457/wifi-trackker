import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Sparkles, Bot, Copy, Volume2, Square, Wand2 } from 'lucide-react';
import { sendMessageToNexus } from '../services/geminiService';
import { ChatMessage, Tab } from '../types';
import { useSettings } from '../contexts/SettingsContext';

interface NexusChatProps {
    onNavigate?: (tab: Tab) => void;
}

export const NexusChatScreen: React.FC<NexusChatProps> = ({ onNavigate }) => {
  const { activeTheme } = useSettings();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'nexus',
      text: 'Ye pura app Tabssum Hussain ne banaya hai aur WIFI MAN team ne launch kiya hai. Main NEXUS 1.00 hoon – humara in-house AI. Ask me to scan your network or change the theme!',
      timestamp: Date.now()
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const replyText = await sendMessageToNexus(input);

    const nexusMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'nexus',
      text: replyText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, nexusMsg]);
    setIsLoading(false);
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
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    }
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google') && v.lang.includes('en')) || 
                           voices.find(v => v.lang.includes('IN')) || 
                           voices[0];
    
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.pitch = 1.0;
    utterance.rate = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="flex flex-col h-full relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[50%] bg-[var(--primary)] blur-[100px] opacity-10 pointer-events-none"></div>

      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[var(--primary)] to-[var(--secondary)] p-0.5 animate-pulse-fast">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                <Bot className="text-white" size={24} />
              </div>
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black"></div>
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-white tracking-wider flex items-center gap-2">
              NEXUS <span className="px-2 py-0.5 rounded bg-[var(--primary)]/20 text-[var(--primary)] text-[10px] font-tech uppercase">1.00</span>
            </h2>
            <p className="text-xs text-gray-400 font-tech">Created by Tabssum Hussain</p>
          </div>
        </div>
        
        <div className="flex gap-2">
            {onNavigate && (
                 <button 
                    onClick={() => onNavigate('theme-lab')}
                    className="px-3 py-1.5 bg-[var(--primary)]/20 border border-[var(--primary)] rounded-full flex items-center gap-2 hover:bg-[var(--primary)]/40 transition-colors"
                 >
                     <Wand2 size={12} className="text-[var(--primary)]" />
                     <span className="text-[10px] font-bold text-white uppercase">Design Mode</span>
                 </button>
            )}

            {isSpeaking && (
              <button 
                 onClick={stopSpeaking}
                 className="px-3 py-1.5 bg-red-500/20 border border-red-500 rounded-full flex items-center gap-2 animate-pulse"
              >
                 <Square size={12} className="fill-red-500 text-red-500" />
              </button>
            )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`
                max-w-[85%] rounded-2xl p-4 relative group
                ${msg.role === 'user' 
                  ? 'bg-[var(--primary)]/20 border border-[var(--primary)]/50 rounded-tr-none' 
                  : 'bg-white/5 border border-white/10 rounded-tl-none'}
              `}
            >
              <p className="text-sm font-body leading-relaxed text-gray-100 whitespace-pre-wrap">
                {msg.text}
              </p>
              
              {/* Message Actions */}
              {msg.role === 'nexus' && (
                <div className="absolute -bottom-6 left-0 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => speak(msg.text)} className="p-1 hover:text-[var(--primary)] text-gray-500 transition-colors">
                      <Volume2 size={14} />
                   </button>
                   <button onClick={() => navigator.clipboard.writeText(msg.text)} className="p-1 hover:text-[var(--primary)] text-gray-500 transition-colors">
                      <Copy size={14} />
                   </button>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 rounded-tl-none flex gap-2">
              <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-bounce" style={{animationDelay: '0s'}}></div>
              <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-bounce" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-bounce" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-black/40 backdrop-blur-lg border-t border-white/10 z-20">
        <div className="flex items-center gap-2 bg-white/5 rounded-full p-2 border border-white/10 focus-within:border-[var(--primary)] transition-colors">
          <button 
            onClick={handleMicClick}
            className={`p-3 rounded-full transition-all ${isListening ? 'bg-red-500/20 text-red-500 animate-pulse' : 'hover:bg-white/10 text-gray-400'}`}
          >
            <Mic size={20} />
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask NEXUS 1.00..."
            className="flex-1 bg-transparent border-none outline-none text-white font-body text-sm placeholder-gray-500"
          />
          
          <button 
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-3 rounded-full bg-[var(--primary)] text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_var(--primary)]"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};