import React, { useState } from 'react';

interface TraitInputProps {
  traits: string[];
  onChange: (traits: string[]) => void;
}

export const TraitInput: React.FC<TraitInputProps> = ({ traits, onChange }) => {
  const [newTrait, setNewTrait] = useState('');

  const handleAddTrait = () => {
    if (newTrait.trim()) {
      onChange([...traits, newTrait.trim()]);
      setNewTrait('');
    }
  };

  const handleRemoveTrait = (index: number) => {
    onChange(traits.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTrait();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={newTrait}
          onChange={e => setNewTrait(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Add a trait"
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAddTrait}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Add
        </button>
      </div>

      <ul className="space-y-2">
        {traits.map((trait, index) => (
          <li
            key={index}
            className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2"
          >
            <span>{trait}</span>
            <button
              type="button"
              onClick={() => handleRemoveTrait(index)}
              className="text-gray-400 hover:text-red-500"
            >
              <span className="sr-only">Remove trait</span>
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
          </li>
        ))}
      </ul>
    </div>
  );
};
