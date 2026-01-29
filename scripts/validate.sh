#!/bin/bash

echo "=========================================="
echo "ZYRA PROJECT VALIDATION"
echo "=========================================="
echo ""

# Count files
echo "📁 Project Files:"
echo "   TypeScript: $(find . -name "*.ts" | grep -v node_modules | grep -v dist | wc -l | tr -d ' ')"
echo "   Tests: $(find tests -name "*.test.ts" 2>/dev/null | wc -l | tr -d ' ')"
echo "   Examples: $(find examples -name "*.ts" 2>/dev/null | wc -l | tr -d ' ')"
echo "   Docs: $(find . -name "*.md" | grep -v node_modules | wc -l | tr -d ' ')"
echo ""

# Build
echo "🔨 Build Status:"
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ Build successful"
else
    echo "   ❌ Build failed"
    exit 1
fi
echo ""

# Tests
echo "🧪 Test Status:"
npm test > /tmp/test-output.txt 2>&1
TEST_EXIT=$?
if [ $TEST_EXIT -eq 0 ]; then
    echo "   ✅ All tests passing"
    grep "Tests:" /tmp/test-output.txt | head -1
    grep "Test Suites:" /tmp/test-output.txt | head -1
else
    echo "   ❌ Some tests failed"
    cat /tmp/test-output.txt
    exit 1
fi
echo ""

# Check dist folder
echo "📦 Build Output:"
if [ -d "dist" ]; then
    DIST_FILES=$(find dist -name "*.js" | wc -l | tr -d ' ')
    echo "   ✅ Compiled: $DIST_FILES JavaScript files"
else
    echo "   ❌ No dist folder"
    exit 1
fi
echo ""

echo "=========================================="
echo "✅ VALIDATION COMPLETE - ALL SYSTEMS GO!"
echo "=========================================="
echo ""
echo "Ready to use:"
echo "  npm run demo"
echo "  npm run test:finder"
echo "  npm test"
