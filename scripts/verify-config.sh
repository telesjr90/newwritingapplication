#!/bin/bash
set -e

# Verify base configuration
echo "Verifying base configuration..."
kubectl kustomize k8s/base > /tmp/base.yaml
kubeval /tmp/base.yaml

# Verify each environment
for env in development staging production; do
    echo "Verifying $env configuration..."
    kubectl kustomize k8s/overlays/$env > /tmp/$env.yaml
    kubeval /tmp/$env.yaml
    
    # Dry run apply
    kubectl apply --dry-run=client -f /tmp/$env.yaml
done

# Verify monitoring rules
echo "Verifying monitoring rules..."
promtool check rules k8s/base/monitoring.yaml

echo "Configuration verification complete!" 