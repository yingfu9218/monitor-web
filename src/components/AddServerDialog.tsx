import { useState } from 'react';

interface Server {
  id: string;
  name: string;
  ip: string;
  status: 'online' | 'offline' | 'warning';
  os: string;
  location: string;
}
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';

interface AddServerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (server: Omit<Server, 'id'>) => void;
}

export function AddServerDialog({ open, onOpenChange, onAdd }: AddServerDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    ip: '',
    os: 'Ubuntu 22.04',
    location: '',
    status: 'online' as Server['status'],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.ip || !formData.location) {
      toast.error('请填写所有必填字段');
      return;
    }

    onAdd(formData);
    toast.success('服务器添加成功');
    onOpenChange(false);
    
    // Reset form
    setFormData({
      name: '',
      ip: '',
      os: 'Ubuntu 22.04',
      location: '',
      status: 'online',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90%] max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>添加服务器</DialogTitle>
          <DialogDescription>
            输入服务器信息以添加到监控列表
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">服务器名称 *</Label>
            <Input
              id="name"
              placeholder="例如：生产服务器 01"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ip">IP 地址 *</Label>
            <Input
              id="ip"
              placeholder="例如：192.168.1.100"
              value={formData.ip}
              onChange={(e) => setFormData({ ...formData, ip: e.target.value })}
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="os">操作系统</Label>
            <Select
              value={formData.os}
              onValueChange={(value) => setFormData({ ...formData, os: value })}
            >
              <SelectTrigger className="h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Ubuntu 22.04">Ubuntu 22.04</SelectItem>
                <SelectItem value="Ubuntu 20.04">Ubuntu 20.04</SelectItem>
                <SelectItem value="CentOS 8">CentOS 8</SelectItem>
                <SelectItem value="CentOS 7">CentOS 7</SelectItem>
                <SelectItem value="Debian 11">Debian 11</SelectItem>
                <SelectItem value="Windows Server 2022">Windows Server 2022</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">位置 *</Label>
            <Input
              id="location"
              placeholder="例如：北京"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">状态</Label>
            <Select
              value={formData.status}
              onValueChange={(value: Server['status']) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger className="h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="online">正常</SelectItem>
                <SelectItem value="warning">警告</SelectItem>
                <SelectItem value="offline">离线</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-2">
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
              className="flex-1 h-12 bg-blue-500 hover:bg-blue-600"
            >
              添加
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
