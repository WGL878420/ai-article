#!/bin/bash
set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_PORT=3001
FRONTEND_PORT=5173

echo "=== AiArticle 启动脚本 ==="

# ── [1/3] 清理已有进程 ──
echo "[1/3] 清理已有进程..."
for port in $FRONTEND_PORT $BACKEND_PORT; do
  pids=$(lsof -ti :$port 2>/dev/null || true)
  if [ -n "$pids" ]; then
    echo "  端口 $port 被占用 (PID: $pids)，正在终止..."
    kill -9 $pids 2>/dev/null || true
  fi
done
sleep 1
echo "  已清理"

# ── [2/3] 启动后端 ──
echo "[2/3] 启动后端 (port $BACKEND_PORT)..."
cd "$PROJECT_DIR/backend"
npm run dev &
BACKEND_PID=$!

# ── [3/3] 启动前端 ──
echo "[3/3] 启动前端 (port $FRONTEND_PORT)..."
cd "$PROJECT_DIR/frontend"
npx vite --port $FRONTEND_PORT &
FRONTEND_PID=$!

echo ""
echo "╔══════════════════════════════════════╗"
echo "║      AiArticle 启动成功              ║"
echo "╠══════════════════════════════════════╣"
echo "║  前端: http://localhost:$FRONTEND_PORT         ║"
echo "║  后端: http://localhost:$BACKEND_PORT         ║"
echo "║  API:  http://localhost:$BACKEND_PORT/api     ║"
echo "╚══════════════════════════════════════╝"
echo ""
echo "按 Ctrl+C 停止所有服务"

trap "echo '正在停止...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM

wait
