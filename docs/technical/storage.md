# Storage Service Documentation

The Storage Service provides a robust file management system for handling project files, versions, and backups. It offers features such as versioning, compression, and automatic backup creation.

## Features

- File versioning with configurable retention
- Compression support for efficient storage
- Automatic backup creation
- Error handling and recovery
- Project isolation and cleanup

## Configuration

The Storage Service can be configured with the following options:

```typescript
interface StorageOptions {
  maxVersions?: number;      // Maximum number of versions to keep (default: 50)
  backupInterval?: number;   // Interval between backups in ms (default: 1 hour)
  compressionEnabled?: boolean; // Enable compression (default: false)
}
```

## Usage Examples

### Basic Usage

```typescript
import { Storage } from '@/utils/storage';

// Create storage instance with default options
const storage = new Storage();

// Save project content
await storage.saveProject(1, 'Project content');

// Load project content
const content = await storage.loadProject(1);
```

### Custom Configuration

```typescript
const storage = new Storage({
  maxVersions: 10,
  backupInterval: 1800000, // 30 minutes
  compressionEnabled: true
});
```

### Version Management

```typescript
// List versions
const versions = await storage.listVersions(1);

// Restore specific version
await storage.restoreVersion(1, '1234567890_abc.txt');
```

### Project Management

```typescript
// Delete project and its backups
await storage.deleteProject(1);
```

## File Structure

The service organizes files in the following structure:

```
userData/
  ├── projects/
  │   └── [projectId]/
  │       ├── latest.txt
  │       ├── [timestamp]_[hash].txt
  │       └── ...
  └── backups/
      └── [projectId]/
          ├── backup_[timestamp].gz
          └── ...
```

## Error Handling

The service includes comprehensive error handling:

- File not found errors return empty arrays or throw specific errors
- Backup failures are logged but don't interrupt main operations
- Invalid project IDs or file names are validated
- File system errors are caught and logged

## Best Practices

1. Always use `try-catch` blocks when calling storage methods
2. Monitor backup creation for large projects
3. Regularly clean up old versions and backups
4. Use compression for large text files
5. Keep backup intervals reasonable for your use case

## Integration with IPC

The storage service communicates with the main process through IPC:

```typescript
// File operations
file:write
file:read
file:delete
file:list
file:deleteProject

// Backup operations
backup:create
backup:read
backup:list
backup:delete
backup:createWriteStream
```

## Performance Considerations

- Compression may impact save/load times for small files
- Large numbers of versions can slow down cleanup operations
- Frequent backups may affect system performance
- Consider SSD vs HDD performance characteristics

## Security

- Files are isolated by project ID
- No direct file system access from renderer process
- All operations go through IPC
- Path traversal protection
- Validation of all inputs

## Limitations

1. Maximum file size depends on available memory
2. Compression ratio varies by content type
3. Backup interval minimum is 1 minute
4. Version cleanup runs on save operations
5. No built-in encryption (add if needed)

## Future Improvements

- [ ] Add file encryption support
- [ ] Implement differential backups
- [ ] Add backup compression options
- [ ] Support external storage providers
- [ ] Add file integrity verification

## Troubleshooting

Common issues and solutions:

1. **Missing Files**
   - Check project ID
   - Verify file permissions
   - Look for backup files

2. **Slow Performance**
   - Reduce version count
   - Increase backup interval
   - Disable compression for small files

3. **High Disk Usage**
   - Clean up old versions
   - Remove unnecessary backups
   - Enable compression

4. **Backup Failures**
   - Check disk space
   - Verify backup path permissions
   - Monitor backup logs

## API Reference

### Storage Class

```typescript
class Storage {
  constructor(options?: StorageOptions)
  
  async saveProject(projectId: number, content: string): Promise<void>
  async loadProject(projectId: number): Promise<string>
  async listVersions(projectId: number): Promise<string[]>
  async restoreVersion(projectId: number, versionFileName: string): Promise<void>
  async deleteProject(projectId: number): Promise<void>
}
```

### Error Types

```typescript
interface StorageError extends Error {
  code: string;
  projectId?: number;
  fileName?: string;
}
```

## Contributing

When contributing to the storage service:

1. Add tests for new features
2. Document error handling
3. Update type definitions
4. Follow existing patterns
5. Consider backward compatibility 