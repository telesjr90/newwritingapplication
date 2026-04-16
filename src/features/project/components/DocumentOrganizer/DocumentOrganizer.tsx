import React, { useEffect, useState } from 'react';
import { Document, Project } from '@/features/project/components/DocumentOrganizer/services/storage/localStorage';
import { ProjectManager } from '@/features/project/components/DocumentOrganizer/services/storage/projectManager';
import styles from '@/features/project/components/DocumentOrganizer/DocumentOrganizer.module.scss';

interface DocumentOrganizerProps {
  project: Project;
  currentDocument: Document | null;
  onDocumentSelect: (document: Document) => void;
}

export const DocumentOrganizer: React.FC<DocumentOrganizerProps> = ({
  project,
  currentDocument,
  onDocumentSelect,
}) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const projectManager = ProjectManager.getInstance();

  useEffect(() => {
    loadDocuments();
  }, [project]);

  const loadDocuments = () => {
    setDocuments(projectManager.sortDocumentsByLastModified(project.documents));
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (!newDocName.trim()) {
        throw new Error('Document name is required');
      }

      const uniqueName = projectManager.generateUniqueDocumentName(
        project.id,
        newDocName.trim()
      );

      const document = projectManager.createDocument(project.id, uniqueName);
      setIsCreating(false);
      setNewDocName('');
      loadDocuments();
      onDocumentSelect(document);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create document'
      );
    }
  };

  const handleEditSubmit = async (document: Document) => {
    try {
      if (!editName.trim()) {
        throw new Error('Document name is required');
      }

      const uniqueName = projectManager.generateUniqueDocumentName(
        project.id,
        editName.trim()
      );

      const updatedDoc = await projectManager.updateDocument(
        document.id,
        project.id,
        {
          name: uniqueName,
        }
      );

      setIsEditing(null);
      loadDocuments();

      if (currentDocument?.id === document.id) {
        onDocumentSelect(updatedDoc);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update document'
      );
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      projectManager.deleteDocument(project.id, documentId);
      loadDocuments();

      if (currentDocument?.id === documentId) {
        const remainingDocs = documents.filter(d => d.id !== documentId);
        const nextDoc = remainingDocs[0] || null;
        if (nextDoc) {
          onDocumentSelect(nextDoc);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete document'
      );
    }
  };

  return (
    <div className={styles['document-organizer']}>
      <div className={styles['document-organizer-header']}>
        <h3>Documents</h3>
        <button
          className={styles['primary-button']}
          onClick={() => setIsCreating(true)}
        >
          New Document
        </button>
      </div>

      {error && <div className={styles['error-message']}>{error}</div>}

      <div className={styles['documents-list']}>
        {isCreating && (
          <form
            onSubmit={handleCreateSubmit}
            className={styles['document-create']}
          >
            <input
              type="text"
              value={newDocName}
              onChange={e => setNewDocName(e.target.value)}
              placeholder="Document name"
              autoFocus
            />
            <div className={styles['form-actions']}>
              <button
                type="button"
                className={styles['secondary-button']}
                onClick={() => {
                  setIsCreating(false);
                  setNewDocName('');
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={styles['primary-button']}
                disabled={!newDocName.trim()}
              >
                Create
              </button>
            </div>
          </form>
        )}

        {documents.map(doc => (
          <div
            key={doc.id}
            className={`${styles['document-item']} ${
              currentDocument?.id === doc.id ? styles.active : ''
            }`}
          >
            {isEditing === doc.id ? (
              <div className={styles['document-edit']}>
                <input
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  placeholder="Document name"
                  autoFocus
                />
                <div className={styles['edit-actions']}>
                  <button
                    className={styles['secondary-button']}
                    onClick={() => setIsEditing(null)}
                  >
                    Cancel
                  </button>
                  <button
                    className={styles['primary-button']}
                    onClick={() => handleEditSubmit(doc)}
                    disabled={!editName.trim()}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className={styles['document-info']}
                  onClick={() => onDocumentSelect(doc)}
                >
                  <span className={styles['document-name']}>{doc.name}</span>
                  <span className={styles['document-date']}>
                    {new Date(doc.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className={styles['document-actions']}>
                  <button
                    className={styles['icon-button']}
                    onClick={() => {
                      setIsEditing(doc.id);
                      setEditName(doc.name);
                      setError(null);
                    }}
                    title="Rename"
                  >
                    ✎
                  </button>
                  <button
                    className={`${styles['icon-button']} ${styles.danger}`}
                    onClick={() => handleDeleteDocument(doc.id)}
                    title="Delete"
                  >
                    ×
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        {documents.length === 0 && !isCreating && (
          <div className={styles['no-documents']}>
            <p>
              No documents in this project. Create your first document to get
              started.
            </p>
            <button
              className={styles['primary-button']}
              onClick={() => setIsCreating(true)}
            >
              Create Document
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
