import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Eye, EyeOff, Server, Key, TestTube } from "lucide-react";
import { toast } from "sonner";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: {
    apiUrl: string;
    apiPort: string;
    apiKey: string;
  };
  onSave: (settings: {
    apiUrl: string;
    apiPort: string;
    apiKey: string;
  }) => void;
  isAuthenticating?: boolean;
  onVerify?: (settings: {
    apiUrl: string;
    apiPort: string;
    apiKey: string;
  }) => Promise<boolean>;
}

export function SettingsDialog({
  open,
  onOpenChange,
  settings,
  onSave,
  isAuthenticating = false,
  onVerify,
}: SettingsDialogProps) {
  const [formData, setFormData] = useState(settings);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.apiUrl || !formData.apiPort) {
      toast.error("请填写接口地址和端口");
      return;
    }

    // 如果有 API Key，先进行验证
    if (formData.apiKey && onVerify) {
      setIsVerifying(true);
      try {
        const isValid = await onVerify(formData);
        if (!isValid) {
          setIsVerifying(false);
          return;
        }
      } catch (error) {
        setIsVerifying(false);
        return;
      }
    }

    onSave(formData);
    onOpenChange(false);
  };

  const handleTestConnection = async () => {
    if (!formData.apiUrl || !formData.apiPort || !formData.apiKey) {
      toast.error("请先填写完整的 API 配置");
      return;
    }

    if (!onVerify) {
      toast.error("验证功能不可用");
      return;
    }

    setIsVerifying(true);
    try {
      const isValid = await onVerify(formData);
      if (isValid) {
        toast.success("API 连接测试成功");
      } else {
        toast.error("API 连接测试失败，请检查配置");
      }
    } catch (error) {
      toast.error("连接测试时发生错误");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95%] max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            API 设置
          </DialogTitle>
          <DialogDescription>
            配置监控服务器 API 接口信息，设置将保存在本地存储中
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic" className="flex items-center gap-2">
                <Server className="w-4 h-4" />
                基础设置
              </TabsTrigger>
              <TabsTrigger value="test" className="flex items-center gap-2">
                <TestTube className="w-4 h-4" />
                连接测试
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="apiUrl" className="flex items-center gap-2">
                  API 地址
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="apiUrl"
                  placeholder="例如：http://localhost 或 https://api.example.com"
                  value={formData.apiUrl}
                  onChange={(e) => setFormData({ ...formData, apiUrl: e.target.value })}
                  className="h-12"
                  required
                />
                <p className="text-xs text-slate-500">
                  请输入监控服务器的基础地址
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="apiPort" className="flex items-center gap-2">
                  端口号
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="apiPort"
                  placeholder="例如：8080"
                  value={formData.apiPort}
                  onChange={(e) => setFormData({ ...formData, apiPort: e.target.value })}
                  className="h-12"
                  pattern="[0-9]+"
                  required
                />
                <p className="text-xs text-slate-500">
                  默认端口号为 8080
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="apiKey" className="flex items-center gap-2">
                  API Key
                  <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="apiKey"
                    type={showApiKey ? "text" : "password"}
                    placeholder="输入 API 认证密钥"
                    value={formData.apiKey}
                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                    className="h-12 pr-12"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-slate-500">
                  用于身份验证的 API Key，请联系管理员获取
                </p>
              </div>
            </TabsContent>

            <TabsContent value="test" className="space-y-4 mt-6">
              <div className="bg-slate-50 rounded-lg p-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <TestTube className="w-4 h-4" />
                  连接测试
                </h4>
                <p className="text-sm text-slate-600 mb-4">
                  测试当前配置是否能正常连接到监控服务器
                </p>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isVerifying || !formData.apiKey}
                  className="w-full h-12"
                >
                  {isVerifying ? (
                    <>
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
                      测试中...
                    </>
                  ) : (
                    <>
                      <TestTube className="w-4 h-4 mr-2" />
                      测试连接
                    </>
                  )}
                </Button>

                {!formData.apiKey && (
                  <p className="text-xs text-red-500 mt-2">
                    请先填写 API Key 再进行测试
                  </p>
                )}
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium mb-2 text-blue-900">使用说明</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• 请确保监控服务器正在运行</li>
                  <li>• API 地址和端口需要正确配置</li>
                  <li>• API Key 是必需的，请联系管理员获取</li>
                  <li>• 配置保存后，下次打开页面会自动加载</li>
                </ul>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 h-12"
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={isAuthenticating || isVerifying}
              className="flex-1 h-12 bg-blue-500 hover:bg-blue-600"
            >
              {isAuthenticating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  验证中...
                </>
              ) : (
                '保存设置'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}