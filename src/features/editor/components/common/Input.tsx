import React from 'react';
import styles from './Input.module.scss';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  fullWidth?: boolean;
  error?: boolean;
  helperText?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  fullWidth = false,
  error = false,
  helperText,
  startIcon,
  endIcon,
  className = '',
  ...props
}) => {
  const inputClasses = [
    styles.input,
    fullWidth ? styles.fullWidth : '',
    error ? styles.error : '',
    startIcon ? styles.withStartIcon : '',
    endIcon ? styles.withEndIcon : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={styles.inputWrapper}>
      {startIcon && <span className={styles.startIcon}>{startIcon}</span>}
      <input className={inputClasses} {...props} />
      {endIcon && <span className={styles.endIcon}>{endIcon}</span>}
      {helperText && (
        <span className={`${styles.helperText} ${error ? styles.error : ''}`}>
          {helperText}
        </span>
      )}
    </div>
  );
};
