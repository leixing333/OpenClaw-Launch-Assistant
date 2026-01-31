import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { SSHService } from './ssh-service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const sshService = new SSHService();

app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, '../dist')));

app.post('/api/connect', async (req, res) => {
  try {
    const { host, username, password, port = 22, token } = req.body;
    
    if (!host || !username || !password) {
      return res.status(400).json({
        success: false,
        message: '缺少必需的连接参数'
      });
    }

    const result = await sshService.connect({
      host,
      username,
      password,
      port,
      token
    });

    res.json(result);
  } catch (error) {
    console.error('连接失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'SSH连接失败'
    });
  }
});

app.post('/api/disconnect', (req, res) => {
  try {
    const { tunnelId } = req.body;
    const result = sshService.disconnect(tunnelId);
    res.json(result);
  } catch (error) {
    console.error('断开连接失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '断开连接失败'
    });
  }
});

app.get('/api/status', (req, res) => {
  try {
    const status = sshService.getStatus();
    res.json(status);
  } catch (error) {
    console.error('获取状态失败:', error);
    res.status(500).json({
      connected: false,
      error: error.message
    });
  }
});

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../dist/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`访问 http://localhost:${PORT} 使用网页助手`);
});