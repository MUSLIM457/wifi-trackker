export interface WifiNetwork {
  ssid: string;
  bssid: string;
  signal: number; // dBm
  channel: number;
  frequency: number; // 2400 or 5000 range
  security: string;
  vendor?: string;
  width: number; // Channel width in MHz (20, 40, 80)
}

export interface SpeedTestResult {
  download: number; // Mbps
  upload: number; // Mbps
  ping: number; // ms
  jitter: number; // ms
  status: 'idle' | 'running' | 'complete';
  progress: number;
}

export type Tab = 'dashboard' | 'networks' | 'speed' | 'tools' | 'nexus' | 'settings' | 'theme-lab';

export interface AIAnalysisResult {
  recommendation: string;
  bestChannel24: number;
  bestChannel5: number;
  loading: boolean;
}

export type ThemeId = 'nebula' | 'cyber' | 'arctic' | 'matrix' | 'sunset' | 'dark' | 'custom' | string;

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  primary: string;
  secondary: string;
  bg: string;
}

export const APP_THEMES: Record<string, ThemeConfig> = {
  nebula: { id: 'nebula', name: 'Nebula Night', primary: '#d946ef', secondary: '#3b82f6', bg: '#0b0014' },
  cyber: { id: 'cyber', name: 'Cyber Tokyo', primary: '#ff00ff', secondary: '#00ffff', bg: '#050510' },
  arctic: { id: 'arctic', name: 'Arctic Aurora', primary: '#22d3ee', secondary: '#34d399', bg: '#0f172a' },
  matrix: { id: 'matrix', name: 'Matrix Code', primary: '#22c55e', secondary: '#15803d', bg: '#020617' },
  sunset: { id: 'sunset', name: 'Sunset Blaze', primary: '#f97316', secondary: '#a855f7', bg: '#1a0505' },
  dark: { id: 'dark', name: 'Pure Dark', primary: '#f8fafc', secondary: '#94a3b8', bg: '#000000' },
  custom: { id: 'custom', name: 'User Custom', primary: '#ffffff', secondary: '#888888', bg: '#000000' },
};

export type AnimationIntensity = 'low' | 'medium' | 'ultra' | 'god';
export type GaugeStyle = 'circular' | 'arc' | 'ring' | 'hologram' | 'linear' | 'radar' | 'digital';
export type ParticleType = 'stars' | 'hexagons' | 'rain' | 'fireflies';
export type AppIcon = 'default' | 'neon' | 'matrix' | 'gold' | 'stealth' | 'crimson';
export type CardStyle = 'glass' | 'neumorphism' | 'cyberpunk' | 'minimal' | 'flat' | 'neon';
export type SoundPack = 'default' | 'cyber' | 'gaming' | 'calm' | 'retro' | 'silent';
export type FontFamily = 'Orbitron' | 'Rajdhani' | 'Exo 2' | 'Inter' | 'Roboto Mono';

export type DashboardItemType = 'connected_banner' | 'signal_gauge' | 'info_grid' | 'security_card' | 'speed_preview' | 'ping_monitor' | 'nexus_lite';

export interface DashboardItem {
  id: DashboardItemType;
  visible: boolean;
  order: number;
}

export interface AppSettings {
  animationIntensity: AnimationIntensity;
  particleType: ParticleType;
  gaugeStyle: GaugeStyle;
  cardStyle: CardStyle;
  soundPack: SoundPack;
  fontFamily: FontFamily;
  refreshRate: number; // seconds
  enableHaptics: boolean;
  enableSounds: boolean;
  enableAnimations: boolean;
  appIcon: AppIcon;
  customTheme: ThemeConfig;
  dashboardLayout: DashboardItem[];
}

export interface SavedTheme {
  id: string;
  name: string;
  settings: Partial<AppSettings>;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'nexus';
  text: string;
  timestamp: number;
}