import React from 'react';
import styles from './Select.module.scss';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange'> {
  options: SelectOption[];
  value?: string | number;
  onChange?: (value: string | number) => void;
  fullWidth?: boolean;
  error?: boolean;
  helperText?: string;
}

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  fullWidth = false,
  error = false,
  helperText,
  className = '',
  ...props
}) => {
  const selectClasses = [
    styles.select,
    fullWidth ? styles.fullWidth : '',
    error ? styles.error : '',
    className
  ].filter(Boolean).join(' ');

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange?.(event.target.value);
  };

  return (
    <div className={styles.selectWrapper}>
      <select
        className={selectClasses}
        value={value}
        onChange={handleChange}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {helperText && (
        <span className={`${styles.helperText} ${error ? styles.error : ''}`}>
          {helperText}
        </span>
      )}
    </div>
  );
};
