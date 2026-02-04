#!/bin/bash

# 개발 서버 시작 스크립트

echo "🚀 Starting development servers..."
echo ""

# API 서버 시작 (백그라운드)
echo "📡 Starting API server (Wrangler) on http://localhost:8788"
npm run dev:api > /tmp/wrangler.log 2>&1 &
WRANGLER_PID=$!

# 잠시 대기
sleep 3

# 프론트엔드 서버 시작
echo "⚛️  Starting frontend server (Vite) on http://localhost:5173"
echo ""
echo "✅ Open http://localhost:5173 in your browser"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Vite 시작 (포그라운드)
npm run dev

# Vite 종료 시 Wrangler도 종료
kill $WRANGLER_PID 2>/dev/null
