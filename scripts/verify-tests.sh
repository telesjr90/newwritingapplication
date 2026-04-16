#!/bin/bash
set -e

echo "Running unit tests..."
npm run test:unit

echo "Running integration tests..."
npm run test:integration

echo "Running E2E tests..."
npm run test:e2e

echo "Checking test coverage..."
npm run test:coverage

# Verify no tests were lost in migration
OLD_TEST_COUNT=$(find "$BACKUP_DIR" -name "*.test.ts" | wc -l)
NEW_TEST_COUNT=$(find "$NEW_TESTS_DIR" -name "*.test.ts" | wc -l)

if [ "$NEW_TEST_COUNT" -lt "$OLD_TEST_COUNT" ]; then
    echo "Warning: Fewer test files in new structure!"
    exit 1
fi

echo "Test consolidation complete!"
echo "New structure created at: $NEW_TESTS_DIR"
echo "Backup available at: $BACKUP_DIR" 