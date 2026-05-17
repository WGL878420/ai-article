#!/usr/bin/env bash
# ============================================================
# index-project.sh — AI 项目深度索引生成器
#
# 用法:
#   bash scripts/index-project.sh              # 索引当前目录
#   bash scripts/index-project.sh /path/to/project  # 索引指定目录
#
# 产出:
#   docs/REPO_MAP.md    — 项目导航地图（先读这个）
#   docs/EXPLAIN.md     — 详细项目说明
#   终端输出 stack       — 技术栈检测
#
# 依赖:
#   explainthisrepo (pip install explainthisrepo)
#   OpenAI 兼容的 API key（配置在 ~/.config/explainthisrepo/config.toml）
# ============================================================

set -euo pipefail

PROJECT_DIR="${1:-$(pwd)}"
PROJECT_DIR="$(cd "$PROJECT_DIR" && pwd)"
DOCS_DIR="$PROJECT_DIR/docs"

# 颜色
GREEN='\033[32m'
YELLOW='\033[33m'
RED='\033[31m'
BOLD='\033[1m'
NC='\033[0m'

info()  { printf "  ${GREEN}[ok]${NC} %s\n" "$*"; }
warn()  { printf "  ${YELLOW}[!!]${NC} %s\n" "$*"; }
err()   { printf "  ${RED}[error]${NC} %s\n" "$*"; }
step()  { printf "\n${BOLD}── %s ──${NC}\n" "$*"; }

echo ""
echo "============================================"
echo "  AI Project Indexer"
echo "  Target: $PROJECT_DIR"
echo "============================================"

# ── 1. Check explainthisrepo ──
step "1/4  检查 explainthisrepo"
if command -v explainthisrepo &>/dev/null || command -v etr &>/dev/null; then
  info "explainthisrepo 已安装 ($(explainthisrepo --version 2>&1 | head -1))"
  ETR="explainthisrepo"
elif command -v pip3 &>/dev/null; then
  warn "未安装，正在用 pip3 安装..."
  pip3 install explainthisrepo 2>&1 | tail -3
  ETR="explainthisrepo"
elif command -v pip &>/dev/null; then
  warn "未安装，正在用 pip 安装..."
  pip install explainthisrepo 2>&1 | tail -3
  ETR="explainthisrepo"
else
  err "需要 pip3 来安装 explainthisrepo，先安装 Python 3"
  exit 1
fi

# ── 2. Check LLM config ──
step "2/4  检查 LLM 配置"
CONFIG_FILE="$HOME/.config/explainthisrepo/config.toml"
if [ -f "$CONFIG_FILE" ]; then
  if grep -q "api_key" "$CONFIG_FILE" 2>/dev/null; then
    info "LLM 配置已就绪 ($CONFIG_FILE)"
  else
    warn "config.toml 存在但缺少 api_key，请运行 explainthisrepo init"
  fi
else
  warn "未检测到 LLM 配置"
  echo ""
  echo "ExplainThisRepo 需要 LLM 才能分析项目。运行配置向导:"
  echo ""
  echo "  explainthisrepo init"
  echo ""
  echo "或者手动创建 $CONFIG_FILE，格式参考:"
  echo ""
  echo "  [llm]"
  echo "  provider = \"openai\""
  echo ""
  echo "  [providers.openai]"
  echo "  api_key = \"sk-xxx\""
  echo "  model = \"gpt-4o-mini\""
  echo "  base_url = \"https://api.openai.com/v1\""
  echo ""
  echo "跳过 LLM 步骤，继续生成 stack 检测..."
  SKIP_LLM=1
fi

# ── 3. Create docs directory ──
mkdir -p "$DOCS_DIR"

# ── 4. Generate ──
step "3/4  生成 Stack 检测"
cd "$PROJECT_DIR"

if ! $ETR . --stack 2>&1; then
  warn "Stack 检测失败，跳过"
fi

step "4/4  生成项目索引文档"

MAP_OUT="$DOCS_DIR/REPO_MAP.md"
EXPLAIN_OUT="$DOCS_DIR/EXPLAIN.md"

if [ "${SKIP_LLM:-0}" -eq 1 ]; then
  warn "跳过 REPO_MAP.md 和 EXPLAIN.md（需要 LLM）"
else
  echo ""
  echo "  正在生成导航地图..."
  if $ETR "$PROJECT_DIR" --map --output "$MAP_OUT" 2>&1; then
    info "REPO_MAP.md → $MAP_OUT"
  else
    warn "REPO_MAP.md 生成失败"
  fi

  echo ""
  echo "  正在生成详细说明..."
  if $ETR "$PROJECT_DIR" --detailed --output "$EXPLAIN_OUT" 2>&1; then
    info "EXPLAIN.md → $EXPLAIN_OUT"
  else
    warn "EXPLAIN.md 生成失败"
  fi
fi

# ── Done ──
echo ""
echo "============================================"
echo "  索引完成！AI 现在可以读取:"
echo "  - $MAP_OUT"
echo "  - $EXPLAIN_OUT"
echo ""
echo "  确保 AGENTS.md 里有:"
echo "  > First read: docs/REPO_MAP.md"
echo "============================================"
echo ""
