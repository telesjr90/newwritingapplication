# Quick Start Guide

## Prerequisites
- Node.js 18.x or later
- npm 7.x or later
- Docker (optional)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/analysis-app.git
cd analysis-app
```

2. Install dependencies:
```bash
npm ci
```

3. Configure environment:
```bash
cp .env.example .env.local
# Edit .env.local with your settings
```

4. Start development server:
```bash
npm run dev
```

## Basic Usage

1. Access the application:
```
http://localhost:3000
```

2. Run analysis:
- Navigate to Analysis page
- Enter or paste text
- Select analysis type
- View results

## Development Workflow

1. Run tests:
```bash
npm test                 # Run unit tests
npm run test:integration # Run integration tests
npm run cypress:open     # Run E2E tests
```

2. Check types:
```bash
npm run type-check
```

3. Build for production:
```bash
npm run build
npm run preview # Preview production build
```

## Next Steps
- Read the [API Documentation](../api/README.md)
- Explore [Component Documentation](../components/README.md)
- Check [Deployment Guide](../deployment/DEPLOYMENT.md) 