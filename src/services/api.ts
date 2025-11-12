import axios from 'axios';

// 导入类型定义
interface Server {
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

interface ServerDetail {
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

interface Metrics {
  timestamp: string;
  cpu: number;
  memory: number;
  diskRead: number;
  diskWrite: number;
  networkIn: number;
  networkOut: number;
}

interface Disk {
  name: string;
  mountPoint: string;
  fsType: string;
  totalSize: number;
  usedSize: number;
  availableSize: number;
  usagePercent: number;
}

interface Process {
  pid: number;
  name: string;
  cpu: number;
  memory: number;
  user: string;
  status: string;
}

interface NetworkInterface {
  name: string;
  type: string;
  uploadSpeed: number;
  downloadSpeed: number;
  totalUpload: number;
  totalDownload: number;
  status: string;
}

class ApiService {
  private client: any | null = null;

  configure(apiUrl: string, apiPort: string, apiKey: string) {
    const baseURL = `${apiUrl}:${apiPort}/api/v1`;

    this.client = axios.create({
      baseURL,
      headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    this.client.interceptors.request.use(
      (config: any) => {
        console.log('API Request:', config.method?.toUpperCase(), config.url);
        return config;
      },
      (error: any) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response: any) => {
        console.log('API Response:', response.status, response.config.url);
        return response;
      },
      (error: any) => {
        console.error('API Response Error:', error.response?.status, error.config?.url);
        if (error.response?.status === 401) {
          console.error('Authentication failed: Invalid API key');
        }
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private ensureConfigured() {
    if (!this.client) {
      throw new Error('API service not configured. Please configure settings first.');
    }
  }

  private handleError(error: any): Error {
    if (error.response) {
      const { status, data } = error.response;
      return new Error(data.error || `API请求失败 (${status})`);
    } else if (error.request) {
      return new Error('网络连接失败，请检查网络设置');
    } else {
      return new Error('请求配置错误');
    }
  }

  async verifyAuth(): Promise<boolean> {
    this.ensureConfigured();
    try {
      const response = await this.client!.post('/auth/verify');
      return response.data.success;
    } catch (error) {
      console.error('Auth verification failed:', error);
      return false;
    }
  }

  async getServers(): Promise<Server[]> {
    this.ensureConfigured();
    try {
      const response = await this.client!.get('/servers');
      const servers = response.data.servers || [];
      // 确保每个服务器的currentMetrics都有默认值
      return servers.map((server: any) => ({
        ...server,
        currentMetrics: server.currentMetrics || {
          cpu: 0,
          memory: 0,
          network: 0,
          upload: 0,
          download: 0,
        },
      }));
    } catch (error) {
      console.error('Failed to fetch servers:', error);
      throw error;
    }
  }

  async getServerDetail(serverId: string): Promise<ServerDetail> {
    this.ensureConfigured();
    try {
      const response = await this.client!.get(`/servers/${serverId}`);
      const server = response.data.server;
      // 确保metrics有默认值
      return {
        ...server,
        metrics: server.metrics || {
          cpu: 0,
          memory: 0,
          diskRead: 0,
          diskWrite: 0,
          networkIn: 0,
          networkOut: 0,
        },
        info: server.info || {
          cpuCores: 0,
          totalMemory: 0,
          usedMemory: 0,
          uptime: 0,
        },
      };
    } catch (error) {
      console.error('Failed to fetch server detail:', error);
      throw error;
    }
  }

  async deleteServer(serverId: string): Promise<void> {
    this.ensureConfigured();
    try {
      await this.client!.delete(`/servers/${serverId}`);
    } catch (error) {
      console.error('Failed to delete server:', error);
      throw error;
    }
  }

  async getServerHistory(serverId: string, duration: string = '20m'): Promise<Metrics[]> {
    this.ensureConfigured();
    try {
      const response = await this.client!.get(`/servers/${serverId}/history`, {
        params: { duration },
      });
      return response.data.history || [];
    } catch (error) {
      console.error('Failed to fetch server history:', error);
      throw error;
    }
  }

  async getDisks(serverId: string): Promise<Disk[]> {
    this.ensureConfigured();
    try {
      const response = await this.client!.get(`/servers/${serverId}/disks`);
      return response.data.disks || [];
    } catch (error) {
      console.error('Failed to fetch disks:', error);
      throw error;
    }
  }

  async getProcesses(serverId: string, sortBy: 'cpu' | 'memory' = 'cpu', limit: number = 20): Promise<Process[]> {
    this.ensureConfigured();
    try {
      const response = await this.client!.get(`/servers/${serverId}/processes`, {
        params: { sortBy, limit },
      });
      return response.data.processes || [];
    } catch (error) {
      console.error('Failed to fetch processes:', error);
      throw error;
    }
  }

  async getNetworkInterfaces(serverId: string): Promise<NetworkInterface[]> {
    this.ensureConfigured();
    try {
      const response = await this.client!.get(`/servers/${serverId}/network`);
      const interfaces = response.data.interfaces || [];
      // 确保每个网络接口都有默认值
      return interfaces.map((iface: any) => ({
        ...iface,
        uploadSpeed: iface.uploadSpeed || 0,
        downloadSpeed: iface.downloadSpeed || 0,
        totalUpload: iface.totalUpload || 0,
        totalDownload: iface.totalDownload || 0,
        status: iface.status || 'unknown',
      }));
    } catch (error) {
      console.error('Failed to fetch network interfaces:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();