import tkinter as tk
from tkinter import messagebox
import threading
import webbrowser
import socketserver
import select
import paramiko

class TunnelManager:
    def __init__(self):
        self.transport = None
        self.server = None
        self.server_thread = None
        self.running = False

    def start(self, ip, username, password, local_port, remote_port, token, status_cb):
        if self.running:
            status_cb("隧道已运行")
            return

        def run():
            try:
                status_cb("正在连接服务器...")
                client = paramiko.SSHClient()
                client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
                client.connect(ip, port=22, username=username, password=password)
                self.transport = client.get_transport()
                remote_host = "127.0.0.1"

                class Handler(socketserver.BaseRequestHandler):
                    def handle(self):
                        try:
                            chan = self.server.transport.open_channel(
                                "direct-tcpip",
                                (remote_host, remote_port),
                                self.request.getpeername(),
                            )
                        except Exception:
                            return
                        while True:
                            r, _, _ = select.select([self.request, chan], [], [])
                            if self.request in r:
                                data = self.request.recv(16384)
                                if not data:
                                    break
                                chan.sendall(data)
                            if chan in r:
                                data = chan.recv(16384)
                                if not data:
                                    break
                                self.request.sendall(data)
                        chan.close()
                        self.request.close()

                class ForwardServer(socketserver.ThreadingTCPServer):
                    allow_reuse_address = True
                    daemon_threads = True

                self.server = ForwardServer(("127.0.0.1", local_port), Handler)
                self.server.transport = self.transport
                self.running = True
                status_cb("隧道已建立")
                url = f"http://localhost:{local_port}/?token={token}"
                webbrowser.open(url)
                self.server.serve_forever()
            except Exception as e:
                status_cb(f"错误：{e}")
                self.stop()

        self.server_thread = threading.Thread(target=run, daemon=True)
        self.server_thread.start()

    def stop(self):
        try:
            if self.server:
                self.server.shutdown()
                self.server.server_close()
                self.server = None
            if self.transport:
                self.transport.close()
                self.transport = None
            self.running = False
        except Exception:
            pass

def main():
    root = tk.Tk()
    root.title("OpenClaw 一键启动")
    root.geometry("420x320")
    tm = TunnelManager()
    vars = {
        "ip": tk.StringVar(),
        "username": tk.StringVar(value="root"),
        "password": tk.StringVar(),
        "lport": tk.StringVar(value="18789"),
        "rport": tk.StringVar(value="18789"),
        "token": tk.StringVar(value="61bd066d0e0e333ea604b3e8781c2e53"),
    }
    status_var = tk.StringVar(value="等待输入")

    def status_cb(msg):
        status_var.set(msg)

    def start():
        ip = vars["ip"].get().strip()
        if not ip:
            messagebox.showerror("错误", "服务器IP不能为空")
            return
        try:
            lport = int(vars["lport"].get())
            rport = int(vars["rport"].get())
        except ValueError:
            messagebox.showerror("错误", "端口必须为整数")
            return
        tm.start(
            ip,
            vars["username"].get().strip() or "root",
            vars["password"].get(),
            lport,
            rport,
            vars["token"].get().strip(),
            status_cb,
        )

    def stop():
        tm.stop()
        status_cb("隧道已停止")

    pad = 8
    tk.Label(root, text="服务器IP").grid(row=0, column=0, sticky="e", padx=pad, pady=pad)
    tk.Entry(root, textvariable=vars["ip"]).grid(row=0, column=1, columnspan=2, sticky="we", padx=pad, pady=pad)
    tk.Label(root, text="用户名").grid(row=1, column=0, sticky="e", padx=pad, pady=pad)
    tk.Entry(root, textvariable=vars["username"]).grid(row=1, column=1, columnspan=2, sticky="we", padx=pad, pady=pad)
    tk.Label(root, text="密码").grid(row=2, column=0, sticky="e", padx=pad, pady=pad)
    tk.Entry(root, textvariable=vars["password"], show="*").grid(row=2, column=1, columnspan=2, sticky="we", padx=pad, pady=pad)
    tk.Label(root, text="本地端口").grid(row=3, column=0, sticky="e", padx=pad, pady=pad)
    tk.Entry(root, textvariable=vars["lport"]).grid(row=3, column=1, sticky="we", padx=pad, pady=pad)
    tk.Label(root, text="远程端口").grid(row=3, column=2, sticky="we", padx=pad, pady=pad)
    tk.Entry(root, textvariable=vars["rport"]).grid(row=3, column=3, sticky="we", padx=pad, pady=pad)
    tk.Label(root, text="Token").grid(row=4, column=0, sticky="e", padx=pad, pady=pad)
    tk.Entry(root, textvariable=vars["token"]).grid(row=4, column=1, columnspan=2, sticky="we", padx=pad, pady=pad)
    tk.Button(root, text="开始", command=start).grid(row=5, column=1, sticky="we", padx=pad, pady=pad)
    tk.Button(root, text="停止", command=stop).grid(row=5, column=2, sticky="we", padx=pad, pady=pad)
    tk.Label(root, textvariable=status_var, fg="#10893e").grid(row=6, column=0, columnspan=4, sticky="we", padx=pad, pady=pad)
    for i in range(4):
        root.grid_columnconfigure(i, weight=1)
    root.mainloop()

if __name__ == "__main__":
    main()

