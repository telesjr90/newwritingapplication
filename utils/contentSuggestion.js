'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getContentSuggestions = getContentSuggestions;
const errors_1 = require('./errors');
const api_1 = require('./api');
async function getContentSuggestions(prompt) {
  try {
    const response = await api_1.makeAPICall({
      endpoint: '/suggestions',
      method: 'POST',
      data: { prompt },
    });
    if (!response.data || !Array.isArray(response.data.suggestions)) {
      throw new errors_1.ValidationError(
        'Invalid response format from suggestions API'
      );
    }
    return response.data.suggestions;
  } catch (error) {
    console.error('Error getting content suggestions:', error);
    throw error;
  }
}

module.exports = {
  getContentSuggestions,
};
