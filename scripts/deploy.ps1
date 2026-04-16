param(
    [Parameter(Mandatory=$true)]
    [ValidateSet('staging', 'production')]
    [string]$Environment,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipBuild,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipTests
)

# Error handling
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

function Write-Step {
    param([string]$Message)
    Write-Host "`n🚀 $Message" -ForegroundColor Cyan
}

function Test-CommandExists {
    param([string]$Command)
    $null -ne (Get-Command $Command -ErrorAction SilentlyContinue)
}

# Verify prerequisites
Write-Step "Verifying prerequisites..."
if (-not (Test-CommandExists "pnpm")) {
    throw "pnpm is not installed. Please install it first."
}
if (-not (Test-CommandExists "node")) {
    throw "Node.js is not installed. Please install it first."
}

# Load environment variables
Write-Step "Loading $Environment environment configuration..."
if (Test-Path ".env.$Environment") {
    Get-Content ".env.$Environment" | ForEach-Object {
        if ($_ -match '^([^=]+)=(.*)$') {
            [Environment]::SetEnvironmentVariable($matches[1], $matches[2])
        }
    }
}

try {
    # Install dependencies
    Write-Step "Installing dependencies..."
    pnpm install --frozen-lockfile

    # Run tests if not skipped
    if (-not $SkipTests) {
        Write-Step "Running tests..."
        pnpm test
        if ($LASTEXITCODE -ne 0) {
            throw "Tests failed!"
        }
    }

    # Build if not skipped
    if (-not $SkipBuild) {
        Write-Step "Building application for $Environment..."
        pnpm build --mode $Environment
        if ($LASTEXITCODE -ne 0) {
            throw "Build failed!"
        }
    }

    # Deploy based on environment
    Write-Step "Deploying to $Environment..."
    switch ($Environment) {
        'staging' {
            # Add your staging deployment commands here
            # Example: Azure Static Web Apps
            Write-Host "Deploying to staging environment..."
        }
        'production' {
            # Add your production deployment commands here
            # Example: Azure Static Web Apps
            Write-Host "Deploying to production environment..."
        }
    }

    # Verify deployment
    Write-Step "Verifying deployment..."
    $baseUrl = if ($Environment -eq 'production') {
        $env:VITE_PROD_URL
    } else {
        $env:VITE_STAGING_URL
    }

    # Health check
    $healthCheck = "$baseUrl/health"
    Write-Host "Checking health endpoint: $healthCheck"
    
    try {
        $response = Invoke-WebRequest -Uri $healthCheck -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ Health check passed!" -ForegroundColor Green
        } else {
            throw "Health check failed with status code: $($response.StatusCode)"
        }
    } catch {
        Write-Warning "Health check failed: $_"
        throw "Deployment verification failed!"
    }

    Write-Host "`n✅ Deployment to $Environment completed successfully!" -ForegroundColor Green
} catch {
    Write-Host "`n❌ Deployment failed: $_" -ForegroundColor Red
    exit 1
} 