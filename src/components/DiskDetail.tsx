import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { ArrowLeft, HardDrive } from 'lucide-react';
import { toast } from 'sonner';

interface DiskDetailProps {
  serverId: string;
  onBack: () => void;
  getDisks: (serverId: string) => Promise<any[]>;
  getServerDetail: (serverId: string) => Promise<any>;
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

export function DiskDetail({ serverId, onBack, getDisks, getServerDetail }: DiskDetailProps) {
  const [disks, setDisks] = useState<Disk[]>([]);
  const [server, setServer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDiskData = async () => {
      try {
        setLoading(true);
        const [diskData, serverData] = await Promise.all([
          getDisks(serverId),
          getServerDetail(serverId)
        ]);
        setDisks(diskData);
        setServer(serverData);
      } catch (error) {
        console.error('Failed to fetch disk data:', error);
        toast.error('获取磁盘数据失败');
      } finally {
        setLoading(false);
      }
    };

    fetchDiskData();
  }, [serverId, getDisks, getServerDetail]);

  // 格式化磁盘容量（后端返回单位：MB）
  const formatSize = (mb: number) => {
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

  
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载磁盘数据中...</p>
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
              <h1 className="text-slate-900">磁盘详情</h1>
              <p className="text-slate-500 text-sm">{server?.name || '未知服务器'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Disk List */}
      <div className="p-4 space-y-3 pb-6">
        {disks.length === 0 ? (
          <Card className="p-8 bg-white border border-slate-200">
            <div className="text-center">
              <HardDrive className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">暂无磁盘数据</p>
            </div>
          </Card>
        ) : (
          disks.map((disk, index) => (
            <Card key={index} className="p-4 bg-white border border-slate-200">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <HardDrive className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-slate-900 mb-1">{disk.name}</h3>
                  <p className="text-slate-500 text-sm">{disk.mountPoint}</p>
                  <p className="text-slate-400 text-xs mt-1">{disk.fsType}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-900 font-medium">{disk.usagePercent.toFixed(1)}%</p>
                  <p className="text-slate-500 text-xs">使用率</p>
                </div>
              </div>

              <Progress value={disk.usagePercent} className="h-2 mb-3" />

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-slate-500 text-xs mb-1">总容量</p>
                  <p className="text-slate-900 text-sm font-medium">
                    {formatSize(disk.totalSize)}
                  </p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-blue-600 text-xs mb-1">已使用</p>
                  <p className="text-slate-900 text-sm font-medium">
                    {formatSize(disk.usedSize)}
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-green-600 text-xs mb-1">可用</p>
                  <p className="text-slate-900 text-sm font-medium">
                    {formatSize(disk.availableSize)}
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
