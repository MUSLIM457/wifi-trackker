import React, { useState, useEffect } from 'react';
import { Wifi, BarChart2, Zap, Settings as SettingsIcon, ShieldCheck, Activity, Layers, Smartphone, RefreshCw, Bot, ArrowLeft, Radar, Map, Network, Sliders, Wand2 } from 'lucide-react';
import { WifiNetwork, Tab, AIAnalysisResult } from './types';
import { generateMockNetworks, simulateSignalFluctuation } from './services/mockWifiService';
import { ChannelGraph } from './components/ChannelGraph';
import { SpeedTest } from './components/SpeedTest';
import { analyzeNetworkWithGemini } from './services/geminiService';
import { AnimatedBackground } from './components/AnimatedBackground';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SettingsProvider, useSettings } from './contexts/SettingsContext';
import { SettingsScreen } from './components/SettingsScreen';
import { NexusChatScreen } from './components/NexusChatScreen';
import { AIThemeLab } from './components/AIThemeLab';
import { Dashboard } from './components/Dashboard';

const AppContent: React.FC = () => {
  const { activeTheme: theme, settings, activeThemeId } = useSettings();
  
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [networks, setNetworks] = useState<WifiNetwork[]>([]);
  const [analysis, setAnalysis] = useState<AIAnalysisResult>({
      recommendation: '',
      bestChannel24: 0,
      bestChannel5: 0,
      loading: false
  });
  
  useEffect(() => {
    setNetworks(generateMockNetworks());
    const interval = setInterval(() => {
        setNetworks(prev => simulateSignalFluctuation(prev));
    }, settings.refreshRate * 1000);
    return () => clearInterval(interval);
  }, [settings.refreshRate]);

  const runAnalysis = async () => {
    setAnalysis(prev => ({ ...prev, loading: true }));
    const resultText = await analyzeNetworkWithGemini(networks);
    setAnalysis({
        recommendation: resultText,
        bestChannel24: 1,
        bestChannel5: 36,
        loading: false
    });
  };

  const primaryNetwork: WifiNetwork = networks[0] || { 
    ssid: 'Scanning...', bssid: '00:00:00:00:00:00', signal: -100, channel: 0, frequency: 0, security: 'None', width: 0, vendor: '' 
  };

  return (
    <div className="flex flex-col h-screen w-full font-body selection:bg-[var(--primary)] selection:text-white transition-colors duration-700 overflow-hidden"
         style={{ backgroundColor: theme.bg, fontFamily: settings.fontFamily }}>
      
      <AnimatedBackground />

      {/* Header */}
      <header className="px-6 pt-10 pb-2 flex justify-between items-center z-10">
        {activeTab !== 'dashboard' && activeTab !== 'networks' && activeTab !== 'speed' && activeTab !== 'tools' ? (
           <button 
              onClick={() => setActiveTab('dashboard')} 
              className="flex items-center gap-2 text-gray-300 hover:text-[var(--primary)] transition-colors"
           >
              <div className="p-2 glass-panel rounded-full">
                  <ArrowLeft size={20} />
              </div>
              <span className="font-display font-bold uppercase tracking-wider text-sm">Main Systems</span>
           </button>
        ) : (
          <div>
              <h1 className="text-3xl font-display font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                  WIFI <span className="text-[var(--primary)]">MAN</span>
              </h1>
              <p className="text-[10px] text-[var(--secondary)] font-tech tracking-[0.3em] uppercase opacity-90 font-bold">BY TABSSUM HUSSAIN</p>
          </div>
        )}
        
        {/* Hub Actions */}
        <div className="flex gap-4">
             {activeTab !== 'theme-lab' && (
                 <button 
                    onClick={() => setActiveTab('theme-lab')}
                    className="p-3 glass-panel rounded-full hover:bg-[var(--primary)]/20 transition-all border border-[var(--primary)]/50 text-[var(--primary)]"
                    title="AI Theme Lab"
                 >
                    <Wand2 size={20} />
                 </button>
             )}
             <button 
                onClick={() => setActiveTab('settings')}
                className={`p-3 glass-panel rounded-full hover:bg-white/10 transition-all border border-[var(--primary)]/50 shadow-[0_0_10px_var(--primary)] ${activeTab === 'settings' ? 'bg-[var(--primary)] text-white' : 'text-[var(--primary)]'}`}
             >
                <Sliders size={20} />
             </button>
             <button 
                onClick={() => setActiveTab('nexus')}
                className={`p-3 glass-panel rounded-full border border-white/10 hover:border-white/30 transition-colors ${activeTab === 'nexus' ? 'bg-[var(--secondary)] text-white border-[var(--secondary)]' : 'text-gray-300'}`}
             >
                <Bot size={20} />
            </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden pb-28 relative z-10 no-scrollbar touch-pan-y">
        
        {/* Dynamic Dashboard */}
        {activeTab === 'dashboard' && (
            <Dashboard primaryNetwork={primaryNetwork} />
        )}

        {/* Networks Tab */}
        {activeTab === 'networks' && (
            <div className="px-4 space-y-6 pt-4 animate-in fade-in zoom-in-95 duration-500">
                <ChannelGraph networks={networks} band="2.4" />
                <ChannelGraph networks={networks} band="5" />
                
                <div className="space-y-3 pb-8">
                    <h3 className="text-sm font-display font-bold px-2 text-[var(--primary)] uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 bg-[var(--primary)] rounded-full animate-pulse"></span>
                        Detected Signals
                    </h3>
                    {networks.map((net, idx) => (
                        <div key={idx} className="glass-card p-5 rounded-2xl flex items-center justify-between border-b border-white/5 hover:border-[var(--secondary)] transition-all transform hover:translate-x-1">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className={`w-1.5 h-10 rounded-full ${net.signal > -60 ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`} />
                                </div>
                                <div>
                                    <h4 className="font-display font-bold text-base tracking-wide text-white">{net.ssid}</h4>
                                    <div className="text-[10px] font-tech text-gray-400 flex gap-3 uppercase tracking-wider mt-1 font-bold">
                                        <span className="px-1.5 py-0.5 rounded bg-white/5">CH {net.channel}</span>
                                        <span className="px-1.5 py-0.5 rounded bg-white/5">{net.frequency > 5000 ? '5G' : '2.4G'}</span>
                                        <span className="text-[var(--secondary)]">{net.vendor}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="font-display font-bold text-[var(--secondary)] text-lg">{net.signal} <span className="text-[10px] text-gray-500">dBm</span></div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* Speed Tab */}
        {activeTab === 'speed' && (
             <div className="px-6 animate-in fade-in slide-in-from-right-8 duration-500 h-full flex flex-col justify-center">
                <SpeedTest />
             </div>
        )}
        
        {/* Tools Tab */}
        {activeTab === 'tools' && (
             <div className="px-6 space-y-6 pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                <div className="glass-panel p-6 rounded-[2rem] relative overflow-hidden border border-[var(--primary)]/30 group">
                    <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-[var(--primary)] rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity duration-1000"></div>
                    
                    <div className="flex items-start justify-between mb-8 relative z-10">
                        <div>
                            <h2 className="text-2xl font-display font-bold text-white tracking-wide">NEXUS Core</h2>
                            <p className="text-[10px] font-tech text-[var(--secondary)] tracking-widest uppercase mt-1 font-bold">Neural Network Optimization</p>
                        </div>
                        <div className="p-3 bg-[var(--primary)]/20 rounded-xl border border-[var(--primary)]/50">
                             <Zap size={28} className="text-[var(--primary)] drop-shadow-[0_0_8px_var(--primary)]" />
                        </div>
                    </div>
                    
                    {!analysis.recommendation ? (
                         <div className="text-center py-6 relative z-10">
                            <button 
                                onClick={runAnalysis}
                                disabled={analysis.loading}
                                className="w-full py-5 rounded-2xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] font-display font-bold text-sm uppercase tracking-widest text-white shadow-[0_0_30px_rgba(var(--primary-rgb),0.3)] hover:shadow-[0_0_50px_rgba(var(--primary-rgb),0.5)] transition-all transform hover:scale-[1.02] active:scale-95"
                            >
                                {analysis.loading ? 'Scanning Spectrum...' : 'Initiate AI Analysis'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6 relative z-10">
                            <div className="bg-black/60 rounded-2xl p-6 text-xs font-tech leading-relaxed text-gray-200 border border-white/10 backdrop-blur-md shadow-inner">
                                {analysis.loading ? 'Processing Data...' : 
                                 analysis.recommendation.split('\n').map((line, i) => <p key={i} className="mb-3 border-l-2 border-[var(--secondary)] pl-3">{line}</p>)
                                }
                            </div>
                            <button 
                                onClick={() => setAnalysis(prev => ({...prev, recommendation: ''}))}
                                className="text-[10px] font-tech text-[var(--secondary)] uppercase tracking-widest w-full text-center hover:text-white transition-colors"
                            >
                                // Reset Terminal //
                            </button>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                     {[
                        { name: 'Ping Monitor', icon: Activity },
                        { name: 'AR Coverage', icon: Map },
                        { name: 'Interference Radar', icon: Radar },
                        { name: 'Mesh Optimizer', icon: Network }
                     ].map((tool, i) => (
                        <div key={i} className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer group hover:bg-[var(--primary)]/10 transition-all border border-transparent hover:border-[var(--secondary)]">
                            <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[var(--primary)] transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_30px_var(--primary)] group-hover:scale-110">
                                <tool.icon size={24} className="text-white" />
                            </div>
                            <span className="text-xs font-display font-bold uppercase tracking-wider text-center">{tool.name}</span>
                        </div>
                     ))}
                </div>
             </div>
        )}

        {/* NEXUS AI */}
        {activeTab === 'nexus' && <NexusChatScreen onNavigate={setActiveTab} />}

        {/* Customization Lab */}
        {activeTab === 'settings' && <SettingsScreen />}

        {/* AI Theme Lab */}
        {activeTab === 'theme-lab' && <AIThemeLab />}

      </main>

      {/* Navbar */}
      {activeTab !== 'nexus' && activeTab !== 'settings' && activeTab !== 'theme-lab' && (
        <nav className="fixed bottom-6 left-4 right-4 h-24 glass-panel rounded-[2rem] z-50 flex justify-around items-center px-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 backdrop-blur-2xl">
           {[
              { id: 'dashboard', icon: Wifi, label: 'Signal' },
              { id: 'networks', icon: BarChart2, label: 'Freq' },
              { id: 'speed', icon: Zap, label: 'Speed', main: true },
              { id: 'tools', icon: SettingsIcon, label: 'Sys' }
           ].map((item) => (
              <button 
                  key={item.id}
                  onClick={() => setActiveTab(item.id as Tab)}
                  className={`relative flex flex-col items-center justify-center w-16 h-16 transition-all duration-500 ${activeTab === item.id ? '-translate-y-2' : 'opacity-60 hover:opacity-100'}`}
              >
                  {activeTab === item.id && (
                      <div className="absolute inset-0 bg-[var(--primary)] rounded-full blur-2xl opacity-30"></div>
                  )}
                  
                  <div className={`relative z-10 p-3 rounded-full transition-all duration-300 ${activeTab === item.id ? 'bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] shadow-[0_0_20px_var(--primary)] scale-110' : ''}`}>
                      <item.icon size={item.main ? 24 : 20} className={activeTab === item.id ? 'text-white' : 'text-gray-300'} />
                  </div>
                  {activeTab === item.id && (
                       <span className="absolute -bottom-4 text-[9px] font-display font-bold uppercase tracking-widest text-[var(--secondary)]">{item.label}</span>
                  )}
              </button>
           ))}
        </nav>
      )}
    </div>
  );
};

const App: React.FC = () => (
    <ErrorBoundary>
        <SettingsProvider>
            <AppContent />
        </SettingsProvider>
    </ErrorBoundary>
);

export default App;