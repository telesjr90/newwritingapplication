"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cn = cn;
function cn(...inputs) {
    const classes = inputs.filter(Boolean);
    return classes
        .map(cls => {
        if (typeof cls === 'string')
            return cls;
        if (Array.isArray(cls))
            return cn(...cls);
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
