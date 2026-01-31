import { Client } from 'ssh2';
import crypto from 'crypto';
import net from 'net';

export class SSHService {
  constructor() {
    this.activeConnections = new Map();
    this.localPort = 18789;
  }

  async checkPortInUse(port) {
    return new Promise((resolve) => {
      const socket = net.createConnection({ port, host: '127.0.0.1' });
      socket.on('connect', () => {
        socket.end();
        resolve(true);
      });
      socket.on('error', (err) => {
        resolve(false);
      });
    });
  }

  async connect(config) {
    const { host, username, password, port = 22, token } = config;
    
    return new Promise(async (resolve, reject) => {
      const conn = new Client();
      const connectionId = crypto.randomUUID();
      this.lastConfig = { host, username, password, port, token };

      // 如果已存在连接或本地端口已在使用，直接返回成功并引导跳转
      try {
        if (this.activeConnections.size > 0) {
          const [, existing] = this.activeConnections.entries().next().value;
          resolve({
            success: true,
            tunnelId: existing ? existing.tunnelId || 'existing' : 'existing',
            message: '本地隧道已存在，直接使用',
            localPort: this.localPort,
            targetHost: existing?.config?.host || host,
            token: existing?.config?.token || token
          });
          return;
        }
        const inUse = await this.checkPortInUse(this.localPort);
        if (inUse) {
          resolve({
            success: true,
            tunnelId: 'existing',
            message: '本地端口占用，视为隧道已运行，直接跳转',
            localPort: this.localPort,
            targetHost: host,
            token
          });
          return;
        }
      } catch {}

      conn.on('ready', () => {
        console.log(`SSH连接成功: ${username}@${host}:${port}`);
        // 创建本地TCP服务，转发到远端127.0.0.1:18789
        const server = net.createServer((socket) => {
          try {
            socket.setKeepAlive(true, 15000);
          } catch {}
          const currentConn = this.activeConnections.get(connectionId)?.connection || conn;
          if (!currentConn) {
            socket.destroy();
            return;
          }
          currentConn.forwardOut('127.0.0.1', socket.localPort || 0, '127.0.0.1', 18789, (err, stream) => {
            if (err) {
              console.error('端口转发失败:', err);
              socket.destroy();
              return;
            }
            socket.pipe(stream);
            stream.pipe(socket);
            stream.on('close', () => socket.end());
            socket.on('close', () => stream.end());
          });
        });

        server.on('error', (err) => {
          console.error('本地转发服务错误:', err);
          if (err && err.code === 'EADDRINUSE') {
            // 端口已占用，直接返回可用结果，引导前端跳转
            resolve({
              success: true,
              tunnelId: 'existing',
              message: '本地端口占用，直接使用现有隧道',
              localPort: this.localPort,
              targetHost: host,
              token
            });
            return;
          }
          conn.end();
          reject(new Error('本地转发服务错误: ' + err.message));
        });

        server.listen(this.localPort, '127.0.0.1', () => {
          console.log('端口转发建立成功，监听本地端口', this.localPort);
          this.activeConnections.set(connectionId, {
            connection: conn,
            server,
            config: {
              host,
              username,
              port,
              token,
              localPort: this.localPort,
              connectedAt: new Date().toISOString()
            }
          });

          resolve({
            success: true,
            tunnelId: connectionId,
            message: 'SSH隧道建立成功',
            localPort: this.localPort,
            targetHost: host,
            token
          });
        });
      });

      conn.on('error', (err) => {
        console.error('SSH连接错误:', err);
        reject(new Error('SSH连接失败: ' + err.message));
      });

      conn.on('close', async () => {
        console.log(`SSH连接关闭: ${connectionId}`);
        const record = this.activeConnections.get(connectionId);
        if (!record) {
          this.activeConnections.delete(connectionId);
          return;
        }
        try {
          const reConn = new Client();
          reConn.on('ready', () => {
            record.connection = reConn;
            console.log('SSH自动重连成功');
          });
          reConn.on('error', (err) => {
            console.error('SSH自动重连失败:', err);
          });
          reConn.connect({
            host: this.lastConfig.host,
            username: this.lastConfig.username,
            password: this.lastConfig.password,
            port: this.lastConfig.port,
            readyTimeout: 20000,
            keepaliveInterval: 5000,
            keepaliveCountMax: 6
          });
        } catch (e) {
          console.error('自动重连过程异常:', e);
        }
      });

      conn.connect({
        host,
        username,
        password,
        port,
        readyTimeout: 30000,
        keepaliveInterval: 15000,
        keepaliveCountMax: 120
      });
    });
  }

  disconnect(tunnelId) {
    const connection = this.activeConnections.get(tunnelId);
    if (connection) {
      try {
        if (connection.server) {
          connection.server.close();
        }
      } catch {}
      connection.connection.end();
      this.activeConnections.delete(tunnelId);
      return { success: true, message: 'SSH隧道已断开' };
    }
    return { success: false, message: '未找到指定的隧道' };
  }

  getStatus() {
    if (this.activeConnections.size === 0) {
      return { connected: false };
    }

    const [tunnelId, connection] = this.activeConnections.entries().next().value;
    return {
      connected: true,
      tunnelId,
      localPort: connection.config.localPort,
      targetHost: connection.config.host,
      connectedAt: connection.config.connectedAt,
      token: connection.config.token
    };
  }

  getActiveConnections() {
    return Array.from(this.activeConnections.keys());
  }
}
