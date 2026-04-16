const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Paths to search for test files
const testPaths = [
  'src/__tests__/**/*.{ts,tsx,js,jsx}',
  'tests/**/*.{ts,tsx,js,jsx}',
];

// Import patterns to replace
const importReplacements = {
  '@testing-library/react': '../../__tests__/utils/test-utils',
  '@testing-library/dom': '../../__tests__/utils/test-utils',
  '@testing-library/user-event': '../../__tests__/utils/test-utils',
};

// Function to update imports in a file
function updateImports(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let hasChanges = false;

  // Calculate relative path to test-utils
  const relativePath = path
    .relative(path.dirname(filePath), path.resolve('src/__tests__/utils'))
    .replace(/\\/g, '/');
  const testUtilsPath = relativePath + '/test-utils';

  // Update imports
  Object.entries(importReplacements).forEach(([oldImport, newImport]) => {
    const importRegex = new RegExp(`from ['"]${oldImport}['"]`, 'g');
    if (importRegex.test(content)) {
      content = content.replace(importRegex, `from '${testUtilsPath}'`);
      hasChanges = true;
    }
  });

  // Consolidate multiple imports from test-utils
  if (hasChanges) {
    const imports = [];
    const importRegex = /import\s+{([^}]+)}\s+from\s+['"]([^'"]+)['"]/g;
    let match;
    let consolidated = content;

    while ((match = importRegex.exec(content)) !== null) {
      if (match[2].endsWith('/test-utils')) {
        imports.push(...match[1].split(',').map(i => i.trim()));
        consolidated = consolidated.replace(match[0], '');
      }
    }

    if (imports.length > 0) {
      const uniqueImports = [...new Set(imports)].sort();
      consolidated = `import { ${uniqueImports.join(
        ', '
      )} } from '${testUtilsPath}';\n${consolidated}`;
      fs.writeFileSync(filePath, consolidated);
      console.log(`Updated imports in ${filePath}`);
    }
  }
}

// Process all test files
testPaths.forEach(pattern => {
  glob.sync(pattern).forEach(file => {
    try {
      updateImports(file);
    } catch (error) {
      console.error(`Error processing ${file}:`, error);
    }
  });
});
