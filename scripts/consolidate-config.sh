#!/bin/bash
set -e

# Set variables
BACKUP_DIR="project/backup_$(date +%Y%m%d)/config"
BASE_CONFIG_DIR="project/k8s/base"
OVERLAY_DIR="project/k8s/overlays"

# Create directories
mkdir -p "$BACKUP_DIR"
mkdir -p "$BASE_CONFIG_DIR"
mkdir -p "$OVERLAY_DIR"/{development,staging,production}

# Backup existing configurations
echo "Creating configuration backup..."
cp -r project/k8s/* "$BACKUP_DIR"/ 