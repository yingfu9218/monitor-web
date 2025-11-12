import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ArrowLeft, Cpu, Activity } from 'lucide-react';
import { toast } from 'sonner';

interface ProcessListProps {
  serverId: string;
  onBack: () => void;
  getProcesses: (serverId: string, sortBy?: 'cpu' | 'memory', limit?: number) => Promise<any[]>;
  getServerDetail: (serverId: string) => Promise<any>;
}

interface Process {
  pid: number;
  name: string;
  cpu: number;
  memory: number;
  user?: string;
  status?: string;
}

export function ProcessList({ serverId, onBack, getProcesses, getServerDetail }: ProcessListProps) {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [server, setServer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'cpu' | 'memory'>('cpu');

  useEffect(() => {
    const fetchProcessData = async () => {
      try {
        setLoading(true);
        const [processData, serverData] = await Promise.all([
          getProcesses(serverId, sortBy, 20),
          getServerDetail(serverId)
        ]);
        setProcesses(processData);
        setServer(serverData);
      } catch (error) {
        console.error('Failed to fetch process data:', error);
        toast.error('获取进程数据失败');
      } finally {
        setLoading(false);
      }
    };

    fetchProcessData();
  }, [serverId, sortBy, getProcesses, getServerDetail]);

  // 每5秒自动刷新进程数据
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!loading && serverId) {
        try {
          const processData = await getProcesses(serverId, sortBy, 20);
          setProcesses(processData);
        } catch (error) {
          console.error('Failed to refresh process data:', error);
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [loading, serverId, sortBy, getProcesses]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载进程数据中...</p>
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
              <h1 className="text-slate-900">进程管理</h1>
              <p className="text-slate-500 text-sm">{server?.name || '未知服务器'}</p>
            </div>
          </div>

          {/* Sort Buttons */}
          <div className="flex gap-2">
            <Button
              variant={sortBy === 'cpu' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSortBy('cpu')}
              className="flex-1"
            >
              <Cpu className="w-4 h-4 mr-2" />
              按 CPU
            </Button>
            <Button
              variant={sortBy === 'memory' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSortBy('memory')}
              className="flex-1"
            >
              <Activity className="w-4 h-4 mr-2" />
              按内存
            </Button>
          </div>
        </div>
      </div>

      {/* Process List */}
      <div className="p-4 space-y-2 pb-6">
        {processes.length === 0 ? (
          <Card className="p-8 bg-white border border-slate-200">
            <div className="text-center">
              <Activity className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">暂无进程数据</p>
            </div>
          </Card>
        ) : (
          processes.map((proc) => (
            <Card key={proc.pid} className="p-3 bg-white border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-slate-900 text-sm font-medium truncate">
                      {proc.name}
                    </h3>
                    <span className="text-slate-400 text-xs">PID: {proc.pid}</span>
                  </div>
                  {proc.user && (
                    <p className="text-slate-500 text-xs">用户: {proc.user}</p>
                  )}
                </div>
                <div className="flex gap-4">
                  <div className="text-center">
                    <div className="flex items-center gap-1 mb-1">
                      <Cpu className="w-3 h-3 text-blue-500" />
                      <span className="text-slate-900 text-sm font-medium">
                        {proc.cpu.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs">CPU</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center gap-1 mb-1">
                      <Activity className="w-3 h-3 text-green-500" />
                      <span className="text-slate-900 text-sm font-medium">
                        {proc.memory.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs">内存</p>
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
