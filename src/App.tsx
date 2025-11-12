import { useState, useEffect } from 'react';
import { ServerList } from './components/ServerList';
import { ServerDetail } from './components/ServerDetail';
import { DiskDetail } from './components/DiskDetail';
import { ProcessList } from './components/ProcessList';
import { NetworkDetail } from './components/NetworkDetail';
import { SettingsDialog } from './components/SettingsDialog';
import { Toaster } from './components/ui/sonner';
import { useApi } from './hooks/useApi';

type ViewType = 'list' | 'detail' | 'disk' | 'process' | 'network';

export default function App() {
  const {
    servers,
    isLoading,
    error,
    settings,
    isConfigured,
    isAuthenticating,
    fetchServers,
    getServerDetail,
    getServerHistory,
    deleteServer,
    getDisks,
    getProcesses,
    getNetworkInterfaces,
    saveSettings,
    verifySettings,
    clearError,
    refresh,
  } = useApi();

  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('list');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    // 如果已配置且没有服务器数据，获取服务器列表
    if (isConfigured && servers.length === 0 && !isLoading) {
      fetchServers();
    }
  }, [isConfigured, servers.length, isLoading, fetchServers]);

  const handleBackToList = () => {
    setCurrentView('list');
    setSelectedServerId(null);
  };

  const handleBackToDetail = () => {
    setCurrentView('detail');
  };

  const handleDeleteServer = async () => {
    if (selectedServerId) {
      await deleteServer(selectedServerId);
      handleBackToList();
    }
  };

  const handleSelectServer = (id: string) => {
    setSelectedServerId(id);
    setCurrentView('detail');
  };

  const handleSaveSettings = async (newSettings: typeof settings) => {
    const success = await saveSettings(newSettings);
    if (success) {
      setIsSettingsOpen(false);
    }
  };

  const handleOpenSettings = () => {
    setIsSettingsOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {currentView === 'list' && (
        <ServerList
          servers={servers}
          isLoading={isLoading}
          error={error}
          isConfigured={isConfigured}
          onSelectServer={handleSelectServer}
          onSettings={handleOpenSettings}
          onRefresh={refresh}
          onClearError={clearError}
        />
      )}

      {currentView === 'detail' && selectedServerId && (
        <ServerDetail
          serverId={selectedServerId}
          onBack={handleBackToList}
          onDiskDetail={() => setCurrentView('disk')}
          onProcessList={() => setCurrentView('process')}
          onNetworkDetail={() => setCurrentView('network')}
          onDelete={handleDeleteServer}
          getServerDetail={getServerDetail}
          getServerHistory={getServerHistory}
          getDisks={getDisks}
          getProcesses={getProcesses}
          getNetworkInterfaces={getNetworkInterfaces}
        />
      )}

      {currentView === 'disk' && selectedServerId && (
        <DiskDetail
          serverId={selectedServerId}
          onBack={handleBackToDetail}
          getDisks={getDisks}
          getServerDetail={getServerDetail}
        />
      )}

      {currentView === 'process' && selectedServerId && (
        <ProcessList
          serverId={selectedServerId}
          onBack={handleBackToDetail}
          getProcesses={getProcesses}
          getServerDetail={getServerDetail}
        />
      )}

      {currentView === 'network' && selectedServerId && (
        <NetworkDetail
          serverId={selectedServerId}
          onBack={handleBackToDetail}
          getNetworkInterfaces={getNetworkInterfaces}
          getServerDetail={getServerDetail}
        />
      )}

      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={settings}
        onSave={handleSaveSettings}
        isAuthenticating={isAuthenticating}
        onVerify={verifySettings}
      />

      <Toaster />
    </div>
  );
}
