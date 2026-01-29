#!/bin/bash
# Quick start script - run this first!

cd "$(dirname "$0")"

echo "🎯 Zyra Quick Start"
echo "==================="
echo ""

# Check if built
if [ ! -d "dist" ]; then
    echo "📦 Building project..."
    npm run build
    echo ""
fi

# Run the demo
echo "🚀 Running demo..."
echo ""
npm run demo
