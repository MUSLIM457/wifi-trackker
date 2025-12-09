import React, { useState, useEffect, useRef } from 'react';
import { SpeedTestResult } from '../types';
import { Play, RotateCcw, Activity, ArrowDown, ArrowUp } from 'lucide-react';

export const SpeedTest: React.FC = () => {
  const [result, setResult] = useState<SpeedTestResult>({
    download: 0, upload: 0, ping: 0, jitter: 0, status: 'idle', progress: 0
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startTest = () => {
    setResult(prev => ({ ...prev, status: 'running', progress: 0, download: 0, upload: 0 }));
  };

  useEffect(() => {
    if (result.status !== 'running') return;
    let progress = 0;
    const interval = setInterval(() => {
      progress += 1;
      setResult(prev => {
        let newValues = { ...prev };
        if (progress < 20) {
           newValues.ping = Math.floor(10 + Math.random() * 5);
           newValues.jitter = Math.floor(Math.random() * 3);
        } else if (progress < 60) {
           const targetDl = 850; // Boosted for effect
           newValues.download = prev.download + (targetDl - prev.download) * 0.1 + (Math.random() * 20 - 10);
        } else if (progress < 100) {
           const targetUl = 120;
           newValues.upload = prev.upload + (targetUl - prev.upload) * 0.1 + (Math.random() * 5 - 2.5);
        }
        if (progress >= 100) {
            clearInterval(interval);
            return { ...newValues, status: 'complete', progress: 100, download: 862.4, upload: 125.1 };
        }
        return { ...newValues, progress };
      });
    }, 50);
    return () => clearInterval(interval);
  }, [result.status]);

  // Canvas drawing: Gauge + Lightning
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const r = width / 2 - 20;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Track
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0.75 * Math.PI, 2.25 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Progress
    const activeVal = result.progress < 60 ? result.download : result.upload;
    const maxVal = result.progress < 60 ? 1000 : 200; 
    const percent = Math.min(1, Math.max(0, activeVal / maxVal));
    
    const startAngle = 0.75 * Math.PI;
    const endAngle = startAngle + (1.5 * Math.PI * percent);

    const gradient = ctx.createLinearGradient(0, height, width, 0);
    gradient.addColorStop(0, '#a855f7'); 
    gradient.addColorStop(1, '#3b82f6');

    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 25;
    ctx.shadowColor = '#3b82f6';
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Lightning Effect if High Speed
    if (activeVal > 400 && result.status === 'running') {
        ctx.save();
        ctx.beginPath();
        let lx = cx;
        let ly = cy - r + 10;
        ctx.moveTo(lx, ly);
        for(let i=0; i<5; i++) {
            lx += (Math.random() - 0.5) * 40;
            ly += 20;
            ctx.lineTo(lx, ly);
        }
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fff';
        ctx.stroke();
        ctx.restore();
    }

  }, [result.download, result.upload, result.progress, result.status]);

  return (
    <div className="flex flex-col items-center h-full relative z-10 justify-center">
      
      {/* Gauge Area */}
      <div className="relative mb-12 group">
        <canvas ref={canvasRef} width={300} height={300} className="relative z-10" />
        
        {/* Pulse effect */}
        {result.status === 'running' && (
            <div className="absolute inset-4 rounded-full border-4 border-[var(--primary)] opacity-0 animate-shockwave"></div>
        )}

        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
             <span className="text-[var(--secondary)] text-sm font-tech tracking-wider uppercase mb-2 animate-pulse font-bold">
                {result.progress < 60 ? 'Download Speed' : 'Upload Speed'}
             </span>
             <div className="flex items-baseline neon-text scale-110">
                <span className="text-7xl font-display font-black text-white tracking-tighter">
                    {result.progress < 60 
                        ? result.download.toFixed(0) 
                        : result.upload.toFixed(0)}
                </span>
             </div>
             <span className="text-gray-400 text-sm mt-2 font-tech uppercase tracking-[0.3em] font-bold">Mbps</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 w-full px-2 mb-10">
        {[
          { label: 'PING', val: result.ping.toFixed(0), unit: 'ms', icon: Activity, col: 'text-gray-300' },
          { label: 'DOWN', val: result.download.toFixed(0), unit: 'Mbps', icon: ArrowDown, col: 'text-[var(--primary)]' },
          { label: 'UP', val: result.upload.toFixed(0), unit: 'Mbps', icon: ArrowUp, col: 'text-[var(--secondary)]' }
        ].map((item, i) => (
            <div key={i} className="glass-card p-5 rounded-2xl flex flex-col items-center justify-center border-t border-white/10 hover:border-[var(--primary)] transition-colors">
                <div className={`flex items-center gap-2 ${item.col} mb-2 opacity-90`}>
                    <item.icon size={16} />
                    <span className="text-[10px] font-tech font-bold uppercase tracking-widest">{item.label}</span>
                </div>
                <span className="text-2xl font-display font-bold">{item.val}</span>
            </div>
        ))}
      </div>

      {/* Action Button */}
      <button 
        onClick={startTest}
        disabled={result.status === 'running'}
        className={`
            relative group overflow-hidden rounded-full p-0.5 transition-all duration-300
            ${result.status === 'running' ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}
        `}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] animate-spin-slow opacity-80 blur-md"></div>
        <div className="relative bg-[#050510] rounded-full px-12 py-5 flex items-center gap-4 border border-white/10 z-10 group-hover:bg-opacity-80 transition-all">
             {result.status === 'running' ? (
                <span className="text-white font-tech uppercase tracking-widest text-sm animate-pulse">Running Diagnostics...</span>
             ) : (
                <>
                   <Play className="w-5 h-5 text-[var(--primary)] fill-current" />
                   <span className="text-white font-display font-bold tracking-[0.2em] text-sm uppercase">Start Test</span>
                </>
             )}
        </div>
      </button>
    </div>
  );
};