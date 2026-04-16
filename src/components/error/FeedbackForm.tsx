import React, { useState } from 'react';

interface FeedbackFormProps {
  onSubmit: (feedback: string) => Promise<void>;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ onSubmit }) => {
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) {return;}

    try {
      setSubmitting(true);
      await onSubmit(feedback);
      setFeedback('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <h4 className="text-sm font-medium text-gray-900 mb-2">
        Help us improve
      </h4>
      <textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder="What were you trying to do when this error occurred?"
        className="w-full p-2 border rounded text-sm"
        rows={3}
        disabled={submitting}
      />
      <button
        type="submit"
        disabled={submitting || !feedback.trim()}
        className="mt-2 px-3 py-1 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 disabled:bg-gray-400"
      >
        {submitting ? 'Sending...' : 'Send Feedback'}
      </button>
    </form>
  );
}; 