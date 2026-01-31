import React, { useEffect, useState } from 'react';
import { ExternalLink, RotateCcw, Home } from 'lucide-react';

export default function OpenClaw() {
  const [url, setUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const localPort = params.get('port') || '18789';
    
    if (token) {
      setUrl(`http://localhost:${localPort}/?token=${token}`);
    } else {
      setUrl(`http://localhost:${localPort}/`);
    }
    
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000);

    const keepalive = setInterval(() => {
      const pingUrl = `${window.location.protocol}//localhost:${localPort}/?token=${token || ''}&ka=${Date.now()}`;
      fetch(pingUrl, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
    }, 25000);

    return () => {
      clearTimeout(timer);
      clearInterval(keepalive);
    };
  }, []);

  const handleRefresh = () => {
    const iframe = document.querySelector('iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  const handleOpenNewTab = () => {
    window.open(url, '_blank');
  };

  const handleGoHome = () => {
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">正在加载OpenClaw界面...</h2>
          <p className="text-gray-600 dark:text-gray-300">请稍候，正在连接到本地服务</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">OpenClaw 控制台</h1>
            <div className="text-sm text-gray-500 dark:text-gray-300 font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
              {url}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleRefresh}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              刷新
            </button>
            
            <button
              onClick={handleOpenNewTab}
              className="inline-flex items-center px-3 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <ExternalLink className="h-4 w-4 mr-1" />
              新标签页
            </button>
            
            <button
              onClick={handleGoHome}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              <Home className="h-4 w-4 mr-1" />
              返回首页
            </button>
          </div>
        </div>
      </div>
      
      <div className="flex-1 relative">
        <iframe
          src={url}
          className="w-full h-full border-0"
          title="OpenClaw Interface"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          onError={() => {
            // 遇到加载错误时短退避重试
            setTimeout(() => {
              handleRefresh();
            }, 2000);
          }}
        />
        
        <div className="absolute bottom-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 max-w-xs">
          <div className="text-sm text-gray-600">
            <p className="font-medium text-green-600 mb-1">✓ SSH隧道已建立</p>
            <p className="text-gray-600 dark:text-gray-300">正在通过本地端口访问OpenClaw服务</p>
          </div>
        </div>
      </div>
    </div>
  );
}
