import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle, Loader, RefreshCw, ExternalLink } from 'lucide-react';

interface ConnectionStatus {
  connected: boolean;
  tunnelId?: string;
  localPort?: number;
  targetHost?: string;
  connectedAt?: string;
  error?: string;
  token?: string;
}

export default function Status() {
  const [status, setStatus] = useState<ConnectionStatus>({ connected: false });
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/status');
      const data = await response.json();
      setStatus(data);
      
      if (data.connected && data.localPort) {
        setTimeout(() => {
          navigate(`/openclaw?token=${encodeURIComponent(data.token || '')}&port=${data.localPort}`);
        }, 800);
      }
    } catch (error) {
      setStatus({ connected: false, error: '无法获取连接状态' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, [retryCount]);

  const handleRetry = () => {
    setLoading(true);
    setRetryCount(prev => prev + 1);
  };

  const handleManualRedirect = () => {
    if (status.connected && status.localPort) {
      const token = status.token || '';
      navigate(`/openclaw?token=${encodeURIComponent(token)}&port=${status.localPort}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">正在建立连接...</h2>
          <p className="text-gray-600 dark:text-gray-300">请稍候，系统正在建立SSH隧道</p>
        </div>
      </div>
    );
  }

  if (status.connected) {
    return (
      <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">连接成功！</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">SSH隧道已建立，正在跳转到OpenClaw界面...</p>
          
          <div className="bg-gray-50 rounded-md p-4 mb-6">
            <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
              <div>隧道ID: <span className="font-mono text-gray-900 dark:text-gray-100">{status.tunnelId}</span></div>
              <div>本地端口: <span className="font-mono text-gray-900 dark:text-gray-100">{status.localPort}</span></div>
              <div>目标主机: <span className="font-mono text-gray-900 dark:text-gray-100">{status.targetHost}</span></div>
              <div>连接时间: <span className="font-mono text-gray-900 dark:text-gray-100">{status.connectedAt}</span></div>
            </div>
          </div>

          <button
            onClick={handleManualRedirect}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200 flex items-center justify-center"
          >
            <ExternalLink className="h-5 w-5 mr-2" />
            立即访问OpenClaw
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-rose-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">连接失败</h2>
        <p className="text-gray-600 mb-6">{status.error || '无法建立SSH隧道连接'}</p>
        
        <div className="bg-gray-50 rounded-md p-4 mb-6">
          <p className="text-sm text-gray-600">
            可能的原因：
          </p>
          <ul className="text-sm text-gray-600 mt-2 space-y-1">
            <li>• 服务器IP地址错误</li>
            <li>• 用户名或密码错误</li>
            <li>• 服务器SSH端口未开放</li>
            <li>• 服务器端服务未运行</li>
          </ul>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleRetry}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 flex items-center justify-center"
          >
            <RefreshCw className="h-5 w-5 mr-2" />
            重试连接
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200"
          >
            返回配置页面
          </button>
        </div>
      </div>
    </div>
  );
}
