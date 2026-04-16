import React, { useState } from 'react';

interface Question {
  id: string;
  text: string;
  type: 'text' | 'choice' | 'scale';
  options?: string[];
  hint?: string;
  dramaticaElement?: string;
  required?: boolean;
}

interface QuestionGroup {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  dependsOn?: string[];
}

interface GuidedQuestionsProps {
  pathId: string;
  onAnswerSubmit: (answers: Record<string, any>) => void;
  className?: string;
  theme?: 'light' | 'dark';
}

const questionGroups: Record<string, QuestionGroup[]> = {
  'character-driven': [
    {
      id: 'main-character',
      title: 'Main Character Development',
      description: "Define your main character's core traits and internal journey.",
      questions: [
        {
          id: 'mc-problem',
          text: "What is your main character's central problem or internal conflict?",
          type: 'text',
          dramaticaElement: 'Main Character Problem',
          required: true,
        },
        {
          id: 'mc-approach',
          text: 'How does your character typically approach solving problems?',
          type: 'choice',
          options: ['Do-er (action-oriented)', 'Be-er (thought-oriented)'],
          dramaticaElement: 'Main Character Approach',
          required: true,
        },
        {
          id: 'mc-resolve',
          text: 'How willing is your character to change their approach by the end?',
          type: 'scale',
          hint: '1 = Steadfast in approach, 10 = Complete change',
          dramaticaElement: 'Main Character Resolve',
        },
      ],
    },
    {
      id: 'impact-character',
      title: 'Impact Character Development',
      description: "Define the character who will challenge your main character's beliefs.",
      questions: [
        {
          id: 'ic-influence',
          text: "How does this character challenge the main character's beliefs?",
          type: 'text',
          dramaticaElement: 'Impact Character Influence',
          required: true,
        },
        {
          id: 'ic-relationship',
          text: 'What is their relationship to the main character?',
          type: 'choice',
          options: ['Mentor', 'Antagonist', 'Friend', 'Family', 'Other'],
          dramaticaElement: 'Relationship Throughline',
        },
      ],
    },
  ],
  'plot-first': [
    {
      id: 'story-goal',
      title: 'Story Goal',
      description: 'Define the primary objective that drives the plot forward.',
      questions: [
        {
          id: 'goal-type',
          text: 'What type of goal drives your story?',
          type: 'choice',
          options: ['Obtaining', 'Understanding', 'Becoming', 'Doing'],
          dramaticaElement: 'Story Goal',
          required: true,
        },
        {
          id: 'goal-description',
          text: 'Describe the specific goal in detail:',
          type: 'text',
          dramaticaElement: 'Story Goal Description',
          required: true,
        },
      ],
    },
    {
      id: 'plot-progression',
      title: 'Plot Progression',
      description: 'Map out the key story events and their significance.',
      questions: [
        {
          id: 'inciting-incident',
          text: 'What incident sets your story in motion?',
          type: 'text',
          dramaticaElement: 'Story Driver',
          required: true,
        },
        {
          id: 'obstacles',
          text: 'What are the main obstacles preventing goal achievement?',
          type: 'text',
          dramaticaElement: 'Story Requirements',
        },
      ],
    },
  ],
  'thematic-exploration': [
    {
      id: 'theme-definition',
      title: 'Theme Definition',
      description: 'Explore the central ideas and arguments of your story.',
      questions: [
        {
          id: 'theme-topic',
          text: 'What is the central theme or moral argument of your story?',
          type: 'text',
          dramaticaElement: 'Theme',
          required: true,
        },
        {
          id: 'theme-conflict',
          text: 'What opposing values or ideas create thematic conflict?',
          type: 'text',
          dramaticaElement: 'Thematic Conflict',
          required: true,
        },
      ],
    },
    {
      id: 'theme-exploration',
      title: 'Theme Exploration',
      description: 'Develop how your theme will be explored through the story.',
      questions: [
        {
          id: 'theme-examples',
          text: 'How will different characters represent different sides of the theme?',
          type: 'text',
          dramaticaElement: 'Thematic Characters',
        },
        {
          id: 'theme-resolution',
          text: 'How will your theme be resolved or illuminated by the end?',
          type: 'text',
          dramaticaElement: 'Thematic Resolution',
        },
      ],
    },
  ],
  'world-building': [
    {
      id: 'world-foundation',
      title: 'World Foundation',
      description: 'Establish the fundamental aspects of your story world.',
      questions: [
        {
          id: 'world-type',
          text: 'What type of world are you creating?',
          type: 'choice',
          options: ['Physical Universe', 'Mind Space', 'Virtual Reality', 'Alternate History'],
          dramaticaElement: 'Story Domain',
          required: true,
        },
        {
          id: 'world-rules',
          text: 'What are the key rules or laws that govern this world?',
          type: 'text',
          dramaticaElement: 'Story Physics',
          required: true,
        },
      ],
    },
    {
      id: 'world-impact',
      title: 'World Impact',
      description: 'Explore how your world affects the story and characters.',
      questions: [
        {
          id: 'world-influence',
          text: 'How does your world influence character decisions and actions?',
          type: 'text',
          dramaticaElement: 'Story Psychology',
        },
        {
          id: 'world-conflict',
          text: "What conflicts arise specifically from your world's nature?",
          type: 'text',
          dramaticaElement: 'Story Mind',
        },
      ],
    },
  ],
};

export const GuidedQuestions: React.FC<GuidedQuestionsProps> = ({
  pathId,
  onAnswerSubmit,
  className = '',
  theme = 'light',
}) => {
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const groups = questionGroups[pathId] || [];
  const currentGroup = groups[currentGroupIndex];

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setValidationErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[questionId];
      return newErrors;
    });
  };

  const validateGroup = (): boolean => {
    const errors: Record<string, string> = {};
    currentGroup.questions.forEach(question => {
      if (question.required && !answers[question.id]) {
        errors[question.id] = 'This question requires an answer';
      }
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateGroup()) {
      if (currentGroupIndex < groups.length - 1) {
        setCurrentGroupIndex(prev => prev + 1);
      } else {
        onAnswerSubmit(answers);
      }
    }
  };

  const handleBack = () => {
    if (currentGroupIndex > 0) {
      setCurrentGroupIndex(prev => prev - 1);
    }
  };

  if (!currentGroup) return null;

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Progress Indicator */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex-1">
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
            <div
              className="h-2 bg-blue-500 rounded-full transition-all"
              style={{ width: `${((currentGroupIndex + 1) / groups.length) * 100}%` }}
            />
          </div>
        </div>
        <span className="ml-4 text-sm text-gray-600 dark:text-gray-400">
          {currentGroupIndex + 1} of {groups.length}
        </span>
      </div>

      {/* Question Group Header */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
          {currentGroup.title}
        </h3>
        <p className="text-gray-600 dark:text-gray-400">{currentGroup.description}</p>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {currentGroup.questions.map(question => (
          <div key={question.id} className="space-y-2">
            <label className="block">
              <span className="text-gray-700 dark:text-gray-300">
                {question.text}
                {question.required && (
                  <span className="text-red-500 dark:text-red-400 ml-1">*</span>
                )}
              </span>
              {question.type === 'text' && (
                <textarea
                  className={`mt-1 block w-full rounded-md shadow-sm ${
                    validationErrors[question.id]
                      ? 'border-red-500 dark:border-red-400'
                      : 'border-gray-300 dark:border-gray-600'
                  } bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
                  rows={3}
                  value={answers[question.id] || ''}
                  onChange={e => handleAnswerChange(question.id, e.target.value)}
                />
              )}
              {question.type === 'choice' && (
                <select
                  className={`mt-1 block w-full rounded-md shadow-sm ${
                    validationErrors[question.id]
                      ? 'border-red-500 dark:border-red-400'
                      : 'border-gray-300 dark:border-gray-600'
                  } bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
                  value={answers[question.id] || ''}
                  onChange={e => handleAnswerChange(question.id, e.target.value)}
                >
                  <option value="">Select an option</option>
                  {question.options?.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              )}
              {question.type === 'scale' && (
                <div className="mt-2">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    className="w-full"
                    value={answers[question.id] || 5}
                    onChange={e => handleAnswerChange(question.id, parseInt(e.target.value))}
                  />
                  <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>1</span>
                    <span>{answers[question.id] || 5}</span>
                    <span>10</span>
                  </div>
                </div>
              )}
              {question.hint && (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{question.hint}</p>
              )}
              {validationErrors[question.id] && (
                <p className="mt-1 text-sm text-red-500 dark:text-red-400">
                  {validationErrors[question.id]}
                </p>
              )}
            </label>
            {question.dramaticaElement && (
              <div className="mt-1 flex items-center">
                <span className="text-xs px-2 py-1 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200">
                  {question.dramaticaElement}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8">
        <button
          onClick={handleBack}
          className={`px-4 py-2 rounded-md ${
            currentGroupIndex === 0
              ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
          disabled={currentGroupIndex === 0}
        >
          Back
        </button>
        <button
          onClick={handleNext}
          className="px-4 py-2 rounded-md bg-blue-500 text-white hover:bg-blue-600 dark:hover:bg-blue-400"
        >
          {currentGroupIndex === groups.length - 1 ? 'Submit' : 'Next'}
        </button>
      </div>
    </div>
  );
};
