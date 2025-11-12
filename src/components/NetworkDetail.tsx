import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ArrowLeft, Network, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';
import { formatNetworkSpeed } from '../utils/format';

interface NetworkDetailProps {
  serverId: string;
  onBack: () => void;
  getNetworkInterfaces: (serverId: string) => Promise<any[]>;
  getServerDetail: (serverId: string) => Promise<any>;
}

export function NetworkDetail({
  serverId,
  onBack,
  getNetworkInterfaces,
  getServerDetail
}: NetworkDetailProps) {
  const [interfaces, setInterfaces] = useState<any[]>([]);
  const [server, setServer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNetworkData = async () => {
      try {
        setLoading(true);
        const [networkData, serverData] = await Promise.all([
          getNetworkInterfaces(serverId),
          getServerDetail(serverId)
        ]);
        setInterfaces(networkData);
        setServer(serverData);
      } catch (error) {
        console.error('Failed to fetch network data:', error);
        toast.error('获取网络数据失败');
      } finally {
        setLoading(false);
      }
    };

    fetchNetworkData();
  }, [serverId, getNetworkInterfaces, getServerDetail]);

  useEffect(() => {
    // 每3秒自动刷新网络数据
    const interval = setInterval(async () => {
      if (!loading && serverId) {
        try {
          const networkData = await getNetworkInterfaces(serverId);
          setInterfaces(networkData);
        } catch (error) {
          console.error('Failed to refresh network data:', error);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [loading, serverId, getNetworkInterfaces]);

  // 格式化总流量（后端返回单位：MB）
  const formatTotal = (mb: number) => {
    if (mb >= 1024 * 1024) {
      // >= 1 TB
      return `${(mb / 1024 / 1024).toFixed(2)} TB`;
    } else if (mb >= 1024) {
      // >= 1 GB
      return `${(mb / 1024).toFixed(2)} GB`;
    } else {
      // < 1 GB
      return `${mb.toFixed(2)} MB`;
    }
  };

  // Show loading state while fetching network data
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载网络数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-slate-900">网络详情</h1>
              <p className="text-slate-500 text-sm">{server?.name || '未知服务器'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Network Interfaces List */}
      <div className="p-4 space-y-3 pb-6">
        {interfaces.length === 0 ? (
          <Card className="p-8 bg-white border border-slate-200">
            <div className="text-center">
              <Network className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">暂无网络接口数据</p>
            </div>
          </Card>
        ) : (
          interfaces.map((iface) => (
            <Card key={iface.id} className="p-4 bg-white border border-slate-200">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Network className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-slate-900 mb-1">{iface.name}</h3>
                  <p className="text-slate-500 text-sm">{iface.type}</p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Real-time Speed */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <ArrowDown className="w-4 h-4 text-green-600" />
                      <span className="text-green-600 text-xs">下行速度</span>
                    </div>
                    <p className="text-slate-900">{formatNetworkSpeed(iface.downloadSpeed)}</p>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <ArrowUp className="w-4 h-4 text-blue-600" />
                      <span className="text-blue-600 text-xs">上行速度</span>
                    </div>
                    <p className="text-slate-900">{formatNetworkSpeed(iface.uploadSpeed)}</p>
                  </div>
                </div>

                {/* Total Traffic */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500">总下载流量</span>
                    <span className="text-slate-900">{formatTotal(iface.totalDownload || 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">总上传流量</span>
                    <span className="text-slate-900">{formatTotal(iface.totalUpload || 0)}</span>
                  </div>
                </div>

                {/* Status */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      iface.status === 'up' ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <span className="text-slate-600 text-sm">
                      状态: {iface.status === 'up' ? '连接' : '断开'}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
