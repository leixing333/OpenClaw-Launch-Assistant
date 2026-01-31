#!/bin/bash
# OpenClaw 一键启动SSH隧道并打开浏览器脚本（Mac/Linux）
# 后台运行（-f），断联重试与保活优化

set -e
clear
echo -e "\033[32m===== OpenClaw 一键启动脚本 =====\033[0m"
echo -e "提示：请确保服务器端OpenClaw服务已运行（终端窗口未关闭）\n"

read -p "请输入你的服务器公网IP（例如：1.2.3.4）：" SERVER_IP
if [ -z "$SERVER_IP" ]; then
  echo -e "\033[31m错误：服务器IP不能为空！\033[0m"
  exit 1
fi

if ! command -v sshpass &> /dev/null; then
  echo -e "\033[33m未检测到sshpass，正在提示安装命令...\033[0m"
  echo "  Ubuntu/Debian：sudo apt update && sudo apt install -y sshpass"
  echo "  CentOS/RHEL/OpenCloudOS：sudo yum install -y sshpass"
  echo "  Mac：brew install sshpass（需先安装Homebrew）"
  echo -e "\033[31m安装完成后重新执行本脚本！\033[0m"
  exit 1
fi

read -s -p "请输入服务器root用户密码：" ROOT_PWD
echo -e "\n"

LOCAL_PORT=18789
REMOTE_PORT=18789
TOKEN="61bd066d0e0e333ea604b3e8781c2e53"
OPENCLAW_URL="http://localhost:${LOCAL_PORT}/?token=${TOKEN}"

echo -e "\033[32m正在清理已有${LOCAL_PORT}端口SSH隧道...\033[0m"
pkill -f "ssh -f -N -L ${LOCAL_PORT}:127.0.0.1:${REMOTE_PORT}" &> /dev/null || true

echo -e "\033[32m正在建立SSH隧道，连接服务器 ${SERVER_IP}...\033[0m"
sshpass -p "${ROOT_PWD}" ssh \
  -f -N \
  -o ExitOnForwardFailure=yes \
  -o ServerAliveInterval=60 \
  -o ServerAliveCountMax=3 \
  -L ${LOCAL_PORT}:127.0.0.1:${REMOTE_PORT} \
  root@${SERVER_IP}

if [ $? -eq 0 ]; then
  echo -e "\033[32mSSH隧道建立成功（后台运行）！\033[0m"
  echo -e "\033[32m正在打开浏览器，跳转到OpenClaw界面...\033[0m"
  if [ "$(uname)" == "Darwin" ]; then
    open "${OPENCLAW_URL}"
  else
    xdg-open "${OPENCLAW_URL}" >/dev/null 2>&1 &
  fi
  echo -e "\n\033[32m===== 启动成功！=====\033[0m"
  echo -e "访问地址：${OPENCLAW_URL}"
  echo -e "停止隧道命令：pkill -f \"ssh -f -N -L ${LOCAL_PORT}:127.0.0.1:${REMOTE_PORT}\""
else
  echo -e "\033[31mSSH隧道建立失败！\033[0m"
  echo "可能原因：服务器IP/密码错误、SSH端口未开放（默认22）、服务器端服务未运行"
  exit 1
fi

