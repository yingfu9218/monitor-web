// API Type Definitions for Monitor Web

export interface Server {
  id: string;
  name: string;
  ip: string;
  status: 'online' | 'offline' | 'warning';
  os: string;
  location: string;
  lastHeartbeat?: string;
  currentMetrics?: {
    cpu: number;
    memory: number;
    network: number;
    upload: number;
    download: number;
  };
}

export interface ServerDetail {
  id: string;
  name: string;
  ip: string;
  status: 'online' | 'offline' | 'warning';
  os: string;
  location: string;
  metrics: {
    cpu: number;
    memory: number;
    diskRead: number;
    diskWrite: number;
    networkIn: number;
    networkOut: number;
  };
  info: {
    cpuCores: number;
    totalMemory: number;
    usedMemory: number;
    uptime: number;
  };
}

export interface Metrics {
  timestamp: string;
  cpu: number;
  memory: number;
  diskRead: number;
  diskWrite: number;
  networkIn: number;
  networkOut: number;
}

export interface Disk {
  name: string;
  mountPoint: string;
  fsType: string;
  totalSize: number;
  usedSize: number;
  availableSize: number;
  usagePercent: number;
}

export interface Process {
  pid: number;
  name: string;
  cpu: number;
  memory: number;
  user: string;
  status: string;
}

export interface NetworkInterface {
  name: string;
  type: string;
  uploadSpeed: number;
  downloadSpeed: number;
  totalUpload: number;
  totalDownload: number;
  status: string;
}

export interface AppSettings {
  apiUrl: string;
  apiPort: string;
  apiKey: string;
}