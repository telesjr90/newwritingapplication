export const mockEmotionLexicon = {
  happy: {
    valence: 0.8,
    arousal: 0.6,
    dominance: 0.7,
    category: 'joy'
  },
  sad: {
    valence: -0.7,
    arousal: -0.3,
    dominance: -0.4,
    category: 'sadness'
  },
  angry: {
    valence: -0.6,
    arousal: 0.8,
    dominance: 0.6,
    category: 'anger'
  },
  afraid: {
    valence: -0.7,
    arousal: 0.7,
    dominance: -0.6,
    category: 'fear'
  },
  surprised: {
    valence: 0.4,
    arousal: 0.7,
    dominance: 0.0,
    category: 'surprise'
  },
  disgusted: {
    valence: -0.6,
    arousal: 0.5,
    dominance: 0.2,
    category: 'disgust'
  }
};

export const mockEmotionPatterns = {
  joy: ['happy', 'delighted', 'excited', 'pleased'],
  sadness: ['sad', 'depressed', 'gloomy', 'miserable'],
  anger: ['angry', 'furious', 'outraged', 'irritated'],
  fear: ['afraid', 'scared', 'terrified', 'anxious'],
  surprise: ['surprised', 'amazed', 'astonished', 'shocked'],
  disgust: ['disgusted', 'repulsed', 'revolted', 'nauseated']
};

export const mockEmotionalState = {
  dominantEmotion: 'joy',
  emotionIntensity: 0.8,
  emotionMixture: {
    joy: 0.8,
    sadness: 0.1,
    anger: 0.0,
    fear: 0.0,
    surprise: 0.1,
    disgust: 0.0
  },
  valence: 0.7,
  arousal: 0.6,
  dominance: 0.5
};
