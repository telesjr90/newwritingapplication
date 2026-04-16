#!/bin/bash
set -e

# Set variables
BACKUP_DIR="project/backup_$(date +%Y%m%d)"
NEW_DOCS_DIR="project/docs"
TEMP_DIR="/tmp/doc-consolidation"

# Create directories
mkdir -p "$BACKUP_DIR"
mkdir -p "$NEW_DOCS_DIR"/{api,development,operations}
mkdir -p "$TEMP_DIR"

# Backup existing documentation
echo "Creating backup..."
cp -r project/docs/* "$BACKUP_DIR"/
cp -r deprecateddocs/* "$BACKUP_DIR"/deprecated/

# Function to extract relevant sections from markdown files
extract_sections() {
    local file=$1
    local section=$2
    local output=$3
    awk "/^#+\s*$section/,/^#+/" "$file" > "$output"
}

# Consolidate main README
cat << EOF > "$NEW_DOCS_DIR/README.md"
# Dramatica Analysis System

## Overview
The Dramatica Analysis System is a comprehensive text analysis platform that combines 
traditional narrative analysis with Dramatica theory principles.

## Quick Start
- [API Documentation](./api/reference.md)
- [Development Guide](./development/setup.md)
- [Operations Guide](./operations/monitoring.md)

## Architecture
$(extract_sections "project/docs/system/README.md" "Architecture" "$TEMP_DIR/arch.md")

## Components
$(extract_sections "project/docs/system/README.md" "Components" "$TEMP_DIR/components.md")

## Security
$(extract_sections "project/docs/monitoring/README.md" "Security" "$TEMP_DIR/security.md")
EOF 