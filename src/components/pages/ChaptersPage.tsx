import styles from '@/components/pages/ChaptersPage.module.scss';
import React, { useState } from 'react';

interface Chapter {
  id: string;
  title: string;
  status: 'draft' | 'in-progress' | 'review' | 'complete';
  wordCount: number;
  lastEdited: string;
  scenes: number;
}

export const ChaptersPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('title');

  // Sample chapters data
  const [chapters] = useState<Chapter[]>([
    {
      id: '1',
      title: 'Chapter 1: The Beginning',
      status: 'complete',
      wordCount: 2500,
      lastEdited: '2024-01-15',
      scenes: 3,
    },
    {
      id: '2',
      title: 'Chapter 2: Rising Action',
      status: 'in-progress',
      wordCount: 1800,
      lastEdited: '2024-01-14',
      scenes: 2,
    },
    {
      id: '3',
      title: 'Chapter 3: The Conflict',
      status: 'draft',
      wordCount: 1200,
      lastEdited: '2024-01-13',
      scenes: 2,
    },
  ]);

  const getStatusBadgeClass = (status: Chapter['status']) => {
    const statusClasses = {
      draft: styles.statusDraft,
      'in-progress': styles.statusInProgress,
      review: styles.statusReview,
      complete: styles.statusComplete,
    };
    return `${styles.statusBadge} ${statusClasses[status]}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredChapters = chapters
    .filter(
      chapter =>
        chapter.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        (statusFilter === 'all' || chapter.status === statusFilter)
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'wordCount':
          return b.wordCount - a.wordCount;
        case 'lastEdited':
          return new Date(b.lastEdited).getTime() - new Date(a.lastEdited).getTime();
        default:
          return 0;
      }
    });

  return (
    <div className={styles.chaptersPage}>
      <div className={styles.header}>
        <h1>Chapters</h1>
        <button className={styles.addButton}>Add Chapter</button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <input
            type="text"
            placeholder="Search chapters..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className={styles.filters}>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="complete">Complete</option>
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="title">Sort by Title</option>
            <option value="wordCount">Sort by Word Count</option>
            <option value="lastEdited">Sort by Last Edited</option>
          </select>
        </div>
      </div>

      <div className={styles.chapterList}>
        {filteredChapters.map(chapter => (
          <div key={chapter.id} className={styles.chapterCard}>
            <div className={styles.chapterHeader}>
              <h3>{chapter.title}</h3>
              <span className={getStatusBadgeClass(chapter.status)}>
                {chapter.status.replace('-', ' ').toUpperCase()}
              </span>
            </div>
            <div className={styles.chapterDetails}>
              <span>{chapter.wordCount} words</span>
              <span>{chapter.scenes} scenes</span>
              <span>Last edited {formatDate(chapter.lastEdited)}</span>
            </div>
            <div className={styles.chapterActions}>
              <button className={styles.editButton}>Edit</button>
              <button>Preview</button>
              <button className={styles.moreButton}>⋮</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
