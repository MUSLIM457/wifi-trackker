import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { GaugeStyle } from '../types';

interface SignalGaugeProps {
  signal: number; // -100 to -30
  ssid: string;
}

export const SignalGauge: React.FC<SignalGaugeProps> = ({ signal, ssid }) => {
  const { settings } = useSettings();
  const safeSignal = signal || -100;
  const percentage = Math.min(100, Math.max(0, ((safeSignal + 100) / 70) * 100));
  const colorVar = percentage > 80 ? 'var(--primary)' : percentage > 50 ? 'var(--secondary)' : '#ef4444';
  
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const style = settings.gaugeStyle;

  // Digital / Linear Style
  if (style === 'linear' || style === 'digital') {
      return (
          <div className="w-full py-10 px-4">
              <div className="flex justify-between items-end mb-2">
                  <h2 className="text-4xl font-display font-black text-white">{Math.round(safeSignal)} <span className="text-sm text-gray-400 font-tech">dBm</span></h2>
                  <span className="text-[var(--primary)] font-bold font-tech uppercase">{ssid}</span>
              </div>
              <div className="h-6 w-full bg-gray-800 rounded-full overflow-hidden relative border border-white/10">
                  <div className="absolute inset-0 bg-[var(--primary)]/20"></div>
                  <div 
                    className="h-full bg-gradient-to-r from-[var(--secondary)] to-[var(--primary)] transition-all duration-1000 ease-out relative"
                    style={{ width: `${percentage}%` }}
                  >
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_white]"></div>
                  </div>
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-2 uppercase">
                  <span>Weak (-100)</span>
                  <span>Perfect (-30)</span>
              </div>
          </div>
      );
  }

  // Radar Style
  if (style === 'radar') {
      return (
        <div className="relative flex flex-col items-center justify-center py-6">
             <div className="relative w-64 h-64 rounded-full border border-white/10 bg-[var(--primary)]/5 flex items-center justify-center overflow-hidden">
                 {/* Grid */}
                 <div className="absolute inset-0 border-[0.5px] border-white/5 rounded-full scale-75"></div>
                 <div className="absolute inset-0 border-[0.5px] border-white/5 rounded-full scale-50"></div>
                 <div className="absolute inset-0 border-[0.5px] border-white/5 rounded-full scale-25"></div>
                 
                 {/* Sweep */}
                 <div className="absolute w-full h-full bg-gradient-to-t from-transparent to-[var(--primary)]/30 animate-spin" style={{clipPath: 'polygon(50% 50%, 100% 50%, 100% 0, 50% 0)'}}></div>
                 
                 {/* Signal Blip */}
                 <div className="absolute w-4 h-4 bg-white rounded-full shadow-[0_0_15px_white] animate-pulse" 
                      style={{ 
                          top: '50%', 
                          left: '50%', 
                          transform: `translate(-50%, -50%) rotate(${Date.now() / 10}deg) translateY(-${percentage * 0.8}px)` 
                      }}>
                 </div>
                 
                 <div className="absolute z-10 text-center">
                    <div className="text-3xl font-display font-bold text-white">{Math.round(safeSignal)}</div>
                    <div className="text-[9px] uppercase tracking-widest text-[var(--secondary)]">Radar Active</div>
                 </div>
             </div>
             <h2 className="mt-4 text-xl font-display font-bold text-white">{ssid}</h2>
        </div>
      );
  }

  // Default Circular/Ring/Arc/Hologram
  return (
    <div className="relative flex flex-col items-center justify-center py-10 perspective-1000">
      
      {/* 3D Container */}
      <div className="relative w-72 h-72 flex items-center justify-center transform-style-3d group">
        
        {/* Shockwave Rings */}
        {settings.enableAnimations && (
            <>
                <div className="absolute inset-0 rounded-full border border-[var(--primary)] opacity-0 animate-shockwave pointer-events-none"></div>
                <div className="absolute inset-0 rounded-full border border-[var(--secondary)] opacity-0 animate-shockwave pointer-events-none" style={{animationDelay: '0.5s'}}></div>
            </>
        )}

        {/* Style: RING */}
        {style === 'ring' && (
            <>
                <div className="absolute inset-0 border-2 border-dashed border-gray-700 rounded-full animate-spin-slow opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <div className="absolute inset-6 border border-dotted border-gray-600 rounded-full animate-spin-reverse opacity-40"></div>
            </>
        )}

        {/* Style: HOLOGRAM */}
        {style === 'hologram' && (
             <div className="absolute inset-0 rounded-full border-4 border-[var(--primary)] opacity-20 blur-md animate-pulse"></div>
        )}
        
        {/* SVG Gauge */}
        <svg className="absolute w-full h-full transform -rotate-90 drop-shadow-[0_0_25px_rgba(var(--primary-rgb),0.6)]">
          <defs>
             <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--primary)" />
                <stop offset="100%" stopColor="var(--secondary)" />
             </linearGradient>
          </defs>
          <circle
            cx="144"
            cy="144"
            r={radius}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={style === 'arc' ? 4 : 8}
            fill="none"
          />
          <circle
            cx="144"
            cy="144"
            r={radius}
            stroke="url(#gaugeGrad)"
            strokeWidth={style === 'circular' ? 2 : 12}
            fill={style === 'circular' ? 'rgba(255,255,255,0.05)' : 'none'}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            style={{ filter: `drop-shadow(0 0 10px ${colorVar})` }}
          />
        </svg>

        {/* Particles */}
        {settings.enableAnimations && settings.animationIntensity !== 'low' && (
            <div className="absolute inset-0 animate-spin-slow">
                <div className="absolute top-0 left-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white]"></div>
                <div className="absolute bottom-10 right-10 w-1.5 h-1.5 bg-[var(--primary)] rounded-full shadow-[0_0_10px_var(--primary)]"></div>
            </div>
        )}

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 backdrop-blur-[2px] rounded-full">
          <div className="text-6xl font-display font-bold tracking-tighter text-white neon-text transform transition-transform group-hover:scale-110 duration-300">
            {Math.round(safeSignal)}
          </div>
          <div className="text-xs font-tech text-gray-400 tracking-widest uppercase mt-2">dBm Signal</div>
          
          <div className={`mt-3 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/10 bg-black/40 backdrop-blur-md shadow-lg`}>
            {percentage > 80 ? 'Excellent' : percentage > 60 ? 'Good' : percentage > 30 ? 'Fair' : 'Weak'}
          </div>
        </div>
      </div>

      <div className="mt-8 text-center relative">
        <div className="absolute -inset-4 bg-[var(--primary)] opacity-10 blur-xl rounded-full"></div>
        <h2 className="relative text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] tracking-wide">
          {ssid}
        </h2>
        <p className="relative text-xs text-gray-400 font-tech mt-2 tracking-[0.3em] uppercase opacity-70">
          Target Access Point
        </p>
      </div>
    </div>
  );
};