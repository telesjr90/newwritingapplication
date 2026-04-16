import React from 'react';
import { Character } from '@/components/modals/types/character';
import { CharacterForm } from '@/components/modals/forms/CharacterForm';

interface CharacterModalProps {
  isOpen: boolean;
  character?: Character;
  onClose: () => void;
  onSubmit: (character: Character) => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  isOpen,
  character,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) {return null;}

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

        <div className="relative transform overflow-hidden rounded-lg bg-white shadow-xl transition-all sm:w-full sm:max-w-lg">
          <div className="bg-white">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h3 className="text-lg font-medium">
                {character ? 'Edit' : 'Create'} Character
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <span className="sr-only">Close</span>
                <svg
                  className="h-6 w-6"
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

            <CharacterForm
              character={character}
              onSubmit={onSubmit}
              onCancel={onClose}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
