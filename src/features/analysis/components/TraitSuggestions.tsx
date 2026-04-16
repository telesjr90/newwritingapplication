import React from 'react';

interface TraitSuggestionsProps {
  traits: string[];
  onAccept: (trait: string) => void;
  onReject: (trait: string) => void;
}

export const TraitSuggestions: React.FC<TraitSuggestionsProps> = ({
  traits,
  onAccept,
  onReject,
}) => {
  if (!traits.length) {return null;}

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-medium text-gray-700">
        Suggested Traits
      </h3>
      <ul className="space-y-2">
        {traits.map(trait => (
          <li
            key={trait}
            className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2"
          >
            <span className="capitalize">{trait}</span>
            <div className="flex space-x-2">
              <button
                onClick={() => onAccept(trait)}
                className="text-green-600 hover:text-green-700"
                title="Accept trait"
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
                onClick={() => onReject(trait)}
                className="text-red-600 hover:text-red-700"
                title="Reject trait"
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
