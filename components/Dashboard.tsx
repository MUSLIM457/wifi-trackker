import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { WifiNetwork, DashboardItemType, DashboardItem } from '../types';
import { SignalGauge } from './SignalGauge';
import { Wifi, ShieldCheck, Smartphone, Move, Eye, EyeOff, ArrowUp, ArrowDown } from 'lucide-react';

interface DashboardProps {
    primaryNetwork: WifiNetwork;
}

export const Dashboard: React.FC<DashboardProps> = ({ primaryNetwork }) => {
    const { settings, updateSettings } = useSettings();
    const [editMode, setEditMode] = useState(false);
    const layout = settings.dashboardLayout;

    const handleReorder = (index: number, direction: 'up' | 'down') => {
        const newLayout = [...layout];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        
        if (targetIndex >= 0 && targetIndex < newLayout.length) {
            [newLayout[index], newLayout[targetIndex]] = [newLayout[targetIndex], newLayout[index]];
            // Update order property
            newLayout.forEach((item, idx) => item.order = idx);
            updateSettings({ dashboardLayout: newLayout });
        }
    };

    const toggleVisibility = (id: DashboardItemType) => {
        const newLayout = layout.map(item => 
            item.id === id ? { ...item, visible: !item.visible } : item
        );
        updateSettings({ dashboardLayout: newLayout });
    };

    const renderItem = (item: DashboardItem, index: number) => {
        const content = () => {
            switch(item.id) {
                case 'connected_banner':
                    return (
                        <div className="glass-panel p-4 rounded-xl border-l-4 border-l-[var(--primary)] relative overflow-hidden group">
                           <div className="absolute inset-0 bg-gradient-to-r from-[var(--primary)]/20 to-transparent opacity-50 blur-xl"></div>
                           <div className="relative z-10">
                             <div className="flex justify-between items-start">
                                <p className="text-[10px] font-tech uppercase tracking-widest text-[var(--secondary)] mb-1 font-bold flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                  Currently Connected
                                </p>
                                <span className="text-[9px] bg-white/10 px-2 py-0.5 rounded text-gray-300">HEALTH: 98%</span>
                             </div>
                             <h2 className="text-xl font-display font-bold text-white tracking-wide truncate">
                                {primaryNetwork.ssid}
                             </h2>
                             <div className="flex items-center gap-4 mt-2 text-xs font-mono text-gray-300">
                                <span className="flex items-center gap-1"><Wifi size={12} /> {Math.round(primaryNetwork.signal)} dBm</span>
                                <span>{primaryNetwork.frequency > 5000 ? '5 GHz' : '2.4 GHz'}</span>
                                <span>CH {primaryNetwork.channel}</span>
                             </div>
                           </div>
                           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                             <Wifi size={48} />
                           </div>
                        </div>
                    );
                case 'signal_gauge':
                    return <SignalGauge signal={primaryNetwork.signal} ssid={primaryNetwork.ssid} />;
                case 'info_grid':
                    return (
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { title: 'Frequency', val: `${(primaryNetwork.frequency / 1000).toFixed(1)} GHz` },
                                { title: 'Channel', val: `${primaryNetwork.channel}` },
                                { title: 'IP Address', val: '192.168.1.15' },
                                { title: 'Gateway', val: '192.168.1.1' },
                            ].map((info, i) => (
                                <div key={i} className="glass-card p-4 rounded-2xl relative overflow-hidden group border-l-2 border-transparent hover:border-l-[var(--primary)]">
                                    <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <Smartphone size={40} />
                                    </div>
                                    <span className="text-[10px] text-gray-400 font-tech uppercase tracking-widest font-bold">{info.title}</span>
                                    <div className="text-lg font-display font-bold text-white mt-1 group-hover:text-[var(--primary)] transition-colors">{info.val}</div>
                                </div>
                            ))}
                        </div>
                    );
                case 'security_card':
                    return (
                        <div className="glass-card p-6 rounded-3xl flex items-center justify-between border-l-4 border-l-green-500 shadow-[0_0_20px_rgba(34,197,94,0.1)] relative overflow-hidden">
                            <div className="relative z-10">
                                <span className="text-[10px] text-gray-400 font-tech uppercase tracking-widest font-bold">Security Protocol</span>
                                <div className="font-display font-bold text-xl mt-1 text-white">{primaryNetwork.security}</div>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                                <ShieldCheck className="text-green-400" size={24} />
                            </div>
                        </div>
                    );
                default:
                    return null;
            }
        };

        if (!item.visible && !editMode) return null;

        return (
            <div key={item.id} className={`relative transition-all duration-300 ${editMode ? 'scale-[0.98] border border-dashed border-[var(--primary)]/50 rounded-xl p-2 bg-black/40 mb-4' : 'mb-6'}`}>
                {editMode && (
                    <div className="absolute -top-3 -right-3 z-50 flex gap-1">
                         <button 
                            onClick={() => handleReorder(index, 'up')} 
                            className="w-8 h-8 rounded-full bg-gray-800 border border-white/20 flex items-center justify-center hover:bg-[var(--primary)]"
                            disabled={index === 0}
                        >
                            <ArrowUp size={14} />
                         </button>
                         <button 
                            onClick={() => handleReorder(index, 'down')} 
                            className="w-8 h-8 rounded-full bg-gray-800 border border-white/20 flex items-center justify-center hover:bg-[var(--primary)]"
                            disabled={index === layout.length - 1}
                        >
                            <ArrowDown size={14} />
                         </button>
                         <button 
                            onClick={() => toggleVisibility(item.id)} 
                            className={`w-8 h-8 rounded-full border border-white/20 flex items-center justify-center ${item.visible ? 'bg-green-600' : 'bg-red-600'}`}
                        >
                            {item.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                         </button>
                    </div>
                )}
                <div className={!item.visible ? 'opacity-30 grayscale pointer-events-none' : ''}>
                    {content()}
                </div>
            </div>
        );
    };

    return (
        <div className="px-6 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
             <div className="flex justify-end mb-2">
                 <button 
                    onClick={() => setEditMode(!editMode)}
                    className={`text-[10px] uppercase font-bold tracking-widest flex items-center gap-2 px-3 py-1 rounded-full border transition-all ${editMode ? 'bg-[var(--primary)] text-white border-[var(--primary)]' : 'text-gray-500 border-white/10 hover:border-white/30'}`}
                 >
                    <Move size={12} /> {editMode ? 'Done Editing' : 'Edit Layout'}
                 </button>
             </div>
             {layout.map((item, index) => renderItem(item, index))}
        </div>
    );
};