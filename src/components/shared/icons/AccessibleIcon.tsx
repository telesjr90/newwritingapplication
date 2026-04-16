import React from 'react';
import type { IconProps as LucideIconProps } from 'lucide-react';

export interface AccessibleIconProps extends Omit<LucideIconProps, 'aria-label' | 'aria-hidden'> {
    icon: (props: LucideIconProps) => React.ReactElement;
    label: string;
    description?: string;
    className?: string;
    'aria-label'?: string;
    'aria-hidden'?: boolean;
}

export const AccessibleIcon = ({
    icon: Icon,
    label,
    description,
    className,
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
    ...props
}: AccessibleIconProps): React.ReactElement => {
    return (
        <span 
            role="img" 
            aria-label={ariaLabel || label}
            aria-hidden={ariaHidden}
            aria-description={description}
            className={className}
        >
            <Icon {...props} />
        </span>
    );
}; 