# Refactoring Automation Script with Dynamic Project Root Detection
# Save as refactor-automation.ps1

function Find-ProjectRoot {
  param([string]$startPath)

  $currentPath = $startPath
  while ($currentPath -ne "") {
      $packagePath = Join-Path $currentPath "package.json"
      $tsconfigPath = Join-Path $currentPath "tsconfig.json"

      if ((Test-Path $packagePath -PathType Leaf) -and
          (Test-Path $tsconfigPath -PathType Leaf)) {
          return $currentPath
      }

      $parentPath = Split-Path $currentPath -Parent
      if ($parentPath -eq $currentPath) { break }
      $currentPath = $parentPath
  }

  return $null
}

# Initialize paths
$scriptPath = $PSScriptRoot
$rootPath = Find-ProjectRoot -startPath $scriptPath

# Validate project structure
Write-Host "`n[Project Structure Validation]" -ForegroundColor Cyan
if (-not $rootPath) {
  Write-Host "`nError: Not a valid TypeScript/Node.js project directory" -ForegroundColor Red
  Write-Host "Could not find both package.json and tsconfig.json in directory hierarchy" -ForegroundColor Yellow
  Write-Host "Searched from: $scriptPath" -ForegroundColor Yellow
  exit 1
}

Write-Host "Found valid project at: $rootPath" -ForegroundColor Green
$executionPath = Join-Path $rootPath "features\analysis\components"

# Pre-flight checks
Write-Host "`n[Pre-Flight Checks]" -ForegroundColor Cyan
@(
  "package.json",
  "tsconfig.json"
) | ForEach-Object {
  $filePath = Join-Path -Path $rootPath -ChildPath $_
  if (-not (Test-Path $filePath)) {
      Write-Host "Missing required file: $_" -ForegroundColor Red
      exit 1
  }
  Write-Host "Validated: $_" -ForegroundColor DarkGray
}

# Node.js version check
$nodeVersion = node --version
if (-not ($nodeVersion -match 'v18\.')) {
  Write-Host "Warning: Recommended Node.js v18.x, found $nodeVersion" -ForegroundColor Yellow
}

# 1. Feature Module Organization
$features = "character-analysis", "theme-analysis", "domain-analysis", "belief-system"
$features | ForEach-Object {
  $featurePath = Join-Path -Path $rootPath -ChildPath "features\connections\$_"

  @("components", "hooks", "types") | ForEach-Object {
      $dirPath = Join-Path -Path $featurePath -ChildPath $_
      if (-not (Test-Path $dirPath)) {
          New-Item -Path $dirPath -ItemType Directory -Force | Out-Null
          Write-Host "Created directory: $dirPath" -ForegroundColor DarkGray
      }
  }

  $indexPath = Join-Path -Path $featurePath -ChildPath "index.ts"
  if (-not (Test-Path $indexPath)) {
      Set-Content -Path $indexPath -Value "// Feature module: $_"
      Write-Host "Created module index: $indexPath" -ForegroundColor DarkGray
  }
}

# 2. Shared Components Setup
$sharedComponents = @{
  "visualization" = "BaseVisualization"
  "metrics"       = "BaseMetric"
  "panels"        = "BasePanel"
  "forms"         = "BaseForm"
}

$sharedComponents.GetEnumerator() | ForEach-Object {
  $componentPath = Join-Path -Path $rootPath -ChildPath "shared\components\$($_.Key)"

  # Create component directory if it doesn't exist
  if (-not (Test-Path $componentPath)) {
      New-Item -Path $componentPath -ItemType Directory -Force | Out-Null
      Write-Host "Created directory: $componentPath" -ForegroundColor DarkGray
  }

  @("tsx", "stories.tsx", "test.tsx") | ForEach-Object {
      $filePath = Join-Path -Path $componentPath -ChildPath "$($_.Value).$_"
      if (-not (Test-Path $filePath)) {
          try {
              Set-Content -Path $filePath -Value "// Template for $($_.Value)" -Force
              Write-Host "Created component stub: $filePath" -ForegroundColor DarkGray
          }
          catch {
              Write-Warning "Failed to create file: $filePath"
              Write-Warning $_.Exception.Message
          }
      }
  }
}

# 3. Redux Store Consolidation
$storePath = Join-Path -Path $rootPath -ChildPath "store"
if (Test-Path $storePath) {
  Get-ChildItem -Path $storePath -Filter *Slice.ts -Recurse | ForEach-Object {
      $featureName = $_.BaseName -replace 'Slice$',''
      $destination = Join-Path -Path $rootPath -ChildPath "features\connections\$featureName\store"

      if (Test-Path (Join-Path -Path $rootPath -ChildPath "features\connections\$featureName")) {
          if (-not (Test-Path $destination)) {
              New-Item -Path $destination -ItemType Directory -Force | Out-Null
          }
          Move-Item -Path $_.FullName -Destination $destination -Force -ErrorAction SilentlyContinue
          Write-Host "Moved store slice: $($_.Name) => $destination" -ForegroundColor DarkGray
      }
  }
}

# 4. Enhanced Duplicate Detection
$analysisComponentsPath = Join-Path -Path $rootPath -ChildPath "features\analysis\components"

# Create analysis components directory if it doesn't exist
if (-not (Test-Path $analysisComponentsPath)) {
    New-Item -Path $analysisComponentsPath -ItemType Directory -Force | Out-Null
    Write-Host "Created directory: $analysisComponentsPath" -ForegroundColor DarkGray
}

$duplicatePatterns = "*TabPanel*", "*Metric*", "*Progress*", "*Panel*"

$duplicateResults = $duplicatePatterns | ForEach-Object {
  Write-Host "`nChecking for duplicates of: $_" -ForegroundColor Cyan

  Get-ChildItem -Path $analysisComponentsPath -Recurse -File -Filter $_ |
  Where-Object {
      $_.FullName -notmatch '\\__tests__\\' -and
      $_.Name -notmatch '\.(test|stories)\.'
  } |
  Group-Object -Property @{Expression = { $_.Name -replace '(Panel|Metric|Progress).*', '$1' }} |
  Where-Object { $_.Count -gt 1 } |
  Select-Object -ExpandProperty Group |
  ForEach-Object {
      [PSCustomObject]@{
          Component = $_.BaseName
          Path = $_.FullName.Replace($rootPath, '~')
          Size = "{0:N0} KB" -f ($_.Length/1KB)
          LastModified = $_.LastWriteTime.ToString("yyyy-MM-dd")
      }
  }
}

if ($duplicateResults) {
  Write-Host "`nPotential Duplicates Found:" -ForegroundColor Yellow
  $duplicateResults | Format-Table -AutoSize
}
else {
  Write-Host "`nNo duplicates found in target components." -ForegroundColor Green
}

# 5. TypeScript Validation
try {
  Set-Location -Path $rootPath
  Write-Host "`nRunning TypeScript Compiler..." -ForegroundColor Cyan
  $tscOutput = npx tsc --noEmit --jsx react-jsx 2>&1

  $errors = $tscOutput | Where-Object { $_ -match 'error\sTS\d+' }
  if ($errors) {
      Write-Host "`nCompilation Errors:" -ForegroundColor Red
      $errors | ForEach-Object { Write-Host $_ -ForegroundColor Red }
      Write-Warning "TypeScript compilation failed - skipping tests"
  }
  else {
      Write-Host "`nTypeScript validation passed" -ForegroundColor Green
      Write-Host "`nRunning Tests..." -ForegroundColor Cyan
      npm test
  }
}
finally {
  Set-Location -Path $executionPath
}

# 6. Backup System
$backupPath = Join-Path -Path $rootPath -ChildPath "backups\refactor-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"
$backupSources = @(
    "features\analysis\components",
    "shared\components",
    "features\connections"
) | ForEach-Object {
    $path = Join-Path -Path $rootPath -ChildPath $_
    # Create directory if it doesn't exist
    if (-not (Test-Path $path)) {
        New-Item -Path $path -ItemType Directory -Force | Out-Null
        Write-Host "Created directory: $path" -ForegroundColor DarkGray
    }
    $path
}

# Create backup directory
$backupDir = Split-Path $backupPath -Parent
if (-not (Test-Path $backupDir)) {
    New-Item -Path $backupDir -ItemType Directory -Force | Out-Null
    Write-Host "Created backup directory: $backupDir" -ForegroundColor DarkGray
}

# Only create backup if there are files to backup
$hasFiles = $false
foreach ($source in $backupSources) {
    if (Test-Path $source) {
        $files = Get-ChildItem -Path $source -File -Recurse
        if ($files.Count -gt 0) {
            $hasFiles = $true
            break
        }
    }
}

if ($hasFiles) {
    Compress-Archive -Path $backupSources -DestinationPath $backupPath -CompressionLevel Optimal -Force
    Write-Host "`nBackup created at:`n$backupPath" -ForegroundColor Green
}
else {
    Write-Host "`nNo files to backup" -ForegroundColor Yellow
}

Write-Host "`nRefactor complete!" -ForegroundColor Green
