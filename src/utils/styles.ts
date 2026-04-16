type ClassValue = string | number | boolean | undefined | null;
type ClassArray = ClassValue[];
type ClassObject = { [key: string]: any };
type ClassInput = ClassValue | ClassArray | ClassObject;

export function cn(...inputs: ClassInput[]): string {
    const classes = inputs.filter(Boolean);
    
    return classes
        .map(cls => {
            if (typeof cls === 'string') {return cls;}
            if (Array.isArray(cls)) {return cn(...cls);}
            if (typeof cls === 'object') {
                return Object.entries(cls)
                    .filter(([_, value]) => Boolean(value))
                    .map(([key]) => key)
                    .join(' ');
            }
            return '';
        })
        .filter(Boolean)
        .join(' ');
} 