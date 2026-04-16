import React from 'react';

const FeedbackDisplay: React.FC<{ feedback: string[] }> = ({ feedback }) => {
  return (
    <div>
      <h3>Feedback</h3>
      <ul>
        {feedback.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>
    </div>
  );
};

export default FeedbackDisplay; 