import React from 'react';
import type { Theme } from '@/components/narrative/types/narrative';

interface ThematicElementsBreakdownProps {
    themes: Theme[];
}

export function ThematicElementsBreakdown({ themes }: ThematicElementsBreakdownProps): JSX.Element {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thematic Elements</h3>
            <div className="grid gap-4">
                {themes.map(theme => (
                    <div 
                        key={theme.id}
                        className="bg-white p-4 rounded-lg shadow-sm"
                    >
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-medium">{theme.name}</h4>
                            <span className="text-sm text-gray-500">
                                Weight: {theme.weight}
                            </span>
                        </div>
                        {theme.references.length > 0 && (
                            <div className="text-sm text-gray-600">
                                <p className="font-medium mb-1">References:</p>
                                <ul className="list-disc list-inside">
                                    {theme.references.map((ref, index) => (
                                        <li key={index}>{ref}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
} 
