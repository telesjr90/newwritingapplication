import React, { useEffect, useRef, useState } from 'react';
import styles from '@/features/shared/components/ui/Dropdown/Dropdown.module.css';

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface DropdownProps {
  options: DropdownOption[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  multiple?: boolean;
  searchable?: boolean;
  maxHeight?: string;
  className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  label,
  error,
  disabled,
  multiple,
  searchable,
  maxHeight = '15rem',
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOptions = multiple
    ? options.filter((opt) => Array.isArray(value) && value.includes(opt.value))
    : options.find((opt) => opt.value === value);

  const displayValue = multiple
    ? (selectedOptions as DropdownOption[]).map((opt) => opt.label).join(', ')
    : (selectedOptions as DropdownOption)?.label || '';

  const filteredOptions = searchable
    ? options.filter((opt) =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : options;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOptionClick = (option: DropdownOption) => {
    if (disabled || option.disabled) {return;}

    if (multiple) {
      const currentValue = (value as string[]) || [];
      const newValue = currentValue.includes(option.value)
        ? currentValue.filter((v) => v !== option.value)
        : [...currentValue, option.value];
      onChange?.(newValue);
    } else {
      onChange?.(option.value);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      setIsOpen(!isOpen);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className={`${styles.container} ${className || ''}`} ref={dropdownRef}>
      {label && <label className={styles.label}>{label}</label>}
      <div
        className={`${styles.select} ${error ? styles.error : ''} ${
          disabled ? styles.disabled : ''
        }`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-disabled={disabled}
      >
        <div className={styles.value}>
          {searchable && isOpen ? (
            <input
              ref={inputRef}
              type="text"
              className={styles.search}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder={placeholder}
            />
          ) : (
            displayValue || placeholder
          )}
        </div>
        <span className={`${styles.arrow} ${isOpen ? styles.open : ''}`} />
      </div>
      {isOpen && (
        <ul
          className={styles.options}
          role="listbox"
          style={{ maxHeight }}
          aria-multiselectable={multiple}
        >
          {filteredOptions.map((option) => (
            <li
              key={option.value}
              className={`${styles.option} ${
                (multiple
                  ? (value as string[])?.includes(option.value)
                  : value === option.value)
                  ? styles.selected
                  : ''
              } ${option.disabled ? styles.disabled : ''}`}
              onClick={() => handleOptionClick(option)}
              role="option"
              aria-selected={multiple
                ? (value as string[])?.includes(option.value)
                : value === option.value}
            >
              {multiple && (
                <span className={styles.checkbox}>
                  {(value as string[])?.includes(option.value) && '✓'}
                </span>
              )}
              {option.label}
            </li>
          ))}
          {filteredOptions.length === 0 && (
            <li className={styles.noResults}>No options found</li>
          )}
        </ul>
      )}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
};
