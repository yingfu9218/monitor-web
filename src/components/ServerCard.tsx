interface Server {
  id: string;
  name: string;
  ip: string;
  status: 'online' | 'offline' | 'warning';
  os: string;
  location: string;
  currentMetrics?: {
    cpu: number;
    memory: number;
    upload: number;
    download: number;
  };
}
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ChevronRight, Cpu, Activity, ArrowUp, ArrowDown } from 'lucide-react';
import { formatNetworkSpeed } from '../utils/format';

interface ServerCardProps {
  server: Server;
  onClick: () => void;
}

export function ServerCard({ server, onClick }: ServerCardProps) {
  // 如果有真实API数据，使用真实数据；否则显示占位符
  const stats = server.currentMetrics ? {
    cpu: Math.round(server.currentMetrics.cpu),
    memory: Math.round(server.currentMetrics.memory),
    upload: server.currentMetrics.upload || 0,
    download: server.currentMetrics.download || 0,
  } : {
    cpu: 0,
    memory: 0,
    upload: 0,
    download: 0,
  };

  const getStatusColor = (status: Server['status']) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'offline':
        return 'bg-red-500';
    }
  };

  const getStatusText = (status: Server['status']) => {
    switch (status) {
      case 'online':
        return '正常';
      case 'warning':
        return '警告';
      case 'offline':
        return '离线';
    }
  };

  return (
    <Card
      className="p-4 bg-white border border-slate-200 active:bg-slate-50 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-slate-900">{server.name}</h3>
            <div className={`w-2 h-2 rounded-full ${getStatusColor(server.status)}`} />
          </div>
          <p className="text-slate-500 text-sm">{server.ip}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-slate-600 text-xs">{server.os}</span>
            <span className="text-slate-400 text-xs">•</span>
            <span className="text-slate-600 text-xs">{server.location}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={server.status === 'online' ? 'default' : server.status === 'warning' ? 'secondary' : 'destructive'}
            className="text-xs"
          >
            {getStatusText(server.status)}
          </Badge>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100">
        <div className="flex flex-col items-center">
          <Cpu className="w-4 h-4 text-blue-500 mb-1" />
          <span className="text-xs text-slate-900">{stats.cpu}%</span>
        </div>
        <div className="flex flex-col items-center">
          <Activity className="w-4 h-4 text-green-500 mb-1" />
          <span className="text-xs text-slate-900">{stats.memory}%</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex items-center gap-1">
            <ArrowUp className="w-3 h-3 text-red-500" />
            <span className="text-xs text-slate-900">{formatNetworkSpeed(stats.upload)}</span>
          </div>
          <div className="flex items-center gap-1">
            <ArrowDown className="w-3 h-3 text-green-500" />
            <span className="text-xs text-slate-900">{formatNetworkSpeed(stats.download)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
