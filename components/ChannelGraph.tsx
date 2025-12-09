import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { WifiNetwork } from '../types';

interface ChannelGraphProps {
  networks: WifiNetwork[];
  band: '2.4' | '5';
}

export const ChannelGraph: React.FC<ChannelGraphProps> = ({ networks, band }) => {
  
  const data = useMemo(() => {
    const relevantNetworks = networks.filter(n => 
        band === '2.4' ? n.channel <= 14 : n.channel > 14
    );

    const xMin = band === '2.4' ? 1 : 36;
    const xMax = band === '2.4' ? 14 : 165;
    const step = band === '2.4' ? 0.5 : 2; 

    const chartData = [];

    for (let x = xMin; x <= xMax; x += step) {
      const point: any = { name: x };
      relevantNetworks.forEach(net => {
        const channelWidth = band === '2.4' ? 2.5 : (net.width / 20) * 2;
        const dist = Math.abs(x - net.channel);
        if (dist < channelWidth) {
            const peakHeight = 100 + net.signal;
            const curveVal = peakHeight * (1 - Math.pow(dist/channelWidth, 2));
            if (curveVal > 0) point[net.ssid] = curveVal;
        }
      });
      chartData.push(point);
    }
    return chartData;
  }, [networks, band]);

  return (
    <div className="w-full h-80 glass-card rounded-3xl p-6 relative overflow-hidden group hover:border-[var(--secondary)] transition-colors duration-500">
      
      {/* Holographic Shimmer Overlay */}
      <div className="absolute inset-0 holographic opacity-10 pointer-events-none"></div>

      {/* Decorative Tech Corners */}
      <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-[var(--primary)] opacity-60 rounded-tl-2xl"></div>
      <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[var(--secondary)] opacity-60 rounded-tr-2xl"></div>
      <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-[var(--secondary)] opacity-60 rounded-bl-2xl"></div>
      <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-[var(--primary)] opacity-60 rounded-br-2xl"></div>

      <div className="flex justify-between items-center mb-6 relative z-10">
         <h3 className="text-base font-display font-bold text-gray-200 uppercase tracking-widest flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[var(--primary)] animate-pulse shadow-[0_0_10px_var(--primary)]"></span>
            {band}GHz Spectrum
         </h3>
         <div className="flex items-center gap-2">
            <span className="text-[10px] font-tech text-[var(--secondary)] border border-[var(--secondary)] px-3 py-1 rounded-full uppercase tracking-widest bg-[var(--secondary)]/10">Real-time</span>
         </div>
      </div>

      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
             <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
             </filter>
             {networks.map((net, i) => (
                <linearGradient key={net.ssid} id={`grad${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={i === 0 ? 'var(--primary)' : 'var(--secondary)'} stopOpacity={0.8}/>
                  <stop offset="100%" stopColor={i === 0 ? 'var(--primary)' : 'var(--secondary)'} stopOpacity={0.1}/>
                </linearGradient>
             ))}
          </defs>
          <XAxis 
            dataKey="name" 
            type="number" 
            domain={['dataMin', 'dataMax']} 
            tick={{fontSize: 10, fill: '#64748b', fontFamily: 'Rajdhani'}} 
            tickCount={band === '2.4' ? 14 : 8}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide domain={[0, 100]} />
          
          {networks.filter(n => band === '2.4' ? n.channel <= 14 : n.channel > 14).map((net, i) => (
            <Area 
                key={net.ssid}
                type="monotone" 
                dataKey={net.ssid} 
                stroke={i === 0 ? 'var(--primary)' : 'var(--secondary)'}
                fill={`url(#grad${i})`}
                strokeWidth={3}
                animationDuration={1000}
                filter="url(#glow)"
                fillOpacity={1}
                className="animate-breathe origin-bottom"
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};