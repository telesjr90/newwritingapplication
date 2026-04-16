const fs = require('fs');
const { glob } = require('glob');

const pathMap = {
  '../../utils/test-utils': '../core/test-utils',
  '../../utils/performance/PerformanceMonitor':
    '../core/performance/PerformanceMonitor',
  '../../utils/security/SecurityContext': '../core/security/SecurityContext',
  '../../utils/performance/CacheManager': '../core/performance/CacheManager',
  '../../utils/performance/ResourceOptimizer':
    '../core/performance/ResourceOptimizer',
  '../../utils/analysis/BiasLevelCalculator':
    '../core/analysis/BiasLevelCalculator',
  '../../utils/analysis/HistoricalPatternTracker':
    '../core/analysis/HistoricalPatternTracker',
  '../../utils/analysis/PatternRecognitionModel':
    '../core/analysis/PatternRecognitionModel',
  '../../utils/test-helpers': '../core/test-helpers',
  '../../utils/advancedCache': '../core/cache/advancedCache',
  '../../utils/api': '../core/api',
  '../../utils/errors': '../core/errors',
  '../../utils/errorTracking': '../core/monitoring/errorTracking',
  '../../utils/performance': '../core/performance',
  '../../utils/fileSystem': '../core/fileSystem',
  '../../utils/logger': '../core/logger',
  '../../utils/security': '../core/security',
  '../../utils/testDataGenerator': '../core/testDataGenerator',
  '../../utils/validation': '../core/validation',
  '../../utils/cache': '../core/cache',
  '../../utils/authorization': '../core/authorization',
  '../../utils/backup': '../core/backup',
  '../../utils/storage': '../core/storage',
  '../../utils/analytics': '../core/analytics',
  '../../utils/auth': '../core/auth',
  '../../utils/characterDevelopmentAnalyzer':
    '../core/analysis/characterDevelopmentAnalyzer',
  '../../utils/diagnostics': '../core/diagnostics',
  '../../utils/narrativeAnalysis': '../core/analysis/narrativeAnalysis',
  '../../utils/memoization': '../core/performance/memoization',
  '../../utils/notifications': '../core/notifications',
  '../../utils/offline': '../core/offline',
  '../../utils/search': '../core/search',
};

// Find all test files and update imports
(async () => {
  try {
    const files = await glob('src/**/*.test.{ts,tsx}');

    files.forEach(file => {
      let content = fs.readFileSync(file, 'utf8');
      let hasChanges = false;

      // Update imports
      Object.entries(pathMap).forEach(([oldPath, newPath]) => {
        const regex = new RegExp(`from ['"]${oldPath}['"]`, 'g');
        if (regex.test(content)) {
          content = content.replace(regex, `from '${newPath}'`);
          hasChanges = true;
        }
      });

      // Write changes if needed
      if (hasChanges) {
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated imports in ${file}`);
      }
    });
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
