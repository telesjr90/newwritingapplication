import React from 'react';
import { Relationship } from '@/features/analysis/components/types/character';

interface RelationshipSuggestionsProps {
  relationships: Relationship[];
  characterNames: Record<string, string>;
  onAccept: (relationship: Relationship) => void;
  onReject: (relationship: Relationship) => void;
}

export const RelationshipSuggestions: React.FC<
  RelationshipSuggestionsProps
> = ({ relationships, characterNames, onAccept, onReject }) => {
  if (!relationships.length) {return null;}

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Suggested Relationships
      </h3>
      <ul className="space-y-2">
        {relationships.map(rel => (
          <li
            key={`${rel.targetCharacterId}-${rel.type}`}
            className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2"
          >
            <div>
              <span className="font-medium">
                {characterNames[rel.targetCharacterId]}
              </span>
              <span className="ml-2 text-sm text-gray-500">
                ({rel.type}, {Math.round(rel.strength * 100)}% strength)
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => onAccept(rel)}
                className="text-green-600 hover:text-green-700"
                title="Accept relationship"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </button>
              <button
                onClick={() => onReject(rel)}
                className="text-red-600 hover:text-red-700"
                title="Reject relationship"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
