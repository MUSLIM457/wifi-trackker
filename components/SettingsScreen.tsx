import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { APP_THEMES, AppIcon, CardStyle, GaugeStyle, SoundPack, FontFamily, ParticleType, AnimationIntensity } from '../types';
import { Palette, Layers, Volume2, Type, Smartphone, Save, RotateCcw, Download, Upload, Monitor, Check } from 'lucide-react';

const LabSection: React.FC<{ title: string; icon: React.ElementType; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
    <div className="space-y-4 mb-8">
        <h3 className="text-xs font-tech font-bold uppercase tracking-[0.2em] text-[var(--secondary)] flex items-center gap-2 border-b border-white/10 pb-2">
            <Icon size={14} /> {title}
        </h3>
        {children}
    </div>
);

export const SettingsScreen: React.FC = () => {
    const { settings, updateSettings, setTheme, activeThemeId, resetToDefaults, exportTheme, importTheme } = useSettings();
    const [importData, setImportData] = useState('');
    const [showImport, setShowImport] = useState(false);

    return (
        <div className="px-6 py-6 pb-32 animate-in slide-in-from-right duration-500">
            <div className="mb-8 relative overflow-hidden p-6 rounded-3xl border border-[var(--primary)]/30 bg-[var(--primary)]/5 group">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)] blur-[60px] opacity-20"></div>
                 <h1 className="text-3xl font-display font-black italic text-white tracking-tighter">
                    CUSTOMIZATION <span className="text-[var(--primary)]">LAB</span>
                 </h1>
                 <p className="text-[10px] font-tech text-gray-400 mt-2 uppercase tracking-widest max-w-[200px]">
                    Design your ultimate WiFi command center.
                 </p>
                 <div className="absolute bottom-4 right-4 flex gap-2">
                     <button onClick={resetToDefaults} className="p-2 rounded-full bg-white/5 hover:bg-red-500/20 hover:text-red-500 transition-colors" title="Reset">
                        <RotateCcw size={16} />
                     </button>
                     <button onClick={() => {
                         const data = exportTheme();
                         navigator.clipboard.writeText(data);
                         alert("Theme copied to clipboard!");
                     }} className="p-2 rounded-full bg-white/5 hover:bg-[var(--primary)] transition-colors" title="Export Theme">
                        <Save size={16} />
                     </button>
                 </div>
            </div>

            <LabSection title="Interface Style" icon={Palette}>
                <div className="grid grid-cols-3 gap-2">
                    {Object.values(APP_THEMES).map(t => (
                        <button 
                            key={t.id}
                            onClick={() => setTheme(t.id)}
                            className={`h-12 rounded-xl relative overflow-hidden border ${activeThemeId === t.id ? 'border-[var(--primary)] shadow-[0_0_10px_var(--primary)]' : 'border-white/10 opacity-60'}`}
                            style={{ background: `linear-gradient(135deg, ${t.bg}, ${t.primary})` }}
                        >
                            <span className="absolute bottom-1 left-2 text-[8px] font-bold uppercase text-white shadow-black drop-shadow-md">{t.name}</span>
                        </button>
                    ))}
                </div>
                
                <div className="mt-4">
                    <label className="text-[10px] text-gray-400 uppercase font-bold">Card Style</label>
                    <div className="flex gap-2 overflow-x-auto pb-2 mt-2 no-scrollbar">
                        {['glass', 'neumorphism', 'cyberpunk', 'minimal', 'flat', 'neon'].map((style) => (
                             <button
                                key={style}
                                onClick={() => updateSettings({ cardStyle: style as CardStyle })}
                                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase border whitespace-nowrap ${settings.cardStyle === style ? 'bg-[var(--primary)] border-[var(--primary)] text-white' : 'border-white/10 text-gray-400'}`}
                             >
                                {style}
                             </button>
                        ))}
                    </div>
                </div>
            </LabSection>

            <LabSection title="Visual FX" icon={Layers}>
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-[10px] text-gray-400 uppercase font-bold mb-2">
                             <span>Gauge Style</span>
                             <span className="text-[var(--primary)]">{settings.gaugeStyle}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {['circular', 'ring', 'radar', 'digital'].map(s => (
                                <button
                                    key={s}
                                    onClick={() => updateSettings({ gaugeStyle: s as GaugeStyle })}
                                    className={`h-10 rounded-lg border flex items-center justify-center ${settings.gaugeStyle === s ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-white' : 'border-white/10 text-gray-500'}`}
                                >
                                    <div className="w-4 h-4 rounded-full border-2 border-current"></div>
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div>
                        <div className="flex justify-between text-[10px] text-gray-400 uppercase font-bold mb-2">
                             <span>Particle Engine</span>
                             <span className="text-[var(--primary)]">{settings.particleType}</span>
                        </div>
                        <div className="flex gap-2">
                             {['stars', 'hexagons', 'rain', 'fireflies'].map(p => (
                                 <button
                                    key={p}
                                    onClick={() => updateSettings({ particleType: p as ParticleType })}
                                    className={`flex-1 py-2 rounded-lg text-[9px] font-bold uppercase border ${settings.particleType === p ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-white' : 'border-white/10 text-gray-600'}`}
                                 >
                                    {p}
                                 </button>
                             ))}
                        </div>
                    </div>
                </div>
            </LabSection>

            <LabSection title="Audio & Haptics" icon={Volume2}>
                 <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="text-[10px] text-gray-400 uppercase font-bold">Sound Pack</label>
                          <select 
                             value={settings.soundPack}
                             onChange={(e) => updateSettings({ soundPack: e.target.value as SoundPack })}
                             className="w-full mt-2 bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white outline-none focus:border-[var(--primary)]"
                          >
                              <option value="cyber">Cyber</option>
                              <option value="gaming">Gaming</option>
                              <option value="retro">Retro</option>
                              <option value="silent">Silent</option>
                          </select>
                      </div>
                      <div className="flex flex-col gap-2 pt-2">
                          <button 
                             onClick={() => updateSettings({ enableSounds: !settings.enableSounds })}
                             className={`flex items-center justify-between p-2 rounded-lg border ${settings.enableSounds ? 'border-green-500/50 bg-green-500/10' : 'border-white/10'}`}
                          >
                             <span className="text-[10px] uppercase font-bold">SFX</span>
                             <div className={`w-2 h-2 rounded-full ${settings.enableSounds ? 'bg-green-500' : 'bg-gray-600'}`}></div>
                          </button>
                          <button 
                             onClick={() => updateSettings({ enableHaptics: !settings.enableHaptics })}
                             className={`flex items-center justify-between p-2 rounded-lg border ${settings.enableHaptics ? 'border-green-500/50 bg-green-500/10' : 'border-white/10'}`}
                          >
                             <span className="text-[10px] uppercase font-bold">Vibration</span>
                             <div className={`w-2 h-2 rounded-full ${settings.enableHaptics ? 'bg-green-500' : 'bg-gray-600'}`}></div>
                          </button>
                      </div>
                 </div>
            </LabSection>

            <LabSection title="Typography" icon={Type}>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {['Rajdhani', 'Orbitron', 'Exo 2', 'Inter', 'Roboto Mono'].map(font => (
                        <button
                            key={font}
                            onClick={() => updateSettings({ fontFamily: font as FontFamily })}
                            className={`px-4 py-3 rounded-xl border whitespace-nowrap text-xs transition-all ${settings.fontFamily === font ? 'bg-white text-black border-white' : 'border-white/10 text-gray-400'}`}
                            style={{ fontFamily: font }}
                        >
                            Aa {font}
                        </button>
                    ))}
                </div>
            </LabSection>

            <LabSection title="App Identity" icon={Smartphone}>
                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                    {['default', 'neon', 'matrix', 'gold', 'stealth', 'crimson'].map(icon => (
                        <button
                            key={icon}
                            onClick={() => updateSettings({ appIcon: icon as AppIcon })}
                            className={`min-w-[60px] flex flex-col items-center gap-2 group`}
                        >
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${settings.appIcon === icon ? 'ring-2 ring-[var(--primary)] ring-offset-2 ring-offset-black' : ''} ${
                                icon === 'default' ? 'bg-gradient-to-br from-purple-600 to-blue-600' :
                                icon === 'neon' ? 'bg-gradient-to-br from-pink-500 to-cyan-500' :
                                icon === 'matrix' ? 'bg-gradient-to-br from-green-500 to-black' :
                                icon === 'gold' ? 'bg-gradient-to-br from-yellow-400 to-orange-600' :
                                icon === 'crimson' ? 'bg-gradient-to-br from-red-600 to-black' :
                                'bg-gray-800'
                            }`}>
                                <div className="text-white font-display font-black text-xl">W</div>
                            </div>
                            <span className="text-[9px] uppercase font-bold text-gray-500">{icon}</span>
                        </button>
                    ))}
                </div>
            </LabSection>

            {/* Theme Import/Export */}
            <div className="mt-8">
                 <button 
                    onClick={() => setShowImport(!showImport)}
                    className="w-full py-3 rounded-xl border border-white/10 bg-white/5 text-xs uppercase font-bold tracking-widest hover:bg-white/10 flex items-center justify-center gap-2"
                 >
                    {showImport ? <Upload size={14} /> : <Download size={14} />}
                    {showImport ? 'Close Import Tool' : 'Import / Export Theme'}
                 </button>
                 
                 {showImport && (
                     <div className="mt-4 p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
                         <textarea 
                            value={importData}
                            onChange={(e) => setImportData(e.target.value)}
                            placeholder="Paste theme code here..."
                            className="w-full bg-transparent border border-white/10 rounded-lg p-2 text-[10px] font-mono h-20 outline-none focus:border-[var(--primary)]"
                         />
                         <div className="flex gap-2">
                             <button 
                                onClick={() => {
                                    if(importTheme(importData)) {
                                        alert("Theme loaded successfully!");
                                        setImportData('');
                                    } else {
                                        alert("Invalid theme code");
                                    }
                                }}
                                className="flex-1 py-2 bg-[var(--primary)] rounded-lg text-xs font-bold uppercase"
                             >
                                Load
                             </button>
                             <button 
                                onClick={() => {
                                    const code = exportTheme();
                                    setImportData(code);
                                    navigator.clipboard.writeText(code);
                                }}
                                className="flex-1 py-2 bg-white/10 rounded-lg text-xs font-bold uppercase"
                             >
                                Generate Code
                             </button>
                         </div>
                     </div>
                 )}
            </div>

            <div className="mt-12 text-center space-y-1 opacity-50">
                 <p className="text-[10px] font-display font-bold text-gray-400">© 2025 WIFI MAN</p>
                 <p className="text-[9px] font-tech">Created by Tabssum Hussain • Powered by NEXUS 1.00</p>
                 <p className="text-[8px] font-mono pt-1">v2.0.0-PRO-BUILD</p>
            </div>
        </div>
    );
};