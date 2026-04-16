# Backup Service Documentation

The Backup Service provides automated backup functionality for projects, including compression, versioning, and retention management. It works in conjunction with the Storage Service to ensure data safety and recovery options.

## Features

- Automated backup creation
- Compression with configurable levels
- Backup verification
- Retention policy management
- Backup restoration

## Configuration

The Backup Service can be configured with the following options:

```typescript
interface BackupOptions {
  maxBackups?: number;       // Maximum number of backups to keep (default: 10)
  compressionLevel?: number; // Compression level 1-9 (default: 6)
  retentionDays?: number;    // Days to keep backups (default: 30)
}
```

## Usage Examples

### Basic Usage

```typescript
import { BackupService } from '@/utils/backup';

// Create backup service with default options
const backupService = new BackupService();

// Create backup
await backupService.createBackup(1);

// Restore backup
await backupService.restoreBackup(1, 'backup_123456789.gz');
```

### Custom Configuration

```typescript
const backupService = new BackupService({
  maxBackups: 5,
  compressionLevel: 9,
  retentionDays: 7
});
```

### Backup Management

```typescript
// List backups
const backups = await backupService.listBackups(1);

// Verify backup
const isValid = await backupService.verifyBackup(1, 'backup_123456789.gz');

// Delete backup
await backupService.deleteBackup(1, 'backup_123456789.gz');
```

## Backup Process

1. **Creation**
   - Read current project state
   - Compress content
   - Generate unique filename
   - Save compressed backup
   - Clean up old backups

2. **Verification**
   - Read backup content
   - Compare with current state
   - Return validation result

3. **Restoration**
   - Read compressed backup
   - Decompress content
   - Restore project state
   - Verify restoration

## File Format

Backup files use the following naming convention:
```
backup_[timestamp].gz
```

Example:
```
backup_1234567890.gz
```

## Compression

The service uses GZIP compression with configurable levels:

- Level 1: Fastest compression
- Level 6: Default (balanced)
- Level 9: Best compression

## Error Handling

The service handles various error scenarios:

1. **Creation Errors**
   - Insufficient disk space
   - Permission issues
   - Compression failures

2. **Restoration Errors**
   - Corrupt backups
   - Missing files
   - Decompression failures

3. **Management Errors**
   - Invalid backup files
   - Cleanup failures
   - Verification issues

## Best Practices

1. **Backup Strategy**
   - Set appropriate retention period
   - Configure compression based on data size
   - Monitor backup success/failure

2. **Resource Management**
   - Clean up old backups regularly
   - Monitor disk space usage
   - Verify backups periodically

3. **Error Handling**
   - Implement retry logic
   - Log backup operations
   - Monitor backup health

## Integration with IPC

The backup service uses the following IPC channels:

```typescript
// Backup operations
backup:create
backup:read
backup:list
backup:delete
backup:createWriteStream
```

## Performance Considerations

1. **Compression Impact**
   - Higher levels = better compression but slower
   - Lower levels = faster but larger files
   - Default level is optimized for most cases

2. **Resource Usage**
   - Memory usage during compression
   - Disk I/O during backup/restore
   - CPU usage for compression

3. **Timing**
   - Backup duration vs file size
   - Restoration speed
   - Cleanup performance

## Security

- Backups are isolated by project ID
- Compressed data for added security
- No direct file system access
- Path traversal prevention
- Input validation

## Limitations

1. **Size Limits**
   - Maximum file size for compression
   - Available memory constraints
   - Disk space requirements

2. **Performance**
   - Compression overhead
   - I/O bottlenecks
   - Cleanup impact

3. **Functionality**
   - No encryption (yet)
   - No differential backups
   - Local storage only

## Future Improvements

- [ ] Add encryption support
- [ ] Implement differential backups
- [ ] Cloud storage integration
- [ ] Backup scheduling
- [ ] Recovery testing

## Troubleshooting

Common issues and solutions:

1. **Failed Backups**
   ```typescript
   // Retry with lower compression
   const backupService = new BackupService({
     compressionLevel: 1
   });
   ```

2. **Slow Performance**
   ```typescript
   // Reduce retention and count
   const backupService = new BackupService({
     maxBackups: 5,
     retentionDays: 7
   });
   ```

3. **Verification Failures**
   ```typescript
   // Manual verification
   const isValid = await backupService.verifyBackup(projectId, backupFile);
   if (!isValid) {
     // Handle invalid backup
   }
   ```

## API Reference

### BackupService Class

```typescript
class BackupService {
  constructor(options?: BackupOptions)
  
  async createBackup(projectId: number): Promise<void>
  async restoreBackup(projectId: number, backupFileName: string): Promise<void>
  async listBackups(projectId: number): Promise<string[]>
  async verifyBackup(projectId: number, backupFileName: string): Promise<boolean>
  async deleteBackup(projectId: number, backupFileName: string): Promise<void>
}
```

### Error Types

```typescript
interface BackupError extends Error {
  code: string;
  projectId?: number;
  backupFile?: string;
}
```

## Contributing

Guidelines for contributing:

1. Write tests for new features
2. Document error handling
3. Update API documentation
4. Follow naming conventions
5. Consider backward compatibility 