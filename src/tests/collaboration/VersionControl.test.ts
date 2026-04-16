import { VersionControl } from '../../collaboration/VersionControl';
import { Change, Version } from '../../collaboration/ChangeTracker';

describe('VersionControl', () => {
  let versionControl: VersionControl;

  beforeEach(() => {
    versionControl = new VersionControl();
  });

  describe('Version Creation', () => {
    it('should create initial version with no parent', () => {
      const changes: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const version = versionControl.createVersion(
        changes,
        null,
        'user1',
        'Initial commit'
      );

      expect(version.hash).toBeDefined();
      expect(version.contentHash).toBeDefined();
      expect(version.parent).toBeNull();
      expect(version.author).toBe('user1');
      expect(version.message).toBe('Initial commit');
      expect(version.timestamp).toBeDefined();
    });

    it('should create version with parent reference', () => {
      const initialChanges: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const initialVersion = versionControl.createVersion(
        initialChanges,
        null,
        'user1',
        'Initial commit'
      );

      const updateChanges: Change[] = [
        {
          id: 'change2',
          type: 'update',
          data: { content: 'Hello World', region: { start: 0, end: 5 } },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const updateVersion = versionControl.createVersion(
        updateChanges,
        initialVersion.hash,
        'user1',
        'Update content'
      );

      expect(updateVersion.hash).toBeDefined();
      expect(updateVersion.parent).toBe(initialVersion.hash);
      expect(updateVersion.author).toBe('user1');
      expect(updateVersion.message).toBe('Update content');
    });

    it('should generate different hashes for different changes', () => {
      const changes1: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const changes2: Change[] = [
        {
          id: 'change2',
          type: 'insert',
          data: { content: 'World', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const version1 = versionControl.createVersion(
        changes1,
        null,
        'user1',
        'First commit'
      );

      const version2 = versionControl.createVersion(
        changes2,
        null,
        'user1',
        'Second commit'
      );

      expect(version1.hash).not.toBe(version2.hash);
      expect(version1.contentHash).not.toBe(version2.contentHash);
    });
  });

  describe('Branch Management', () => {
    it('should create and switch between branches', () => {
      const initialChanges: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const initialVersion = versionControl.createVersion(
        initialChanges,
        null,
        'user1',
        'Initial commit'
      );

      versionControl.createBranch('feature', initialVersion.hash);
      const branches = versionControl.getBranches();

      expect(branches.has('main')).toBe(true);
      expect(branches.has('feature')).toBe(true);
      expect(branches.get('feature')).toBe(initialVersion.hash);
    });

    it('should prevent creating duplicate branches', () => {
      const initialChanges: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const initialVersion = versionControl.createVersion(
        initialChanges,
        null,
        'user1',
        'Initial commit'
      );

      versionControl.createBranch('feature', initialVersion.hash);
      
      expect(() => {
        versionControl.createBranch('feature', initialVersion.hash);
      }).toThrow('Branch feature already exists');
    });

    it('should throw error when creating branch from non-existent version', () => {
      expect(() => {
        versionControl.createBranch('feature', 'non-existent-hash');
      }).toThrow('Version non-existent-hash not found');
    });
  });

  describe('Version History', () => {
    it('should maintain correct version history', () => {
      const changes: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const version1 = versionControl.createVersion(
        changes,
        null,
        'user1',
        'First commit'
      );

      const version2 = versionControl.createVersion(
        changes,
        version1.hash,
        'user1',
        'Second commit'
      );

      const version3 = versionControl.createVersion(
        changes,
        version2.hash,
        'user1',
        'Third commit'
      );

      const history = versionControl.getHistory();
      expect(history).toHaveLength(3);
      expect(history[0].hash).toBe(version1.hash);
      expect(history[1].hash).toBe(version2.hash);
      expect(history[2].hash).toBe(version3.hash);
    });

    it('should retrieve history for specific branch', () => {
      const initialChanges: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const initialVersion = versionControl.createVersion(
        initialChanges,
        null,
        'user1',
        'Initial commit'
      );

      versionControl.createBranch('feature', initialVersion.hash);

      const featureChanges: Change[] = [
        {
          id: 'change2',
          type: 'update',
          data: { content: 'Hello World', region: { start: 0, end: 5 } },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const featureVersion = versionControl.createVersion(
        featureChanges,
        initialVersion.hash,
        'user1',
        'Feature update'
      );

      const mainHistory = versionControl.getHistory('main');
      const featureHistory = versionControl.getHistory('feature');

      expect(mainHistory).toHaveLength(1);
      expect(featureHistory).toHaveLength(2);
      expect(featureHistory[1].hash).toBe(featureVersion.hash);
    });
  });

  describe('Merging', () => {
    it('should merge branches successfully', () => {
      // Create initial version
      const initialChanges: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const initialVersion = versionControl.createVersion(
        initialChanges,
        null,
        'user1',
        'Initial commit'
      );

      // Create and update feature branch
      versionControl.createBranch('feature', initialVersion.hash);
      const featureChanges: Change[] = [
        {
          id: 'change2',
          type: 'update',
          data: { content: 'Hello World', region: { start: 0, end: 5 } },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      versionControl.createVersion(
        featureChanges,
        initialVersion.hash,
        'user1',
        'Feature update'
      );

      // Merge feature into main
      const mergeVersion = versionControl.merge(
        'feature',
        'main',
        'user1',
        'Merge feature into main'
      );

      expect(mergeVersion.message).toBe('Merge feature into main');
      expect(mergeVersion.author).toBe('user1');

      const mainHistory = versionControl.getHistory('main');
      expect(mainHistory).toHaveLength(3);
      expect(mainHistory[2].hash).toBe(mergeVersion.hash);
    });

    it('should handle merge conflicts', () => {
      // Create initial version
      const initialChanges: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const initialVersion = versionControl.createVersion(
        initialChanges,
        null,
        'user1',
        'Initial commit'
      );

      // Create and update feature branch
      versionControl.createBranch('feature', initialVersion.hash);
      const featureChanges: Change[] = [
        {
          id: 'change2',
          type: 'update',
          data: { content: 'Hello World', region: { start: 0, end: 5 } },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      versionControl.createVersion(
        featureChanges,
        initialVersion.hash,
        'user1',
        'Feature update'
      );

      // Update main branch
      const mainChanges: Change[] = [
        {
          id: 'change3',
          type: 'update',
          data: { content: 'Hi World', region: { start: 0, end: 5 } },
          source: 'user2',
          timestamp: new Date().toISOString()
        }
      ];

      versionControl.createVersion(
        mainChanges,
        initialVersion.hash,
        'user2',
        'Main update'
      );

      // Merge feature into main
      const mergeVersion = versionControl.merge(
        'feature',
        'main',
        'user1',
        'Merge feature into main'
      );

      expect(mergeVersion.message).toBe('Merge feature into main');
      const mainHistory = versionControl.getHistory('main');
      expect(mainHistory).toHaveLength(4);
    });
  });

  describe('Version Checkout', () => {
    it('should checkout specific version', () => {
      const changes1: Change[] = [
        {
          id: 'change1',
          type: 'insert',
          data: { content: 'Hello', position: 0 },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      const version1 = versionControl.createVersion(
        changes1,
        null,
        'user1',
        'First commit'
      );

      const changes2: Change[] = [
        {
          id: 'change2',
          type: 'update',
          data: { content: 'Hello World', region: { start: 0, end: 5 } },
          source: 'user1',
          timestamp: new Date().toISOString()
        }
      ];

      versionControl.createVersion(
        changes2,
        version1.hash,
        'user1',
        'Second commit'
      );

      const checkedOutChanges = versionControl.checkout(version1.hash);
      expect(checkedOutChanges).toEqual(changes1);
    });

    it('should throw error when checking out non-existent version', () => {
      expect(() => {
        versionControl.checkout('non-existent-hash');
      }).toThrow('Version non-existent-hash not found');
    });
  });
}); 