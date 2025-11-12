import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import {
  ArrowLeft,
  Cpu,
  HardDrive,
  Network,
  Activity,
  RefreshCw,
  ListOrdered,
  ChevronRight,
  Trash2,
} from "lucide-react";
import { MetricsChart } from "./MetricsChart";
import { toast } from "sonner";
import { formatNetworkSpeed, formatDiskIOSpeed } from "../utils/format";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

interface ServerDetailProps {
  serverId: string;
  onBack: () => void;
  onDiskDetail: () => void;
  onProcessList: () => void;
  onNetworkDetail: () => void;
  onDelete?: () => void;
  getServerDetail: (serverId: string) => Promise<any>;
  getServerHistory: (serverId: string, duration?: string) => Promise<any[]>;
  getDisks: (serverId: string) => Promise<any[]>;
  getProcesses: (serverId: string, sortBy?: 'cpu' | 'memory', limit?: number) => Promise<any[]>;
  getNetworkInterfaces: (serverId: string) => Promise<any[]>;
}

interface Metrics {
  cpu: number;
  memory: number;
  diskRead: number;
  diskWrite: number;
  networkIn: number;
  networkOut: number;
}

export function ServerDetail({
  serverId,
  onBack,
  onDiskDetail,
  onProcessList,
  onNetworkDetail,
  onDelete,
  getServerDetail,
  getServerHistory,
}: ServerDetailProps) {
  const [server, setServer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [history, setHistory] = useState<
    Array<Metrics & { timestamp: string }>
  >([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Fetch server data when component mounts
  useEffect(() => {
    const fetchServerData = async () => {
      try {
        setLoading(true);
        const [serverData, historyData] = await Promise.all([
          getServerDetail(serverId),
          getServerHistory(serverId, '1h').catch(() => []) // Fallback to empty array
        ]);

        setServer(serverData);

        // Set current metrics from server data if available
        if (serverData.metrics) {
          setMetrics({
            cpu: serverData.metrics.cpu,
            memory: serverData.metrics.memory,
            diskRead: serverData.metrics.diskRead || 0,
            diskWrite: serverData.metrics.diskWrite || 0,
            networkIn: serverData.metrics.networkIn || 0,
            networkOut: serverData.metrics.networkOut || 0,
          });
        }

        // Set history data
        setHistory(historyData.map(item => ({
          ...item,
          timestamp: item.timestamp || new Date().toISOString(),
          time: new Date(item.timestamp).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
          }),
        })));

      } catch (error) {
        console.error('Failed to fetch server details:', error);
        toast.error('获取服务器详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchServerData();
  }, [serverId, getServerDetail, getServerHistory]);

  // Update metrics every 5 seconds
  useEffect(() => {
    if (!loading && serverId) {
      const interval = setInterval(async () => {
        try {
          const serverData = await getServerDetail(serverId);
          if (serverData.metrics) {
            const newMetrics = {
              cpu: serverData.metrics.cpu,
              memory: serverData.metrics.memory,
              diskRead: serverData.metrics.diskRead || 0,
              diskWrite: serverData.metrics.diskWrite || 0,
              networkIn: serverData.metrics.networkIn || 0,
              networkOut: serverData.metrics.networkOut || 0,
            };
            setMetrics(newMetrics);

            // Add to history
            const now = new Date();
            setHistory(prev => [
              ...prev.slice(1), // Keep only last 19 entries
              {
                ...newMetrics,
                timestamp: now.toISOString(),
                time: now.toLocaleTimeString('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit'
                }),
              },
            ]);
          }
        } catch (error) {
          console.error('Failed to update metrics:', error);
        }
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [loading, serverId, getServerDetail]);

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const [serverData, historyData] = await Promise.all([
        getServerDetail(serverId),
        getServerHistory(serverId, '1h').catch(() => [])
      ]);

      setServer(serverData);

      if (serverData.metrics) {
        setMetrics({
          cpu: serverData.metrics.cpu,
          memory: serverData.metrics.memory,
          diskRead: serverData.metrics.diskRead || 0,
          diskWrite: serverData.metrics.diskWrite || 0,
          networkIn: serverData.metrics.networkIn || 0,
          networkOut: serverData.metrics.networkOut || 0,
        });
      }

      setHistory(historyData.map(item => ({
        ...item,
        timestamp: item.timestamp || new Date().toISOString(),
        time: new Date(item.timestamp).toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit'
        }),
      })));

      toast.success("数据已刷新");
    } catch (error) {
      console.error('Failed to refresh data:', error);
      toast.error('刷新数据失败');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDelete = () => {
    setShowDeleteDialog(false);
    onDelete?.();
    toast.success(`已删除服务器: ${server?.name || '未知服务器'}`);
  };

  // 格式化内存大小（后端返回单位：MB）
  const formatMemorySize = (mb: number) => {
    if (mb >= 1024 * 1024) {
      return `${(mb / 1024 / 1024).toFixed(2)} TB`;
    } else if (mb >= 1024) {
      return `${(mb / 1024).toFixed(2)} GB`;
    } else {
      return `${mb.toFixed(2)} MB`;
    }
  };

  // 格式化运行时间（后端返回单位：秒）
  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) {
      return `${days} 天 ${hours} 小时`;
    } else if (hours > 0) {
      return `${hours} 小时 ${minutes} 分钟`;
    } else {
      return `${minutes} 分钟`;
    }
  };

  // Show loading state while fetching server data
  if (loading || !server) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载服务器详情中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRefresh}
                className="rounded-full"
                disabled={isRefreshing}
              >
                <RefreshCw
                  className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`}
                />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowDeleteDialog(true)}
                className="rounded-full text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <div>
            <h1 className="text-slate-900">{server.name}</h1>
            <p className="text-slate-500 text-sm">
              {server.ip}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-slate-600 text-xs">
                {server.os}
              </span>
              <span className="text-slate-400 text-xs">•</span>
              <span className="text-slate-600 text-xs">
                {server.location}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4 pb-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 bg-white border border-slate-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Cpu className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-slate-500 text-sm">CPU</p>
                <p className="text-slate-900">{metrics ? metrics.cpu.toFixed(2) : '0.00'}%</p>
              </div>
            </div>
            <Progress value={metrics ? metrics.cpu : 0} className="h-2" />
          </Card>

          <Card className="p-4 bg-white border border-slate-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Activity className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-slate-500 text-sm">内存</p>
                <p className="text-slate-900">
                  {metrics ? metrics.memory.toFixed(2) : '0.00'}%
                </p>
              </div>
            </div>
            <Progress value={metrics ? metrics.memory : 0} className="h-2" />
          </Card>

          <Card
            className="p-4 bg-white border border-slate-200 cursor-pointer active:bg-slate-50 transition-colors"
            onClick={onNetworkDetail}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                <Network className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-slate-500 text-sm">网络</p>
                <p className="text-slate-900 text-xs">
                  ↓{formatNetworkSpeed(metrics ? metrics.networkIn : 0)} ↑{formatNetworkSpeed(metrics ? metrics.networkOut : 0)}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex gap-1">
              <div
                className="flex-1 h-2 bg-orange-500 rounded"
                style={{ width: `${metrics ? metrics.networkIn / 2 : 0}%` }}
              />
              <div
                className="flex-1 h-2 bg-orange-300 rounded"
                style={{ width: `${metrics ? metrics.networkOut / 2 : 0}%` }}
              />
            </div>
          </Card>

          <Card
            className="p-4 bg-white border border-slate-200 cursor-pointer active:bg-slate-50 transition-colors"
            onClick={onDiskDetail}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <HardDrive className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-slate-500 text-sm">磁盘</p>
                <p className="text-slate-900 text-xs">
                  读 {formatDiskIOSpeed(metrics ? metrics.diskRead : 0)}
                </p>
                <p className="text-slate-900 text-xs">
                  写 {formatDiskIOSpeed(metrics ? metrics.diskWrite : 0)}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex gap-1">
              <div
                className="flex-1 h-2 bg-purple-500 rounded"
                style={{ width: `${metrics ? metrics.diskRead : 0}%` }}
              />
              <div
                className="flex-1 h-2 bg-purple-300 rounded"
                style={{ width: `${metrics ? metrics.diskWrite : 0}%` }}
              />
            </div>
          </Card>
        </div>

        {/* Process Management Entry */}
        <Card
          className="p-4 bg-white border border-slate-200 cursor-pointer active:bg-slate-50 transition-colors"
          onClick={onProcessList}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <ListOrdered className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-slate-900">进程管理</h3>
                <p className="text-slate-500 text-sm">
                  查看运行中的进程
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </div>
        </Card>

        {/* Charts */}
        <Card className="bg-white border border-slate-200">
          <Tabs defaultValue="cpu" className="w-full">
            <div className="border-b border-slate-200 px-4 pt-4">
              <TabsList className="w-full grid grid-cols-4 h-auto bg-slate-100">
                <TabsTrigger value="cpu" className="py-2">
                  CPU
                </TabsTrigger>
                <TabsTrigger value="memory" className="py-2">
                  内存
                </TabsTrigger>
                <TabsTrigger value="disk" className="py-2">
                  磁盘IO
                </TabsTrigger>
                <TabsTrigger value="network" className="py-2">
                  网络
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="cpu" className="p-4 m-0">
              <MetricsChart
                data={history}
                dataKey="cpu"
                color="#3b82f6"
                label="CPU 使用率"
                unit="%"
              />
            </TabsContent>

            <TabsContent value="memory" className="p-4 m-0">
              <MetricsChart
                data={history}
                dataKey="memory"
                color="#10b981"
                label="内存使用率"
                unit="%"
              />
            </TabsContent>

            <TabsContent value="disk" className="p-4 m-0">
              <MetricsChart
                data={history}
                dataKey="diskRead"
                dataKey2="diskWrite"
                color="#8b5cf6"
                color2="#f59e0b"
                label="磁盘 I/O"
                unit="MB/s"
              />
            </TabsContent>

            <TabsContent value="network" className="p-4 m-0">
              <MetricsChart
                data={history}
                dataKey="networkIn"
                dataKey2="networkOut"
                color="#10b981"
                color2="#ef4444"
                label="网络流量"
                unit="MB/s"
              />
            </TabsContent>
          </Tabs>
        </Card>

        {/* Detailed Info */}
        <Card className="p-4 bg-white border border-slate-200">
          <h3 className="text-slate-900 mb-4">详细信息</h3>
          <div className="space-y-3">
            {server.info && (
              <>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 text-sm">
                    CPU 核心数
                  </span>
                  <span className="text-slate-900 text-sm">
                    {server.info.cpuCores || 0} 核
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 text-sm">
                    总内存
                  </span>
                  <span className="text-slate-900 text-sm">
                    {formatMemorySize(server.info.totalMemory || 0)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 text-sm">
                    已用内存
                  </span>
                  <span className="text-slate-900 text-sm">
                    {formatMemorySize(server.info.usedMemory || 0)}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500 text-sm">
                    运行时间
                  </span>
                  <span className="text-slate-900 text-sm">
                    {formatUptime(server.info.uptime || 0)}
                  </span>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-[90%] sm:max-w-md rounded-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>删除服务器</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除服务器 "{server.name}" 吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}