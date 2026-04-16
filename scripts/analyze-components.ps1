# Component Dependency Analysis Script
# This script analyzes React component dependencies and generates a report

$ErrorActionPreference = "Stop"
$VerbosePreference = "Continue"

# Configuration
$projectDir = "."
$outputDir = "./analysis-output"
$componentPatterns = @("*.tsx", "*.jsx")
$excludeDirs = @("node_modules", "dist", "build", "__tests__", "coverage")
$logFile = "./analysis-output/analysis.log"

# Create output directory
Write-Verbose "Creating output directory..."
if (-not (Test-Path $outputDir)) {
    New-Item -Path $outputDir -ItemType Directory -Force | Out-Null
}

# Initialize logging
Start-Transcript -Path $logFile -Force

Write-Verbose "Script started at $(Get-Date)"
Write-Verbose "Working directory: $(Get-Location)"
Write-Verbose "Source directory: $projectDir"

# Initialize result objects
$components = @{}
$dependencies = @{}
$duplicates = @{}
$exports = @{}

function Write-Header {
    param($message)
    Write-Host "`n=== $message ===" -ForegroundColor Cyan
    Write-Verbose $message
}

function Get-ComponentName {
    param($filePath)
    return [System.IO.Path]::GetFileNameWithoutExtension($filePath)
}

function Get-RelativePath {
    param($path)
    try {
        return $path.Replace((Get-Location).Path + "\", "").Replace("\", "/")
    } catch {
        Write-Warning "Error getting relative path for $path"
        return $path
    }
}

function Find-Components {
    Write-Header "Finding React Components"
    Write-Verbose "Searching for components in $projectDir"

    if (-not (Test-Path $projectDir)) {
        throw "Source directory not found: $projectDir"
    }

    $files = Get-ChildItem -Path $projectDir -Include $componentPatterns -Recurse -ErrorAction Stop |
             Where-Object { $excludeDirs -notcontains $_.Directory.Name }

    Write-Verbose "Found $($files.Count) potential component files"

    foreach ($file in $files) {
        try {
            $relativePath = Get-RelativePath $file.FullName
            Write-Verbose "Processing $relativePath"

            $content = Get-Content $file.FullName -Raw -ErrorAction Stop

            # Store component info
            $components[$relativePath] = @{
                Name = Get-ComponentName $file
                Path = $relativePath
                Size = $file.Length
                LastModified = $file.LastWriteTime
                HasDefaultExport = $content -match "export\s+default"
                HasNamedExports = $content -match "export\s+(?:const|function|class|interface|type)"
            }

            Write-Host "Found component: $relativePath"
        } catch {
            Write-Warning "Error processing file $($file.FullName): $_"
        }
    }

    Write-Verbose "Processed $($components.Count) components"
}

function Analyze-Imports {
    Write-Header "Analyzing Component Dependencies"
    foreach ($componentPath in $components.Keys) {
        try {
            Write-Verbose "Analyzing imports for $componentPath"
            $content = Get-Content $componentPath -Raw -ErrorAction Stop

            # Find all imports using fixed regex pattern
            $imports = [regex]::Matches($content, 'import\s+(?:{[^}]+}|\*\s+as\s+\w+|\w+)\s+from\s+[''"]([^''"]+)[''"]')

            foreach ($import in $imports) {
                $importPath = $import.Groups[1].Value
                Write-Verbose "Found import: $importPath"

                # Resolve relative imports
                if ($importPath.StartsWith(".")) {
                    $resolvedPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine([System.IO.Path]::GetDirectoryName($componentPath), $importPath))
                    Write-Verbose "Resolved to: $resolvedPath"

                    if ($components.ContainsKey($resolvedPath)) {
                        if (-not $dependencies.ContainsKey($componentPath)) {
                            $dependencies[$componentPath] = @()
                        }
                        $dependencies[$componentPath] += $resolvedPath
                    }
                }
            }
        } catch {
            Write-Warning ("Error analyzing imports in {0}: {1}" -f $componentPath, $_.Exception.Message)
        }
    }
}

function Categorize-Components {
    Write-Header "Categorizing Components"

    $categories = @{
        "Core UI" = @()
        "Design System" = @()
        "Feature Components" = @()
        "Analysis Components" = @()
        "Layout Components" = @()
        "Shared Components" = @()
        "Test Components" = @()
    }

    foreach ($componentPath in $components.Keys) {
        $component = $components[$componentPath]

        # Categorize based on path and naming patterns
        switch -Regex ($componentPath) {
            "/design-system/" { $categories["Design System"] += $componentPath }
            "/common/|/shared/" { $categories["Shared Components"] += $componentPath }
            "/layout/|Sidebar|Header|Footer|Container" { $categories["Layout Components"] += $componentPath }
            "/analysis/|Analysis|Metrics|Visualization" { $categories["Analysis Components"] += $componentPath }
            "/components/ui/|Button|Input|Select|Modal|Card" { $categories["Core UI"] += $componentPath }
            "\.test\.|\.spec\.|/__tests__/" { $categories["Test Components"] += $componentPath }
            default { $categories["Feature Components"] += $componentPath }
        }
    }

    return $categories
}

function Find-Duplicates {
    Write-Header "Finding Potential Duplicates"
    Write-Verbose "Finding Potential Duplicates"

    $componentsByName = @{}

    foreach ($componentPath in $components.Keys) {
        $component = $components[$componentPath]
        $name = $component.Name

        if (-not $componentsByName.ContainsKey($name)) {
            $componentsByName[$name] = @()
        }
        $componentsByName[$name] += $componentPath
    }

    foreach ($name in $componentsByName.Keys) {
        $paths = $componentsByName[$name]
        if ($paths.Count -gt 1) {
            Write-Host "Found duplicate component '$name' in:"
            foreach ($path in $paths) {
                Write-Host "  - $path"
            }
            $duplicates[$name] = $paths
        }
    }

    Write-Verbose "Found $($duplicates.Count) components with duplicates"
    return $duplicates
}

function Generate-Report {
    Write-Header "Generating Report"
    Write-Verbose "Generating Report"

    $categories = Categorize-Components
    $reportPath = Join-Path $outputDir "component-analysis.md"

    $report = @"
# Component Analysis Report
Generated on $(Get-Date -Format "MM/dd/yyyy HH:mm:ss")

## Summary
- Total Components: $($components.Count)
- Components with Duplicates: $($duplicates.Count)

## Component Categories
"@

    foreach ($category in $categories.Keys) {
        $components = $categories[$category]
        $report += "`n### $category ($($components.Count) components)`n`n"
        foreach ($component in $components) {
            $report += "- $component`n"
        }
    }

    $report += "`n## Potential Duplicates`n"
    foreach ($name in $duplicates.Keys) {
        $paths = $duplicates[$name]
        $report += "`n### $name `n"
        foreach ($path in $paths) {
            $report += " - $path`n"
        }
    }

    $report += "`n## Recommendations`n"
    $report += "1. Consolidate duplicate components into the design system`n"
    $report += "2. Standardize component locations based on their categories`n"
    $report += "3. Create shared utilities for common functionality`n"
    $report += "4. Implement proper component documentation`n"

    $report | Out-File $reportPath -Encoding UTF8
    Write-Verbose "Report written to $reportPath"
}

# Main execution
try {
    Find-Components
    Analyze-Imports
    Find-Duplicates
    Generate-Report
    Write-Host "Analysis completed successfully!"
} catch {
    Write-Error "Analysis failed: $_"
    exit 1
} finally {
    Stop-Transcript
}
