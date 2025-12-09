import { WifiNetwork } from '../types';

const VENDORS = ['Ubiquiti', 'Cisco', 'Netgear', 'TP-Link', 'Asus', 'Apple'];
const SEC_TYPES = ['WPA2-PSK', 'WPA3-SAE', 'WPA2/WPA3', 'WEP'];

// Helper to generate a bell curve for a channel
export const getChannelData = (centerChannel: number, width: number, signal: number, band: '2.4' | '5') => {
  const points: { x: number; y: number }[] = [];
  const spread = width / 5; // Approximate spread for visualization
  
  // Create a bell curve shape
  for (let i = -spread; i <= spread; i += 0.5) {
    const val = signal - (Math.abs(i) * 20); // Drop off
    if (val > -100) {
       points.push({ x: centerChannel + i, y: val });
    }
  }
  return points;
};

export const generateMockNetworks = (): WifiNetwork[] => {
  const networks: WifiNetwork[] = [
    {
      ssid: "Home WiFi 6E",
      bssid: "00:11:22:33:44:55",
      signal: -45,
      channel: 36,
      frequency: 5180,
      security: "WPA3-SAE",
      vendor: "Ubiquiti",
      width: 80
    },
    {
      ssid: "Neighbor_Net",
      bssid: "AA:BB:CC:DD:EE:FF",
      signal: -72,
      channel: 1,
      frequency: 2412,
      security: "WPA2-PSK",
      vendor: "TP-Link",
      width: 20
    },
    {
      ssid: "IoT Devices",
      bssid: "12:34:56:78:90:AB",
      signal: -55,
      channel: 6,
      frequency: 2437,
      security: "WPA2-PSK",
      vendor: "Netgear",
      width: 20
    },
    {
      ssid: "Free WiFi",
      bssid: "98:76:54:32:10:FE",
      signal: -85,
      channel: 11,
      frequency: 2462,
      security: "Open",
      vendor: "Cisco",
      width: 20
    },
    {
      ssid: "Officemesh_5G",
      bssid: "11:22:33:44:55:66",
      signal: -68,
      channel: 44,
      frequency: 5220,
      security: "WPA2-Enterprise",
      vendor: "Aruba",
      width: 40
    },
    {
      ssid: "Hidden Network",
      bssid: "FF:EE:DD:CC:BB:AA",
      signal: -90,
      channel: 149,
      frequency: 5745,
      security: "WPA2-PSK",
      vendor: "Asus",
      width: 80
    }
  ];
  return networks;
};

export const simulateSignalFluctuation = (networks: WifiNetwork[]): WifiNetwork[] => {
  return networks.map(n => ({
    ...n,
    signal: Math.max(-100, Math.min(-30, n.signal + (Math.random() * 4 - 2)))
  }));
};