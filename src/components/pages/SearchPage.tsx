import React, { useState } from 'react';
import styles from './SearchPage.module.scss';

interface SearchResult {
  id: string;
  title: string;
  type: 'chapter' | 'character' | 'location' | 'scene' | 'note';
  content: string;
  location: string;
  lastEdited: string;
  matches: number;
}

const SearchPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  // Sample search results
  const [results] = useState<SearchResult[]>([
    {
      id: '1',
      title: 'The Mysterious Stranger',
      type: 'character',
      content: 'A tall figure emerged from the shadows, their face obscured by a dark hood...',
      location: 'Characters > Main Cast',
      lastEdited: '2024-01-15',
      matches: 3,
    },
    {
      id: '2',
      title: 'The Ancient Temple',
      type: 'location',
      content:
        'Deep in the jungle stands a weathered temple, its stone walls covered in mysterious symbols...',
      location: 'Locations > Sacred Sites',
      lastEdited: '2024-01-14',
      matches: 2,
    },
    {
      id: '3',
      title: 'The Revelation',
      type: 'scene',
      content:
        "Sarah's hands trembled as she read the ancient scroll, finally understanding the prophecy...",
      location: 'Chapter 5 > Scene 3',
      lastEdited: '2024-01-13',
      matches: 4,
    },
  ]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const highlightMatches = (text: string, query: string) => {
    if (!query) {
      return text;
    }
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
  };

  const filteredResults = results
    .filter(
      result =>
        (typeFilter === 'all' || result.type === typeFilter) &&
        (result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.content.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'relevance':
          return b.matches - a.matches;
        case 'date':
          return new Date(b.lastEdited).getTime() - new Date(a.lastEdited).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  return (
    <div className={styles.searchPage}>
      <div className={styles.header}>
        <h1>Search</h1>
      </div>

      <div className={styles.searchBar}>
        <div className={styles.searchInput}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search across your project..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className={styles.filters}>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="chapter">Chapters</option>
            <option value="character">Characters</option>
            <option value="location">Locations</option>
            <option value="scene">Scenes</option>
            <option value="note">Notes</option>
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="relevance">Sort by Relevance</option>
            <option value="date">Sort by Date</option>
            <option value="title">Sort by Title</option>
          </select>
        </div>
      </div>

      <div className={styles.resultsContainer}>
        {filteredResults.length > 0 ? (
          <div className={styles.resultsList}>
            {filteredResults.map(result => (
              <div key={result.id} className={styles.resultCard}>
                <div className={styles.resultHeader}>
                  <h3>{result.title}</h3>
                  <span className={styles.resultType}>
                    {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
                  </span>
                </div>
                <div
                  className={styles.resultContent}
                  dangerouslySetInnerHTML={{
                    __html: highlightMatches(result.content, searchQuery),
                  }}
                />
                <div className={styles.resultMeta}>
                  <span>{result.location}</span>
                  <span>Last edited {formatDate(result.lastEdited)}</span>
                  <span>{result.matches} matches</span>
                </div>
                <div className={styles.resultActions}>
                  <button className={styles.viewButton}>View</button>
                  <button>Copy Link</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.noResults}>
            {searchQuery ? 'No results found' : 'Enter a search term to begin'}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
