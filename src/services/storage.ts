interface AppSettings {
  apiUrl: string;
  apiPort: string;
  apiKey: string;
}

class StorageService {
  private readonly STORAGE_KEY = 'monitor_app_settings';
  private readonly COOKIE_EXPIRY_DAYS = 365;

  private setCookie(name: string, value: string, days: number) {
    if (typeof document === 'undefined') return;

    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    let cookieString = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Strict`;

    if (window.location.protocol === 'https:') {
      cookieString += ';Secure';
    }

    document.cookie = cookieString;
  }

  private getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;

    const nameEQ = name + "=";
    const ca = document.cookie.split(';');

    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
    return null;
  }

  private deleteCookie(name: string) {
    if (typeof document === 'undefined') return;

    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Strict`;
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      const jsonValue = JSON.stringify(settings);

      // 保存到 localStorage
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.STORAGE_KEY, jsonValue);
      }

      // 保存到 cookie
      this.setCookie(this.STORAGE_KEY, jsonValue, this.COOKIE_EXPIRY_DAYS);

      console.log('Settings saved successfully');
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  }

  async loadSettings(): Promise<AppSettings> {
    const defaultSettings: AppSettings = {
      apiUrl: 'http://localhost',
      apiPort: '8080',
      apiKey: '',
    };

    try {
      let jsonValue: string | null = null;

      // 首先尝试从 localStorage 读取
      if (typeof localStorage !== 'undefined') {
        jsonValue = localStorage.getItem(this.STORAGE_KEY);
      }

      // 如果 localStorage 没有数据，尝试从 cookie 读取
      if (!jsonValue) {
        jsonValue = this.getCookie(this.STORAGE_KEY);
      }

      if (jsonValue) {
        const settings = JSON.parse(jsonValue);

        // 验证设置格式
        if (this.validateSettings(settings)) {
          console.log('Settings loaded successfully');
          return settings;
        }
      }

      console.log('Using default settings');
      return defaultSettings;
    } catch (error) {
      console.error('Failed to load settings:', error);
      return defaultSettings;
    }
  }

  private validateSettings(settings: any): settings is AppSettings {
    return (
      typeof settings === 'object' &&
      settings !== null &&
      typeof settings.apiUrl === 'string' &&
      typeof settings.apiPort === 'string' &&
      typeof settings.apiKey === 'string'
    );
  }

  async clearSettings(): Promise<void> {
    try {
      // 清除 localStorage
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(this.STORAGE_KEY);
      }

      // 清除 cookie
      this.deleteCookie(this.STORAGE_KEY);

      console.log('Settings cleared successfully');
    } catch (error) {
      console.error('Failed to clear settings:', error);
      throw error;
    }
  }

  // 检查是否有保存的设置
  async hasSettings(): Promise<boolean> {
    try {
      let jsonValue: string | null = null;

      if (typeof localStorage !== 'undefined') {
        jsonValue = localStorage.getItem(this.STORAGE_KEY);
      }

      if (!jsonValue) {
        jsonValue = this.getCookie(this.STORAGE_KEY);
      }

      return jsonValue !== null && this.validateSettings(JSON.parse(jsonValue));
    } catch (error) {
      console.error('Failed to check settings:', error);
      return false;
    }
  }
}

export const storageService = new StorageService();