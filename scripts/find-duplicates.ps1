# Duplicate Files and Folders Analysis Script
$ErrorActionPreference = "Stop"
$VerbosePreference = "Continue"

# Configuration
$projectDir = "."
$outputDir = "./analysis-output"
$excludeDirs = @("node_modules", "dist", "build", "coverage", ".git", "analysis-output")
$logFile = Join-Path $outputDir "duplicates-analysis.log"
$reportFile = Join-Path $outputDir "duplicates-analysis.md"

# Create output directory if it doesn't exist
if (-not (Test-Path $outputDir)) {
    New-Item -Path $outputDir -ItemType Directory -Force | Out-Null
}

# Start logging
Start-Transcript -Path $logFile -Force

Write-Verbose "Script started at $(Get-Date)"
Write-Verbose "Working directory: $(Get-Location)"
Write-Verbose "Analyzing directory: $projectDir"

# Initialize result objects
$duplicateFiles = @{}
$duplicateFolders = @{}
$similarNamedFiles = @{}

function Write-Header {
    param($message)
    Write-Host "`n=== $message ===" -ForegroundColor Cyan
    Write-Verbose $message
}

function Get-RelativePath {
    param($path)
    $workspacePath = (Get-Location).Path
    if ($path.StartsWith($workspacePath)) {
        return $path.Substring($workspacePath.Length + 1).Replace("\", "/")
    }
    return $path.Replace("\", "/")
}

function Find-DuplicateFiles {
    Write-Header "Finding Duplicate Files"

    # Get all files excluding specified directories
    $files = Get-ChildItem -Path $projectDir -File -Recurse -ErrorAction Stop |
             Where-Object {
                 $parent = $_.Directory
                 while ($parent) {
                     if ($excludeDirs -contains $parent.Name) { return $false }
                     $parent = $parent.Parent
                 }
                 return $true
             }

    Write-Verbose "Processing $($files.Count) files..."

    # Group files by size first to reduce hash comparisons
    $sizeGroups = $files | Group-Object Length | Where-Object { $_.Count -gt 1 }

    foreach ($group in $sizeGroups) {
        $filesByHash = @{}

        foreach ($file in $group.Group) {
            try {
                $hash = (Get-FileHash -Path $file.FullName -Algorithm MD5 -ErrorAction Stop).Hash
                if (-not [string]::IsNullOrEmpty($hash)) {
                    $relativePath = Get-RelativePath $file.FullName

                    if (-not $filesByHash.ContainsKey($hash)) {
                        $filesByHash[$hash] = @()
                    }
                    $filesByHash[$hash] += $relativePath

                    # Check for similar named files
                    $baseName = $file.BaseName
                    if (-not $similarNamedFiles.ContainsKey($baseName)) {
                        $similarNamedFiles[$baseName] = @()
                    }
                    $similarNamedFiles[$baseName] += $relativePath
                }
            }
            catch {
                Write-Warning "Error processing file $($file.FullName): $_"
                continue
            }
        }

        # Add duplicates to the result
        foreach ($hash in $filesByHash.Keys) {
            if ($filesByHash[$hash].Count -gt 1) {
                $duplicateFiles[$hash] = $filesByHash[$hash]
            }
        }
    }

    Write-Verbose "Found $($duplicateFiles.Count) sets of duplicate files"
}

function Find-DuplicateFolders {
    Write-Header "Finding Duplicate Folders"

    $folders = Get-ChildItem -Path $projectDir -Directory -Recurse -ErrorAction Stop |
               Where-Object {
                   $parent = $_
                   while ($parent) {
                       if ($excludeDirs -contains $parent.Name) { return $false }
                       $parent = $parent.Parent
                   }
                   return $true
               }

    Write-Verbose "Processing $($folders.Count) folders..."

    $foldersByName = @{}
    foreach ($folder in $folders) {
        try {
            $relativePath = Get-RelativePath $folder.FullName
            $name = $folder.Name

            if (-not $foldersByName.ContainsKey($name)) {
                $foldersByName[$name] = @()
            }
            $foldersByName[$name] += $relativePath
        }
        catch {
            Write-Warning "Error processing folder $($folder.FullName): $_"
            continue
        }
    }

    # Find folders with same names
    foreach ($name in $foldersByName.Keys) {
        if ($foldersByName[$name].Count -gt 1) {
            $duplicateFolders[$name] = $foldersByName[$name]
        }
    }

    Write-Verbose "Found $($duplicateFolders.Count) sets of duplicate folders"
}

function Find-SimilarNamedFiles {
    Write-Header "Finding Similar Named Files"

    $similarFiles = @{}
    foreach ($baseName in $similarNamedFiles.Keys) {
        if ($similarNamedFiles[$baseName].Count -gt 1) {
            $similarFiles[$baseName] = $similarNamedFiles[$baseName]
        }
    }

    Write-Verbose "Found $($similarFiles.Count) sets of similar named files"
    return $similarFiles
}

function Generate-Report {
    Write-Header "Generating Report"

    $report = @"
# Duplicate Files and Folders Analysis Report
Generated on $(Get-Date -Format "MM/dd/yyyy HH:mm:ss")

## Summary
- Total Duplicate File Sets: $($duplicateFiles.Count)
- Total Duplicate Folder Sets: $($duplicateFolders.Count)
- Total Similar Named File Sets: $($similarNamedFiles.Count)

## Duplicate Files (Same Content)
"@

    foreach ($hash in $duplicateFiles.Keys) {
        $files = $duplicateFiles[$hash]
        $report += "`n### Duplicate Set (Hash: $hash)`n"
        foreach ($file in $files) {
            $report += "- $file`n"
        }
    }

    $report += "`n## Duplicate Folders (Same Name)`n"
    foreach ($name in $duplicateFolders.Keys) {
        $folders = $duplicateFolders[$name]
        $report += "`n### '$name' Folders`n"
        foreach ($folder in $folders) {
            $report += "- $folder`n"
        }
    }

    $report += "`n## Similar Named Files`n"
    $similarFiles = Find-SimilarNamedFiles
    foreach ($baseName in $similarFiles.Keys) {
        $files = $similarFiles[$baseName]
        if ($files.Count -gt 1) {
            $report += "`n### '$baseName' Files`n"
            foreach ($file in $files) {
                $report += "- $file`n"
            }
        }
    }

    $report += "`n## Recommendations`n"
    $report += "1. Review and consolidate duplicate files with identical content`n"
    $report += "2. Consider reorganizing folders with duplicate names`n"
    $report += "3. Standardize file naming conventions for similar files`n"
    $report += "4. Create a consistent project structure`n"

    try {
        $report | Out-File -FilePath $reportFile -Encoding UTF8 -Force
        Write-Verbose "Report written to $reportFile"
    }
    catch {
        Write-Error "Failed to write report: $_"
    }
}

# Main execution
try {
    Find-DuplicateFiles
    Find-DuplicateFolders
    Generate-Report
    Write-Host "Analysis completed successfully!"
}
catch {
    Write-Error "Analysis failed: $_"
    exit 1
}
finally {
    Stop-Transcript
}
