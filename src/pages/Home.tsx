import React, { useEffect, useState } from 'react';
import { Server, User, Lock, Hash, Network, Sun, Moon } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface ConnectionForm {
  host: string;
  username: string;
  password: string;
  port: number;
  token: string;
}

export default function Home() {
  const { toggleTheme, isDark } = useTheme();
  const [form, setForm] = useState<ConnectionForm>({
    host: '',
    username: 'root',
    password: '',
    port: 22,
    token: '61bd066d0e0e333ea604b3e8781c2e53'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [profiles, setProfiles] = useState<ConnectionForm[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('openclaw_profiles');
    if (saved) {
      let parsed: ConnectionForm[] | null = null;
      try {
        parsed = JSON.parse(saved);
      } catch (e) {
        parsed = null;
      }
      if (parsed) {
        setProfiles(parsed);
      }
    }
  }, []);

  const saveProfiles = (list: ConnectionForm[]) => {
    setProfiles(list);
    localStorage.setItem('openclaw_profiles', JSON.stringify(list));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === 'port' ? parseInt(value) || 22 : value
    }));
  };

  const validateForm = (): boolean => {
    if (!form.host) {
      setError('请输入服务器IP地址');
      return false;
    }
    if (!form.username) {
      setError('请输入用户名');
      return false;
    }
    if (!form.password) {
      setError('请输入密码');
      return false;
    }
    if (form.port < 1 || form.port > 65535) {
      setError('端口范围应在1-65535之间');
      return false;
    }
    setError('');
    return true;
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      let data: any = null;
      const ct = response.headers.get('content-type') || '';
      try {
        data = ct.includes('application/json') ? await response.json() : { success: false, message: await response.text() };
      } catch {
        data = { success: false, message: '服务器响应解析失败' };
      }

      if (data.success) {
        const nextProfiles = [form, ...profiles.filter(p => p.host !== form.host || p.username !== form.username || p.port !== form.port)];
        saveProfiles(nextProfiles);
        window.location.href = `/status?token=${encodeURIComponent(form.token)}`;
      } else {
        setError(data.message || (!response.ok ? `请求失败(${response.status})` : '连接失败'));
      }
    } catch (err) {
      setError('网络错误或服务未启动，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 relative">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">OpenClaw启动助手</h1>
          <p className="text-gray-600 dark:text-gray-300">简洁精美的SSH隧道连接工具</p>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="切换主题"
            className="absolute right-0 -top-1 inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <form onSubmit={handleConnect} className="space-y-6">
            <div>
              <label htmlFor="host" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                服务器IP地址
              </label>
              <div className="relative">
                <Server className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  id="host"
                  name="host"
                  value={form.host}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
                  placeholder="例如：192.168.1.100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                用户名
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={form.username}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
                  placeholder="默认：root"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                密码
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={form.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
                  placeholder="请输入密码"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="port" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  端口
                </label>
                <div className="relative">
                  <Network className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="number"
                    id="port"
                    name="port"
                    value={form.port}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
                    placeholder="22"
                    min="1"
                    max="65535"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="token" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Token
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    id="token"
                    name="token"
                    value={form.token}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
                    placeholder="访问Token"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-900/40 border border-red-700 rounded-md p-3">
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  连接中...
                </span>
              ) : (
                '建立连接'
              )}
            </button>
          </form>
          <div className="mt-8">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">已保存的登录</h3>
              <button
                type="button"
                onClick={() => saveProfiles([form, ...profiles.filter(p => p.host !== form.host || p.username !== form.username || p.port !== form.port)])}
                className="text-xs px-2 py-1 bg-gray-700 text-gray-200 rounded hover:bg-gray-600"
              >
                保存当前
              </button>
            </div>
            {profiles.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">暂无保存的登录</p>
            ) : (
              <ul className="space-y-2">
                {profiles.map((p, idx) => (
                  <li key={idx} className="flex items-center justify-between bg-gray-700 rounded px-3 py-2">
                    <div className="text-xs text-gray-200">
                      <div className="font-mono">{p.host}:{p.port}</div>
                      <div className="text-gray-400">{p.username} · token:{(p.token || '').slice(0,6)}…</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                        onClick={() => setForm(p)}
                      >填入</button>
                      <button
                        className="text-xs px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        onClick={() => {
                          const next = profiles.filter((_, i) => i !== idx);
                          saveProfiles(next);
                        }}
                      >删除</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-400">
            确保服务器端OpenClaw服务已运行
          </p>
        </div>
      </div>
    </div>
  );
}
