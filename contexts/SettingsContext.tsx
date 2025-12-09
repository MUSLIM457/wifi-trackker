import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppSettings, ThemeId, APP_THEMES, ThemeConfig, DashboardItem, SavedTheme } from '../types';

interface SettingsContextType {
  activeThemeId: ThemeId;
  activeTheme: ThemeConfig;
  setTheme: (id: ThemeId) => void;
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  updateCustomTheme: (theme: Partial<ThemeConfig>) => void;
  resetToDefaults: () => void;
  exportTheme: () => string;
  importTheme: (json: string) => boolean;
  savedThemes: SavedTheme[];
  saveCurrentTheme: (name: string) => void;
  applySavedTheme: (theme: SavedTheme) => void;
  deleteSavedTheme: (id: string) => void;
}

const defaultLayout: DashboardItem[] = [
  { id: 'connected_banner', visible: true, order: 0 },
  { id: 'signal_gauge', visible: true, order: 1 },
  { id: 'info_grid', visible: true, order: 2 },
  { id: 'security_card', visible: true, order: 3 },
  { id: 'speed_preview', visible: true, order: 4 },
  { id: 'ping_monitor', visible: true, order: 5 },
  { id: 'nexus_lite', visible: true, order: 6 },
];

const defaultSettings: AppSettings = {
  animationIntensity: 'ultra',
  particleType: 'hexagons',
  gaugeStyle: 'ring',
  cardStyle: 'glass',
  soundPack: 'cyber',
  fontFamily: 'Rajdhani',
  refreshRate: 3,
  enableHaptics: true,
  enableSounds: true,
  enableAnimations: true,
  appIcon: 'default',
  customTheme: APP_THEMES.custom,
  dashboardLayout: defaultLayout,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeThemeId, setActiveThemeId] = useState<ThemeId>('nebula');
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [savedThemes, setSavedThemes] = useState<SavedTheme[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('wifi_app_theme') as ThemeId;
    const savedSettings = localStorage.getItem('wifi_app_settings');
    const savedThemesList = localStorage.getItem('wifi_app_saved_themes');
    
    if (savedTheme && APP_THEMES[savedTheme]) {
      setActiveThemeId(savedTheme);
    }
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsed });
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
    if (savedThemesList) {
      try {
        setSavedThemes(JSON.parse(savedThemesList));
      } catch (e) {
        console.error("Failed to load saved themes", e);
      }
    }
  }, []);

  // Save changes
  useEffect(() => {
    localStorage.setItem('wifi_app_theme', activeThemeId);
  }, [activeThemeId]);

  useEffect(() => {
    localStorage.setItem('wifi_app_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('wifi_app_saved_themes', JSON.stringify(savedThemes));
  }, [savedThemes]);

  const setTheme = (id: ThemeId) => setActiveThemeId(id);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => {
        // Handle nested customTheme merge if present
        if (newSettings.customTheme) {
            return {
                ...prev,
                ...newSettings,
                customTheme: { ...prev.customTheme, ...newSettings.customTheme }
            };
        }
        return { ...prev, ...newSettings };
    });
    
    // If updating style/colors, auto-switch to custom theme if it was part of the update
    if (newSettings.customTheme) {
        setActiveThemeId('custom');
    }
  };

  const updateCustomTheme = (themeUpdate: Partial<ThemeConfig>) => {
    setSettings(prev => ({
      ...prev,
      customTheme: { ...prev.customTheme, ...themeUpdate }
    }));
    setActiveThemeId('custom'); 
  };

  const resetToDefaults = () => {
    setSettings(defaultSettings);
    setActiveThemeId('nebula');
  };

  const exportTheme = () => {
    const exportData = {
      themeId: activeThemeId,
      customTheme: settings.customTheme,
      settings: settings
    };
    return btoa(JSON.stringify(exportData));
  };

  const importTheme = (base64Json: string) => {
    try {
      const json = atob(base64Json);
      const data = JSON.parse(json);
      if (data.settings) updateSettings(data.settings);
      if (data.themeId) setActiveThemeId(data.themeId);
      return true;
    } catch (e) {
      console.error("Import failed", e);
      return false;
    }
  };

  const saveCurrentTheme = (name: string) => {
    const newTheme: SavedTheme = {
      id: Date.now().toString(),
      name,
      settings: { ...settings, customTheme: { ...settings.customTheme, name } },
      createdAt: Date.now()
    };
    setSavedThemes(prev => [...prev, newTheme]);
  };

  const applySavedTheme = (saved: SavedTheme) => {
    if (saved.settings) {
       updateSettings(saved.settings);
       if (saved.settings.customTheme) {
           setActiveThemeId('custom');
       }
    }
  };

  const deleteSavedTheme = (id: string) => {
      setSavedThemes(prev => prev.filter(t => t.id !== id));
  };

  const activeTheme = activeThemeId === 'custom' ? settings.customTheme : APP_THEMES[activeThemeId];

  // Apply CSS variables and Fonts dynamically
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary', activeTheme.primary);
    root.style.setProperty('--secondary', activeTheme.secondary);
    
    const hexToRgb = (hex: string) => {
        if (!hex) return '255, 255, 255';
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `${r}, ${g}, ${b}`;
    };
    root.style.setProperty('--primary-rgb', hexToRgb(activeTheme.primary));
    root.style.setProperty('--secondary-rgb', hexToRgb(activeTheme.secondary));
    
    // Font Application
    document.body.style.fontFamily = `"${settings.fontFamily}", sans-serif`;

  }, [activeTheme, settings.fontFamily]);

  return (
    <SettingsContext.Provider value={{ 
        activeThemeId, activeTheme, setTheme, settings, updateSettings, 
        updateCustomTheme, resetToDefaults, exportTheme, importTheme,
        savedThemes, saveCurrentTheme, applySavedTheme, deleteSavedTheme
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
};