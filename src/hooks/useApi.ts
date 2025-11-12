import { useState, useEffect, useCallback, useRef } from 'react';
import { apiService } from '../services/api';

// Inline type definitions to avoid module resolution issues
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

export interface AppSettings {
  apiUrl: string;
  apiPort: string;
  apiKey: string;
}
import { storageService } from '../services/storage';
import { toast } from 'sonner';

interface UseApiState {
  servers: Server[];
  isLoading: boolean;
  error: string | null;
  settings: AppSettings;
  isConfigured: boolean;
  isAuthenticating: boolean;
}

interface UseApiActions {
  fetchServers: () => Promise<void>;
  getServerDetail: (serverId: string) => Promise<ServerDetail | null>;
  deleteServer: (serverId: string) => Promise<void>;
  getServerHistory: (serverId: string, duration?: string) => Promise<Metrics[]>;
  getDisks: (serverId: string) => Promise<Disk[]>;
  getProcesses: (serverId: string, sortBy?: 'cpu' | 'memory', limit?: number) => Promise<Process[]>;
  getNetworkInterfaces: (serverId: string) => Promise<NetworkInterface[]>;
  saveSettings: (newSettings: AppSettings) => Promise<boolean>;
  verifySettings: (settings: AppSettings) => Promise<boolean>;
  clearError: () => void;
  refresh: () => Promise<void>;
}

export function useApi(): UseApiState & UseApiActions {
  const [state, setState] = useState<UseApiState>({
    servers: [],
    isLoading: false,
    error: null,
    settings: {
      apiUrl: 'http://localhost',
      apiPort: '8080',
      apiKey: '',
    },
    isConfigured: false,
    isAuthenticating: false,
  });

  const refreshIntervalRef = useRef<number | null>(null);

  // 初始化设置
  useEffect(() => {
    const initSettings = async () => {
      try {
        const savedSettings = await storageService.loadSettings();
        const hasSettings = await storageService.hasSettings();

        setState(prev => ({
          ...prev,
          settings: savedSettings,
          isConfigured: hasSettings && !!savedSettings.apiKey,
        }));

        if (savedSettings.apiKey) {
          apiService.configure(savedSettings.apiUrl, savedSettings.apiPort, savedSettings.apiKey);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
        toast.error('加载设置失败');
      }
    };

    initSettings();
  }, []);

  // 自动刷新服务器列表
  const startAutoRefresh = useCallback(() => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }

    if (state.isConfigured) {
      refreshIntervalRef.current = setInterval(() => {
        fetchServersInternal();
      }, 5000); // 每 5 秒刷新一次
    }
  }, [state.isConfigured]);

  const stopAutoRefresh = useCallback(() => {
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoRefresh();
    return () => stopAutoRefresh();
  }, [startAutoRefresh, stopAutoRefresh]);

  const fetchServersInternal = useCallback(async () => {
    if (!state.isConfigured) return;

    try {
      const servers = await apiService.getServers();
      setState(prev => ({
        ...prev,
        servers,
        error: null,
      }));
    } catch (error) {
      console.error('Failed to fetch servers:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : '获取服务器列表失败',
      }));
    }
  }, [state.isConfigured]);

  const fetchServers = useCallback(async () => {
    if (!state.isConfigured) {
      toast.error('请先配置 API 设置');
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      await fetchServersInternal();
      toast.success('服务器列表已更新');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取服务器列表失败';
      toast.error(errorMessage);
      setState(prev => ({
        ...prev,
        error: errorMessage,
      }));
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [fetchServersInternal, state.isConfigured]);

  const getServerDetail = useCallback(async (serverId: string): Promise<ServerDetail | null> => {
    if (!state.isConfigured) {
      toast.error('请先配置 API 设置');
      return null;
    }

    try {
      const detail = await apiService.getServerDetail(serverId);
      return detail;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取服务器详情失败';
      toast.error(errorMessage);
      return null;
    }
  }, [state.isConfigured]);

  const deleteServer = useCallback(async (serverId: string) => {
    if (!state.isConfigured) {
      toast.error('请先配置 API 设置');
      return;
    }

    try {
      await apiService.deleteServer(serverId);
      await fetchServersInternal(); // 刷新服务器列表
      toast.success('服务器已删除');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '删除服务器失败';
      toast.error(errorMessage);
    }
  }, [fetchServersInternal, state.isConfigured]);

  const getServerHistory = useCallback(async (serverId: string, duration: string = '20m'): Promise<Metrics[]> => {
    if (!state.isConfigured) {
      toast.error('请先配置 API 设置');
      return [];
    }

    try {
      return await apiService.getServerHistory(serverId, duration);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取历史数据失败';
      toast.error(errorMessage);
      return [];
    }
  }, [state.isConfigured]);

  const getDisks = useCallback(async (serverId: string): Promise<Disk[]> => {
    if (!state.isConfigured) {
      toast.error('请先配置 API 设置');
      return [];
    }

    try {
      return await apiService.getDisks(serverId);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取磁盘信息失败';
      toast.error(errorMessage);
      return [];
    }
  }, [state.isConfigured]);

  const getProcesses = useCallback(async (
    serverId: string,
    sortBy: 'cpu' | 'memory' = 'cpu',
    limit: number = 20
  ): Promise<Process[]> => {
    if (!state.isConfigured) {
      toast.error('请先配置 API 设置');
      return [];
    }

    try {
      return await apiService.getProcesses(serverId, sortBy, limit);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取进程列表失败';
      toast.error(errorMessage);
      return [];
    }
  }, [state.isConfigured]);

  const getNetworkInterfaces = useCallback(async (serverId: string): Promise<NetworkInterface[]> => {
    if (!state.isConfigured) {
      toast.error('请先配置 API 设置');
      return [];
    }

    try {
      return await apiService.getNetworkInterfaces(serverId);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取网络接口信息失败';
      toast.error(errorMessage);
      return [];
    }
  }, [state.isConfigured]);

  const saveSettings = useCallback(async (newSettings: AppSettings): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isAuthenticating: true }));

      // 配置 API 服务
      apiService.configure(newSettings.apiUrl, newSettings.apiPort, newSettings.apiKey);

      // 验证 API 配置
      const isValid = await apiService.verifyAuth();
      if (!isValid) {
        setState(prev => ({ ...prev, isAuthenticating: false }));
        toast.error('API 配置验证失败，请检查设置');
        return false;
      }

      // 保存设置
      await storageService.saveSettings(newSettings);

      const hasApiKey = !!newSettings.apiKey;
      setState(prev => ({
        ...prev,
        settings: newSettings,
        isConfigured: hasApiKey,
        isAuthenticating: false,
        error: null,
      }));

      toast.success('API 设置已保存');

      // 配置成功后，立即获取服务器列表
      if (hasApiKey) {
        await fetchServersInternal();
      }

      return true;
    } catch (error) {
      setState(prev => ({ ...prev, isAuthenticating: false }));
      const errorMessage = error instanceof Error ? error.message : '保存设置失败';
      toast.error(errorMessage);
      return false;
    }
  }, [fetchServersInternal]);

  const verifySettings = useCallback(async (settings: AppSettings): Promise<boolean> => {
    if (!settings.apiKey) {
      toast.error('请输入 API Key');
      return false;
    }

    try {
      // 临时配置 API 服务用于验证
      apiService.configure(settings.apiUrl, settings.apiPort, settings.apiKey);
      const isValid = await apiService.verifyAuth();

      if (isValid) {
        toast.success('API 配置验证成功');
      } else {
        toast.error('API 配置验证失败');
      }

      return isValid;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '验证失败';
      toast.error(errorMessage);
      return false;
    }
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const refresh = useCallback(async () => {
    if (state.isConfigured) {
      await fetchServers();
    } else {
      toast.error('请先配置 API 设置');
    }
  }, [fetchServers, state.isConfigured]);

  return {
    ...state,
    fetchServers,
    getServerDetail,
    deleteServer,
    getServerHistory,
    getDisks,
    getProcesses,
    getNetworkInterfaces,
    saveSettings,
    verifySettings,
    clearError,
    refresh,
  };
}