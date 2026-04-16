#!/bin/bash

# Exit on error
set -e

# Configuration
DOCKER_REGISTRY="your-registry.azurecr.io"
IMAGE_NAME="text-analysis-system"
IMAGE_TAG=$(git rev-parse --short HEAD)

# Build Docker image
echo "Building Docker image..."
docker build -t ${DOCKER_REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG} .
docker tag ${DOCKER_REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG} ${DOCKER_REGISTRY}/${IMAGE_NAME}:latest

# Push to registry
echo "Pushing to registry..."
docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG}
docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}:latest

# Update Kubernetes deployment
echo "Updating Kubernetes deployment..."
kubectl set image deployment/text-analysis-system \
    text-analysis-system=${DOCKER_REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG}

# Wait for rollout
echo "Waiting for rollout to complete..."
kubectl rollout status deployment/text-analysis-system

# Run smoke tests
echo "Running smoke tests..."
./scripts/smoke-tests.sh

echo "Deployment complete!" 