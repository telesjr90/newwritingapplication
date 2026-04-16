import React from 'react';
import type { CharacterListProps, CharacterRole } from '@/features/characters/types';
import styles from '@/features/characters/components/CharacterList/CharacterList.module.scss';

export const CharacterList: React.FC<CharacterListProps> = ({
  characters,
  selectedId,
  onSelect,
  filters,
  onFilterChange,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ searchQuery: e.target.value });
  };

  const handleRoleToggle = (role: CharacterRole) => {
    const newRoles = filters.roles.includes(role)
      ? filters.roles.filter(r => r !== role)
      : [...filters.roles, role];
    onFilterChange({ roles: newRoles });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortDirection] = e.target.value.split('-') as [
      'name' | 'role' | 'created' | 'updated',
      'asc' | 'desc'
    ];
    onFilterChange({ sortBy, sortDirection });
  };

  return (
    <div className={styles.characterList}>
      <div className={styles.filters}>
        <input
          type="search"
          placeholder="Search characters..."
          value={filters.searchQuery}
          onChange={handleSearchChange}
          className={styles.searchInput}
        />

        <div className={styles.roleFilters}>
          {(['protagonist', 'antagonist', 'supporting', 'minor'] as CharacterRole[]).map((role) => (
            <label key={role} className={styles.roleFilter}>
              <input
                type="checkbox"
                checked={filters.roles.includes(role)}
                onChange={() => handleRoleToggle(role)}
              />
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </label>
          ))}
        </div>

        <select
          value={`${filters.sortBy}-${filters.sortDirection}`}
          onChange={handleSortChange}
          className={styles.sortSelect}
        >
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="role-asc">Role (A-Z)</option>
          <option value="role-desc">Role (Z-A)</option>
          <option value="created-desc">Newest First</option>
          <option value="created-asc">Oldest First</option>
          <option value="updated-desc">Recently Updated</option>
          <option value="updated-asc">Least Recently Updated</option>
        </select>
      </div>

      <div className={styles.list}>
        {characters.map((character) => (
          <div
            key={character.id}
            className={`${styles.characterCard} ${
              character.id === selectedId ? styles.selected : ''
            }`}
            onClick={() => onSelect(character.id)}
          >
            <h3>{character.name}</h3>
            <div className={styles.role}>{character.role}</div>
            <p className={styles.description}>{character.description}</p>
            <div className={styles.meta}>
              <span>Created: {new Date(character.createdAt).toLocaleDateString()}</span>
              <span>Updated: {new Date(character.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
