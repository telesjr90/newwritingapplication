#!/bin/bash
set -e

# Set variables
BACKUP_DIR="project/backup_$(date +%Y%m%d)/tests"
NEW_TESTS_DIR="project/src/tests"
TEMP_DIR="/tmp/test-consolidation"

# Create directories
mkdir -p "$BACKUP_DIR"
mkdir -p "$NEW_TESTS_DIR"/{unit,integration,e2e}
mkdir -p "$TEMP_DIR"

# Backup existing tests
echo "Creating test backup..."
cp -r project/src/tests/* "$BACKUP_DIR"/
cp -r project/src/integration/tests/* "$BACKUP_DIR"/integration/

# Consolidate test utilities
echo "Consolidating test utilities..."
cat << EOF > "$NEW_TESTS_DIR/utils/test-helpers.ts"
import { DramaticaEngine } from '../../analysis/dramatica/engine';
import { CharacterDetector } from '../../analysis/characterDetector';
import { TextAnalyzer } from '../../analysis/textAnalyzer';

export const createTestEngine = () => new DramaticaEngine();
export const createTestDetector = () => new CharacterDetector();
export const createTestAnalyzer = () => new TextAnalyzer();

export const mockAnalysisResult = {
    dramatica: {
        throughlines: {
            overall: { domain: 'Universe', concern: 'Present' },
            main: { domain: 'Physics', concern: 'Learning' }
        },
        elements: []
    },
    characters: [],
    relationships: []
};
EOF 