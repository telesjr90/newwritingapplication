import React from 'react';

interface MaterialIconProps {
  children: string;
  className?: string;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({ children, className = '' }) => {
  return (
    <span className={`material-icons-outlined ${className}`}>
      {children}
    </span>
  );
};
