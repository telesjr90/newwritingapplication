#!/bin/bash
set -e

# Check for broken links
echo "Checking for broken links..."
find project/docs -type f -name "*.md" -exec markdown-link-check {} \;

# Validate documentation build
echo "Building documentation..."
cd project
mkdocs build --strict

# Run automated tests
echo "Running documentation tests..."
jest docs/__tests__

# Print summary
echo "Documentation consolidation complete!"
echo "New structure created at: project/docs"
echo "Backup available at: $BACKUP_DIR" 