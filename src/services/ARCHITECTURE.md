# Service Architecture v2

## Core Services
### ApiService
- **Location**: $(System.Collections.Hashtable.Path)
- **Category**: api
- **Config**: $((System.Collections.Hashtable.Types -split '\r?\n')[0].Trim())
- **Exports**: export { ApiService, type ApiConfig, type ApiResponse }


## Feature Services


## Validation Checks
``powershell
# Verify service locations
Get-ChildItem -Path src/services, src/features -Recurse -Filter *.service.ts |
    Select-Object Name, Directory
``
