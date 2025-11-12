import { ServerCard } from './ServerCard';
import { Button } from './ui/button';
import { Settings, Server as ServerIcon, RefreshCw, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface ServerListProps {
  servers: Array<{
    id: string;
    name: string;
    ip: string;
    status: 'online' | 'offline' | 'warning';
    os: string;
    location: string;
    currentMetrics?: {
      cpu: number;
      memory: number;
      network: number;
      upload: number;
      download: number;
    };
  }>;
  isLoading?: boolean;
  error?: string | null;
  isConfigured?: boolean;
  onSelectServer: (id: string) => void;
  onSettings: () => void;
  onRefresh?: () => void;
  onClearError?: () => void;
}

export function ServerList({
  servers,
  isLoading = false,
  error = null,
  isConfigured = false,
  onSelectServer,
  onSettings,
  onRefresh,
  onClearError
}: ServerListProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <ServerIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-slate-900">服务器监控</h1>
                <p className="text-slate-500 text-sm">
                  {!isConfigured
                    ? '未配置 API'
                    : `${servers.length} 台服务器`
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isConfigured && onRefresh && (
                <Button
                  onClick={onRefresh}
                  size="icon"
                  variant="ghost"
                  className="rounded-full w-10 h-10"
                  disabled={isLoading}
                >
                  <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                </Button>
              )}
              <Button
                onClick={onSettings}
                size="icon"
                variant="ghost"
                className="rounded-full w-12 h-12"
              >
                <Settings className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="px-4 pt-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              {onClearError && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearError}
                  className="ml-2 h-6 px-2 text-xs"
                >
                  清除
                </Button>
              )}
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Server List */}
      <div className="p-4 space-y-3 pb-6">
        {!isConfigured ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <Settings className="w-10 h-10 text-amber-600" />
            </div>
            <h3 className="text-slate-900 mb-2 text-lg">请先配置 API 设置</h3>
            <p className="text-slate-500 text-sm text-center mb-6">
              配置监控服务器 API 地址和认证信息以开始使用
            </p>
            <Button
              onClick={onSettings}
              className="bg-blue-500 hover:bg-blue-600"
            >
              <Settings className="w-4 h-4 mr-2" />
              配置 API 设置
            </Button>
          </div>
        ) : isLoading && servers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <RefreshCw className="w-10 h-10 text-blue-600 animate-spin" />
            </div>
            <h3 className="text-slate-900 mb-2">正在加载服务器列表</h3>
            <p className="text-slate-500 text-sm text-center">
              请稍候，正在从监控服务器获取数据...
            </p>
          </div>
        ) : servers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <ServerIcon className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-slate-900 mb-2">暂无服务器</h3>
            <p className="text-slate-500 text-sm text-center mb-6">
              监控服务器暂时没有发现任何已注册的服务器
            </p>
            {onRefresh && (
              <Button
                onClick={onRefresh}
                variant="outline"
                className="mb-2"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            )}
          </div>
        ) : (
          servers.map(server => (
            <ServerCard
              key={server.id}
              server={server}
              onClick={() => onSelectServer(server.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
