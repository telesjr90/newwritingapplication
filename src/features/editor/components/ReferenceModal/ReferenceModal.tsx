import React, { useState } from 'react';
import { Reference, ReferenceFile } from '../../types';
import styles from './ReferenceModal.module.scss';

interface ReferenceModalProps {
  selectedText: string;
  textPosition: {
    startLine: number;
    startColumn: number;
    endLine: number;
    endColumn: number;
  };
  onSave: (reference: Omit<Reference, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

export const ReferenceModal: React.FC<ReferenceModalProps> = ({
  selectedText,
  textPosition,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [files, setFiles] = useState<Omit<ReferenceFile, 'id'>[]>([]);

  const handleAddFile = () => {
    setFiles([
      ...files,
      {
        type: 'url',
        name: '',
        url: '',
      },
    ]);
  };

  const handleFileChange = (index: number, field: keyof ReferenceFile, value: string) => {
    const newFiles = [...files];
    newFiles[index] = { ...newFiles[index], [field]: value };
    setFiles(newFiles);
  };

  const handleFileTypeChange = (index: number, type: ReferenceFile['type']) => {
    const newFiles = [...files];
    newFiles[index] = { ...newFiles[index], type };
    setFiles(newFiles);
  };

  const handleRemoveFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      comment,
      selectedText,
      textPosition,
      files: files as ReferenceFile[],
    });
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>Add Reference</h2>
          <button onClick={onClose} className={styles.closeButton}>
            <span className="material-icons">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalContent}>
          <div className={styles.formGroup}>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="Enter reference title"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="comment">Comment</label>
            <textarea
              id="comment"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Enter your comment"
              rows={3}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Selected Text</label>
            <div className={styles.selectedText}>{selectedText}</div>
          </div>

          <div className={styles.formGroup}>
            <label>Files</label>
            {files.map((file, index) => (
              <div key={index} className={styles.fileInput}>
                <select
                  value={file.type}
                  onChange={e =>
                    handleFileTypeChange(index, e.target.value as ReferenceFile['type'])
                  }
                >
                  <option value="url">URL</option>
                  <option value="image">Image</option>
                  <option value="text">Text</option>
                  <option value="video">Video</option>
                  <option value="music">Music</option>
                </select>
                <input
                  type="text"
                  value={file.name}
                  onChange={e => handleFileChange(index, 'name', e.target.value)}
                  placeholder="File name"
                  required
                />
                <input
                  type="text"
                  value={file.url}
                  onChange={e => handleFileChange(index, 'url', e.target.value)}
                  placeholder="File URL"
                  required
                />
                <button
                  type="button"
                  onClick={() => handleRemoveFile(index)}
                  className={styles.removeButton}
                >
                  <span className="material-icons">delete</span>
                </button>
              </div>
            ))}
            <button type="button" onClick={handleAddFile} className={styles.addButton}>
              <span className="material-icons">add</span>
              Add File
            </button>
          </div>

          <div className={styles.modalFooter}>
            <button type="button" onClick={onClose} className={styles.cancelButton}>
              Cancel
            </button>
            <button type="submit" className={styles.saveButton}>
              Save Reference
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReferenceModal;
