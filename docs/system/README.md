# Dramatica Analysis System Documentation

## Overview
The Dramatica Analysis System is a comprehensive text analysis platform that combines traditional narrative analysis with Dramatica theory principles. This system provides real-time analysis of text content, character relationships, and story structures.

## Architecture

### Core Components
1. **Analysis Engine**
   - Text Analysis
   - Character Detection
   - Dramatica Analysis
   - Relationship Mapping

2. **API Layer**
   - REST Endpoints
   - WebSocket Integration
   - Real-time Updates

3. **Frontend**
   - Muse Workspace
   - Analysis Visualizer
   - Interactive Components

### System Flow
```mermaid
graph LR
    A[Client] --> B[API Gateway]
    B --> C[Analysis Service]
    C --> D[Dramatica Engine]
    C --> E[Character Detector]
    D --> F[Results Cache]
    E --> F
    F --> B
```

## Setup and Deployment

### Prerequisites
- Node.js 18+
- Docker
- Kubernetes cluster
- Redis instance

### Installation
```bash
# Clone repository
git clone https://github.com/your-org/dramatica-analysis

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Start development server
npm run dev
```

### Deployment
```bash
# Build Docker image
docker build -t dramatica-analysis .

# Deploy to Kubernetes
kubectl apply -f k8s/
```

## Configuration
Detailed configuration options and environment variables are available in the [Configuration Guide](./configuration.md).

## API Reference
API documentation is available in the [API Documentation](../api/README.md).

## Monitoring
System monitoring and alerting documentation is available in the [Monitoring Guide](../monitoring/README.md). 