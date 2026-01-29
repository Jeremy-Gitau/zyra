#!/bin/bash

# Zyra - Run All Tests and Demos
# Run this script to see everything in action!

cd "$(dirname "$0")"

echo "🚀 Zyra - Running All Tests and Demos"
echo "======================================"
echo ""

# Run tests
echo "1️⃣  Running Unit Tests..."
echo "---"
npm test
TEST_STATUS=$?
echo ""

if [ $TEST_STATUS -ne 0 ]; then
    echo "❌ Tests failed. Fix errors before continuing."
    exit 1
fi

# Run basic finder test
echo ""
echo "2️⃣  Running Basic Finder Test..."
echo "---"
npm run test:finder
echo ""

# Run advanced test
echo ""
echo "3️⃣  Running Advanced Finder Test..."
echo "---"
npm run test:finder:advanced
echo ""

# Run comprehensive demo
echo ""
echo "4️⃣  Running Comprehensive Demo..."
echo "---"
npm run demo
echo ""

echo "======================================"
echo "✅ All tests and demos completed!"
echo ""
echo "Try these commands yourself:"
echo "  npm test                      # Unit tests"
echo "  npm run demo                  # Full demo"
echo "  npm run test:finder           # Basic Finder test"
echo "  npm run demo:finder           # Interactive automation"
