# File System Service Documentation

The File System Service is a core component that handles low-level file operations in the main process. It provides a secure and efficient way to manage files, directories, and backups while maintaining proper isolation between projects.

## Overview

The File System Service operates in the main process and is responsible for:
- Managing project files and directories
- Handling file compression and decompression
- Managing backup files
- Providing secure file access
- Maintaining project isolation

## Architecture

```
Main Process (Electron)
└── FileSystemService
    ├── Project Management
    │   ├── File Operations
    │   └── Directory Operations
    ├── Backup Management
    │   ├── Backup Creation
    │   └── Backup Restoration
    └── Error Handling
```

## File Structure

The service maintains the following directory structure:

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

## API Reference

### Constructor

```typescript
class FileSystemService {
  constructor()
}
```

The constructor initializes the service and creates necessary directories.

### File Operations

```typescript
async writeFile(
  projectId: number,
  fileName: string,
  content: string,
  compressed = false
): Promise<void>

async readFile(
  projectId: number,
  fileName: string,
  compressed = false
): Promise<string>

async deleteFile(
  projectId: number,
  fileName: string
): Promise<void>

async listFiles(
  projectId: number
): Promise<string[]>
```

### Project Operations

```typescript
async deleteProject(
  projectId: number
): Promise<void>
```

### Backup Operations

```typescript
async createBackup(
  projectId: number,
  fileName: string
): Promise<void>

async restoreBackup(
  projectId: number,
  backupFileName: string
): Promise<string>

async listBackups(
  projectId: number
): Promise<string[]>

async deleteBackup(
  projectId: number,
  fileName: string
): Promise<void>
```

## Usage Examples

### Basic File Operations

```typescript
const fileSystem = new FileSystemService();

// Write file
await fileSystem.writeFile(1, 'document.txt', 'Hello, World!');

// Read file
const content = await fileSystem.readFile(1, 'document.txt');

// List files
const files = await fileSystem.listFiles(1);

// Delete file
await fileSystem.deleteFile(1, 'document.txt');
```

### Compressed Files

```typescript
// Write compressed file
await fileSystem.writeFile(1, 'large-text.txt', content, true);

// Read compressed file
const compressedContent = await fileSystem.readFile(1, 'large-text.txt', true);
```

### Backup Management

```typescript
// Create backup
await fileSystem.createBackup(1, 'backup_123.gz');

// Restore from backup
const restoredContent = await fileSystem.restoreBackup(1, 'backup_123.gz');

// List backups
const backups = await fileSystem.listBackups(1);
```

## Error Handling

The service implements comprehensive error handling:

```typescript
try {
  await fileSystem.writeFile(1, 'test.txt', 'content');
} catch (error) {
  if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
    // Handle missing directory
  } else if ((error as NodeJS.ErrnoException).code === 'EACCES') {
    // Handle permission error
  } else {
    // Handle other errors
  }
}
```

## Security Considerations

1. **Path Validation**
   - All paths are validated
   - No path traversal allowed
   - Project isolation enforced

2. **Permission Management**
   - Proper file permissions
   - Directory access control
   - Error handling for permissions

3. **Data Protection**
   - Project isolation
   - Backup protection
   - Error recovery

## Performance Optimization

1. **File Operations**
   - Asynchronous operations
   - Streaming for large files
   - Efficient compression

2. **Directory Management**
   - Lazy directory creation
   - Efficient cleanup
   - Optimized listing

3. **Resource Usage**
   - Memory-efficient operations
   - Proper stream handling
   - Resource cleanup

## Best Practices

1. **Error Handling**
   ```typescript
   try {
     await fileSystem.writeFile(projectId, fileName, content);
   } catch (error) {
     console.error('File operation failed:', error);
     // Handle error appropriately
   }
   ```

2. **Resource Cleanup**
   ```typescript
   try {
     // Perform operations
   } finally {
     // Clean up resources
   }
   ```

3. **Large File Handling**
   ```typescript
   // Use compression for large files
   await fileSystem.writeFile(projectId, fileName, largeContent, true);
   ```

## Limitations

1. **File Size**
   - Maximum file size depends on system memory
   - Compression limitations
   - Stream handling constraints

2. **Performance**
   - I/O bottlenecks
   - Compression overhead
   - System resource limits

3. **Platform Specific**
   - Path handling differences
   - Permission variations
   - File system constraints

## Troubleshooting

Common issues and solutions:

1. **Permission Errors**
   - Check file permissions
   - Verify directory access
   - Review user rights

2. **Missing Files**
   - Verify project ID
   - Check file paths
   - Review error logs

3. **Performance Issues**
   - Monitor file sizes
   - Check compression usage
   - Review operation timing

## Future Improvements

- [ ] Add file watching capability
- [ ] Implement file locking
- [ ] Add network storage support
- [ ] Improve compression options
- [ ] Add file metadata support

## Contributing

When contributing to the File System Service:

1. Follow error handling patterns
2. Add comprehensive tests
3. Document API changes
4. Consider cross-platform compatibility
5. Maintain security standards

## Integration

### IPC Integration

```typescript
// Register IPC handlers
ipcMain.handle('file:write', async (event, args) => {
  const { projectId, fileName, content, compressed } = args;
  await fileSystem.writeFile(projectId, fileName, content, compressed);
});

ipcMain.handle('file:read', async (event, args) => {
  const { projectId, fileName, compressed } = args;
  return await fileSystem.readFile(projectId, fileName, compressed);
});
```

### Error Handling Integration

```typescript
// Error types
interface FileSystemError extends Error {
  code: string;
  projectId?: number;
  fileName?: string;
}

// Error handling in IPC
ipcMain.handle('file:operation', async (event, args) => {
  try {
    // Perform operation
  } catch (error) {
    // Convert to FileSystemError
    throw {
      message: error.message,
      code: error.code,
      projectId: args.projectId,
      fileName: args.fileName
    };
  }
});
``` 