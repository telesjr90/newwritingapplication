# Deployment Guide

## Prerequisites

- AWS Account with appropriate permissions
- Docker installed locally
- Terraform installed
- Node.js 18.x or later
- AWS CLI configured

## Environment Setup

1. Configure environment variables:

```bash
# Create .env files for different environments
cp .env.example .env.production
cp .env.example .env.staging

# Edit the files with appropriate values
vim .env.production
vim .env.staging
```

2. Install dependencies:

```bash
npm ci
```

## Build Process

1. Build the application:

```bash
# Production build
npm run build

# Verify the build
npm run preview
```

2. Build Docker image:

```bash
docker build -t analysis-app:latest .
docker tag analysis-app:latest your-registry/analysis-app:latest
```

## Infrastructure Deployment

1. Initialize Terraform:

```bash
cd terraform
terraform init
```

2. Plan and apply infrastructure:

```bash
# Review changes
terraform plan -var-file=production.tfvars

# Apply changes
terraform apply -var-file=production.tfvars
```

## Application Deployment

1. Push Docker image:

```bash
docker push your-registry/analysis-app:latest
```

2. Update ECS service:

```bash
aws ecs update-service \
  --cluster production-cluster \
  --service analysis-app \
  --force-new-deployment
```

## Monitoring Setup

1. Configure CloudWatch:

```bash
# Set up log groups
aws logs create-log-group --log-group-name /ecs/analysis-app

# Set retention policy
aws logs put-retention-policy \
  --log-group-name /ecs/analysis-app \
  --retention-in-days 30
```

2. Set up Prometheus and Grafana:

```bash
# Deploy monitoring stack
kubectl apply -f monitoring/

# Get Grafana password
kubectl get secret grafana \
  -n monitoring \
  -o jsonpath="{.data.admin-password}" | base64 --decode
```

## Rollback Procedure

1. Identify the previous version:

```bash
aws ecr describe-images \
  --repository-name analysis-app \
  --query 'imageDetails[*].{Tag:imageTags[0],Timestamp:imagePushedAt}' \
  --output table
```

2. Update ECS task definition:

```bash
aws ecs update-service \
  --cluster production-cluster \
  --service analysis-app \
  --task-definition analysis-app:previous-version
```

## Health Checks

Monitor application health:

```bash
# Check application health
curl https://your-domain.com/health

# Check metrics
curl https://your-domain.com/metrics
```

## Troubleshooting

Common issues and solutions:

1. Container fails to start:
   - Check CloudWatch logs
   - Verify environment variables
   - Check ECS task definition

2. High latency:
   - Review CloudWatch metrics
   - Check scaling policies
   - Analyze slow queries

3. Memory issues:
   - Review memory metrics
   - Check for memory leaks
   - Adjust container memory limits 