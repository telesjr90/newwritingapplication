'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
const { analyzeFeedback } = require('./feedbackAnalysis');
const { globalCache } = require('./cache');
const { ValidationError, APIError } = require('./errors');

jest.mock('./cache');

describe('Feedback Analysis', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('analyzes feedback correctly', async () => {
    const mockFeedback = {
      text: 'Great story structure but characters need more depth',
      rating: 4,
    };

    const result = await analyzeFeedback(mockFeedback);

    expect(result).toHaveProperty('sentiment');
    expect(result).toHaveProperty('topics');
    expect(result.sentiment).toBeGreaterThan(0);
  });

  it('caches analysis results', async () => {
    const mockFeedback = {
      text: 'Interesting plot twists',
      rating: 5,
    };

    await analyzeFeedback(mockFeedback);

    expect(globalCache.set).toHaveBeenCalled();
  });

  it('throws validation error for invalid feedback', async () => {
    const invalidFeedback = {
      text: '',
      rating: 6,
    };

    await expect(analyzeFeedback(invalidFeedback)).rejects.toThrow(
      ValidationError
    );
  });

  it('handles API errors gracefully', async () => {
    const mockFeedback = {
      text: 'Test feedback',
      rating: 3,
    };

    globalCache.get.mockRejectedValueOnce(new Error('API Error'));

    await expect(analyzeFeedback(mockFeedback)).rejects.toThrow(APIError);
  });
});
