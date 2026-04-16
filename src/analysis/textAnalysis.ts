export interface TextAnalysis {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  averageWordLength: number;
  averageWordsPerSentence: number;
}

export const analyzeText = async (text: string): Promise<TextAnalysis> => {
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  const sentences = text.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);
  const paragraphs = text.split(/\n\s*\n/).filter(para => para.trim().length > 0);
  
  const totalCharacters = words.reduce((sum, word) => sum + word.length, 0);
  
  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    paragraphCount: paragraphs.length,
    averageWordLength: words.length > 0 ? totalCharacters / words.length : 0,
    averageWordsPerSentence: sentences.length > 0 ? words.length / sentences.length : 0
  };
};

export interface Character {
  name: string;
  mentions: number;
  context: string[];
}

export const analyzeCharacters = async (text: string): Promise<Character[]> => {
  // This is a simple implementation for testing
  // In a real app, this would use NLP for named entity recognition
  const words = text.split(/\s+/);
  const characters: { [key: string]: Character } = {};
  
  words.forEach((word, index) => {
    if (word.length > 0 && word[0] === word[0].toUpperCase()) {
      const name = word.replace(/[.,!?]$/, '');
      if (!characters[name]) {
        characters[name] = {
          name,
          mentions: 0,
          context: []
        };
      }
      characters[name].mentions++;
      
      // Get some context around the mention
      const start = Math.max(0, index - 3);
      const end = Math.min(words.length, index + 4);
      const context = words.slice(start, end).join(' ');
      characters[name].context.push(context);
    }
  });
  
  return Object.values(characters)
    .filter(char => char.mentions >= 2) // Only include characters mentioned multiple times
    .sort((a, b) => b.mentions - a.mentions);
}; 