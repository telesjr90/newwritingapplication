#!/bin/bash
set -e

# Set variables
WORKSPACE_DIR="project"
LOG_FILE="integration_verification.log"

echo "Starting final integration verification..." | tee "$LOG_FILE"

# Step 1: Verify documentation links against actual codebase
echo "Verifying documentation references..." | tee -a "$LOG_FILE"
cat << 'EOF' > verify-doc-refs.js
const fs = require('fs');
const path = require('path');
const glob = require('glob');

const docs = glob.sync('docs/**/*.md');
const codeFiles = glob.sync('src/**/*.{ts,tsx}');

docs.forEach(doc => {
    const content = fs.readFileSync(doc, 'utf8');
    const codeRefs = content.match(/\`[^`]+\`/g) || [];
    codeRefs.forEach(ref => {
        // Verify code references exist
        const stripped = ref.replace(/`/g, '');
        if (stripped.includes('.ts') && !codeFiles.includes(stripped)) {
            console.warn(`Warning: Code reference ${stripped} in ${doc} not found`);
        }
    });
});
EOF

node verify-doc-refs.js | tee -a "$LOG_FILE" 