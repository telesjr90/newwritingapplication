# Development Setup Guide

## Prerequisites
- Node.js 18+
- Docker
- Kubernetes cluster (for deployment)
- Redis instance

## Installation

1. Clone the repository:
\`\`\`bash
git clone https://github.com/your-org/dramatica-analysis
cd dramatica-analysis
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Configure environment:
\`\`\`bash
cp .env.example .env
# Edit .env with your configuration
\`\`\`

4. Start development server:
\`\`\`bash
npm run dev
\`\`\`

## Testing
\`\`\`bash
# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Check test coverage
npm run test:coverage
\`\`\`

## Code Style
- ESLint configuration
- Prettier setup
- TypeScript configuration 