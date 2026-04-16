#!/bin/bash
set -e

echo "Starting integration verification..."

# Run consolidated tests
echo "Running consolidated integration tests..."
docker-compose -f docker-compose.integration.yml up \
    --abort-on-container-exit \
    --exit-code-from integration-tests

# Verify documentation
echo "Verifying consolidated documentation..."
npm run docs:verify

# Verify configurations
echo "Verifying consolidated configurations..."
./scripts/verify-config.sh

# Verify monitoring
echo "Verifying monitoring setup..."
curl -s http://localhost:3000/metrics | grep dramatica_analysis

# Generate integration report
cat << EOF > integration-report.md
# Integration Verification Report

## Test Results
- Integration Tests: $(grep "tests passed" logs/test.log || echo "Failed")
- Documentation Links: $(grep "broken links" logs/docs.log || echo "All valid")
- Configuration: $(grep "config errors" logs/config.log || echo "Valid")

## Performance Metrics
- Average Response Time: $(curl -s http://localhost:3000/metrics | grep dramatica_request_duration_seconds)
- Error Rate: $(curl -s http://localhost:3000/metrics | grep dramatica_errors_total)
- Memory Usage: $(docker stats --no-stream --format "{{.MemUsage}}" app)

## Next Steps
1. Monitor system in production
2. Review performance metrics
3. Schedule regular integration tests
EOF

echo "Integration verification complete! See integration-report.md for details." 