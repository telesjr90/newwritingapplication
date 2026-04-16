# Setup Guide

## Prerequisites

- Node.js 16.x or later
- npm 7.x or later
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/writing-assistant.git
cd writing-assistant
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

## Project Structure

```
writing-assistant/
├── src/
│   ├── components/
│   │   └── writing/
│   │       ├── WritingModeContainer.tsx
│   │       ├── ReadabilityMetricsPanel.tsx
│   │       ├── WritingLevelIndicator.tsx
│   │       ├── TextHighlighter.tsx
│   │       └── SuggestionPanel.tsx
│   ├── store/
│   │   └── writing/
│   │       ├── actions.ts
│   │       ├── reducer.ts
│   │       └── selectors.ts
│   ├── utils/
│   │   ├── textAnalysis.ts
│   │   ├── statistics.ts
│   │   └── highlightRules.ts
│   ├── types/
│   │   └── writing.ts
│   ├── styles/
│   │   └── writing.css
│   └── hooks/
│       └── useWritingAnalysis.ts
├── docs/
│   ├── README.md
│   ├── components.md
│   ├── api.md
│   ├── styling.md
│   ├── testing.md
│   └── setup.md
├── __tests__/
│   ├── unit/
│   └── integration/
├── package.json
├── tsconfig.json
└── README.md
```

## Configuration Files

### package.json
```json
{
  "name": "writing-assistant",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "test": "jest",
    "lint": "eslint src --ext .ts,.tsx",
    "format": "prettier --write \"src/**/*.{ts,tsx}\"",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@reduxjs/toolkit": "^1.9.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-redux": "^8.0.5",
    "lodash": "^4.17.21"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^5.16.5",
    "@testing-library/react": "^13.4.0",
    "@testing-library/react-hooks": "^8.0.1",
    "@types/jest": "^29.2.0",
    "@types/lodash": "^4.14.186",
    "@types/node": "^18.11.9",
    "@types/react": "^18.0.24",
    "@types/react-dom": "^18.0.8",
    "@typescript-eslint/eslint-plugin": "^5.42.0",
    "@typescript-eslint/parser": "^5.42.0",
    "@vitejs/plugin-react": "^2.2.0",
    "eslint": "^8.26.0",
    "eslint-config-prettier": "^8.5.0",
    "eslint-plugin-react": "^7.31.10",
    "eslint-plugin-react-hooks": "^4.6.0",
    "jest": "^29.2.2",
    "prettier": "^2.7.1",
    "typescript": "^4.8.4",
    "vite": "^3.2.2"
  }
}
```

### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ESNext",
    "lib": ["DOM", "DOM.Iterable", "ESNext"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "allowJs": false,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### .eslintrc.js
```javascript
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  env: {
    browser: true,
    amd: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  rules: {
    'react/react-in-jsx-scope': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  },
};
```

### .prettierrc
```json
{
  "semi": true,
  "tabWidth": 2,
  "printWidth": 100,
  "singleQuote": true,
  "trailingComma": "es5",
  "bracketSpacing": true,
  "jsxBracketSameLine": false
}
```

### jest.config.js
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  testMatch: ['**/__tests__/**/*.ts?(x)', '**/?(*.)+(spec|test).ts?(x)'],
  coveragePathIgnorePatterns: ['/node_modules/', '/dist/'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

### vite.config.ts
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
```

## Environment Setup

### Development Environment
1. Install VS Code extensions:
   - ESLint
   - Prettier
   - TypeScript and JavaScript Language Features
   - Jest Runner
   - Redux DevTools

2. Configure VS Code settings:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

### Production Environment
1. Build the application:
```bash
npm run build
```

2. Preview the production build:
```bash
npm run preview
```

## Development Workflow

1. Start the development server:
```bash
npm run dev
```

2. Run tests in watch mode:
```bash
npm test -- --watch
```

3. Check types:
```bash
npm run typecheck
```

4. Lint code:
```bash
npm run lint
```

5. Format code:
```bash
npm run format
```

## Git Hooks (optional)

1. Install husky:
```bash
npm install --save-dev husky lint-staged
```

2. Configure husky:
```bash
npx husky install
npx husky add .husky/pre-commit "npx lint-staged"
```

3. Configure lint-staged in package.json:
```json
{
  "lint-staged": {
    "src/**/*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

## Troubleshooting

### Common Issues

1. **Module not found errors**
   - Check import paths
   - Verify tsconfig.json paths
   - Ensure dependencies are installed

2. **Type errors**
   - Run `npm run typecheck`
   - Check type definitions
   - Update @types packages

3. **Build failures**
   - Clear node_modules and package-lock.json
   - Run `npm install`
   - Check for conflicting dependencies

### Debug Tools

1. Redux DevTools
   - Install browser extension
   - Monitor state changes
   - Time-travel debugging

2. React DevTools
   - Component inspection
   - Props monitoring
   - Performance profiling

3. VS Code Debugger
   - Set breakpoints
   - Step through code
   - Inspect variables

## Performance Optimization

1. **Bundle Size**
   - Use code splitting
   - Lazy load components
   - Analyze bundle with `npm run build -- --analyze`

2. **Runtime Performance**
   - Memoize expensive calculations
   - Use React.memo for pure components
   - Implement virtualization for large lists

3. **Development Performance**
   - Use TypeScript project references
   - Enable incremental compilation
   - Configure module/noEmit appropriately 