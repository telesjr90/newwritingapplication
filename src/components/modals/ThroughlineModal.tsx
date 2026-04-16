import React from 'react';
import { Throughline } from '@/components/modals/types/throughline';
import { ThroughlineEditor } from '@/components/modals/editors/ThroughlineEditor';

interface ThroughlineModalProps {
  isOpen: boolean;
  throughline?: Throughline;
  onClose: () => void;
  onSave: (throughline: Throughline) => void;
}

export const ThroughlineModal: React.FC<ThroughlineModalProps> = ({
  isOpen,
  throughline,
  onClose,
  onSave,
}) => {
  if (!isOpen) {return null;}

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

        <div className="relative w-full max-w-4xl transform overflow-hidden rounded-lg bg-white shadow-xl transition-all">
          <div className="bg-white">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h3 className="text-lg font-medium">
                {throughline ? 'Edit' : 'Create'} Throughline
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

            <div className="p-6">
              <ThroughlineEditor
                throughline={throughline}
                onSave={onSave}
                onCancel={onClose}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
