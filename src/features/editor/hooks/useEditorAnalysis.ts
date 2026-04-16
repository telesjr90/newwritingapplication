import { AnalysisEngine } from '@/analysis/engines/AnalysisEngine';
import { AnalysisConfig } from '@/analysis/engines/dramatica/config/AnalysisConfig';
import { Character } from '@/features/characters/types/character';
import { Emotion } from '@/features/emotions/types/emotion';
import { StoryPoint } from '@/features/plot/types/storyPoint';
import { Scene } from '@/features/scenes/types/scene';
import { Theme } from '@/features/themes/types/theme';
import { AllenNLPService } from '@/services/nlp/allennlp/AllenNLPService';
import { FlairService } from '@/services/nlp/flair/FlairService';
import { OllamaService } from '@/services/nlp/ollama/OllamaService';
import { StanzaService } from '@/services/nlp/stanza/StanzaService';
import { openDB } from 'idb';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { DocumentSegment } from '../components/Editor/Editor';

export interface AnalysisResult {
  sentiment?: number;
  complexity?: number;
  readability?: number;
  themes?: string[];
  entities?: string[];
  keywords?: string[];
  emotions?: {
    type: string;
    score: number;
  }[];
}

export interface AnalysisState extends AnalysisResult {
  segmentAnalysis: Record<string, SegmentAnalysis>;
  characters?: Character[];
  scenes?: Scene[];
  themes?: Theme[];
  emotions?: Emotion[];
  storyPoints?: StoryPoint[];
}

export interface AnalysisProgress {
  phase: string;
  progress: number;
  total: number;
}

export interface SegmentAnalysis extends AnalysisResult {
  id: string;
  title: string;
  content: string;
}

export interface AnalysisParams {
  content: string;
  segments: DocumentSegment[];
  documentId: string;
  lastAnalysisState?: Partial<AnalysisResult>;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}

export interface UseEditorAnalysisOptions {
  config?: Partial<AnalysisConfig>;
  onProgress?: (progress: AnalysisProgress) => void;
  onError?: (error: Error) => void;
}

export function useEditorAnalysis(
  params: AnalysisParams,
  options: UseEditorAnalysisOptions = {}
): {
  analysis: AnalysisState;
  isAnalyzing: boolean;
  error: string | null;
  progress: AnalysisProgress | null;
  analyzeContent: () => Promise<void>;
} {
  const [analysis, setAnalysis] = useState<AnalysisState>({
    sentiment: params.lastAnalysisState?.sentiment || 0,
    complexity: params.lastAnalysisState?.complexity || 0,
    readability: params.lastAnalysisState?.readability || 0,
    themes: params.lastAnalysisState?.themes || [],
    entities: params.lastAnalysisState?.entities || [],
    keywords: params.lastAnalysisState?.keywords || [],
    emotions: params.lastAnalysisState?.emotions || [],
    segmentAnalysis: {},
    characters: [],
    scenes: [],
    storyPoints: [],
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);
  const engineRef = useRef<AnalysisEngine | null>(null);

  const analyzeContent = useCallback(async () => {
    if (!params.content.trim()) {
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      // Initialize engine if needed
      if (!engineRef.current) {
        engineRef.current = new AnalysisEngine({
          ...options.config,
        });
      }

      // Analyze full content
      const fullAnalysis = await Promise.all([
        analyzeReadability(params.content),
        analyzeSentiment(params.content),
        analyzeComplexity(params.content),
        analyzeThemes(params.content),
        analyzeEntities(params.content),
        analyzeKeywords(params.content),
        analyzeEmotions(params.content),
      ]);

      // Analyze segments if available
      const segmentAnalyses = await Promise.all(
        params.segments.map(async segment => ({
          id: segment.id,
          title: segment.title,
          content: segment.content,
          ...(await analyzeSegment(segment.content)),
        }))
      );

      // Combine analyses
      const newAnalysis: AnalysisState = {
        sentiment: fullAnalysis[1],
        complexity: fullAnalysis[2],
        readability: fullAnalysis[0],
        themes: fullAnalysis[3],
        entities: fullAnalysis[4],
        keywords: fullAnalysis[5],
        emotions: fullAnalysis[6],
        segmentAnalysis: Object.fromEntries(
          segmentAnalyses.map(analysis => [analysis.id, analysis])
        ),
        characters: [],
        scenes: [],
        storyPoints: [],
      };

      setAnalysis(newAnalysis);
      params.onAnalysisComplete?.(newAnalysis);

      // Store segment analyses
      await storeSegmentAnalyses(params.documentId, segmentAnalyses);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Analysis failed';
      setError(errorMessage);
      options.onError?.(err instanceof Error ? err : new Error(errorMessage));
    } finally {
      setIsAnalyzing(false);
    }
  }, [params, options]);

  // Debounced analysis to prevent too frequent updates
  const debouncedAnalysis = useDebouncedCallback(analyzeContent, 1000);

  useEffect(() => {
    if (params.content) {
      void debouncedAnalysis();
    }
  }, [params.content, debouncedAnalysis]);

  return {
    analysis,
    isAnalyzing,
    error,
    progress,
    analyzeContent,
  };
}

// Analysis helper functions
async function analyzeReadability(text: string): Promise<number> {
  try {
    const allenNLP = AllenNLPService.getInstance();
    const result = await allenNLP.analyze(text, {
      modelType: 'constituency',
    });

    if (!result.constituency) {
      throw new Error('Constituency parsing failed');
    }

    // Calculate readability metrics from constituency parse
    const sentences = result.constituency.trees.length;
    const words = result.constituency.tokens.length;
    const avgSentenceLength = words / sentences;
    const avgWordLength = text.length / words;

    // Flesch-Kincaid Grade Level formula
    const readabilityScore = 0.39 * avgSentenceLength + 11.8 * avgWordLength - 15.59;

    // Normalize score to 0-100 range
    return Math.min(Math.max(readabilityScore, 0), 100);
  } catch (error) {
    console.error('Readability analysis failed:', error);
    return 0;
  }
}

async function analyzeSentiment(text: string): Promise<number> {
  try {
    const flair = FlairService.getInstance();
    const result = await flair.analyze(text);

    if (!result.sentiment) {
      throw new Error('Sentiment analysis failed');
    }

    // Convert sentiment label and score to normalized value
    const { label, score } = result.sentiment;
    const sentimentValue = label === 'POSITIVE' ? score : -score;

    // Normalize to 0-100 range
    return Math.min(Math.max((sentimentValue + 1) * 50, 0), 100);
  } catch (error) {
    console.error('Sentiment analysis failed:', error);
    return 50; // Neutral sentiment as fallback
  }
}

async function analyzeComplexity(text: string): Promise<number> {
  try {
    const stanza = StanzaService.getInstance();
    const result = await stanza.analyze(text);

    // Calculate complexity based on multiple factors
    const avgTreeDepth =
      result.dependencies.reduce((sum, dep) => sum + dep.governor, 0) / result.dependencies.length;
    const uniquePosTags = new Set(result.tokens.map(t => t.pos)).size;
    const clauseCount = result.dependencies.filter(d => d.relation.includes('cl')).length;
    const sentenceCount = result.sentences.length;

    // Weighted complexity score
    const complexityScore =
      avgTreeDepth * 0.4 + uniquePosTags * 0.2 + (clauseCount / sentenceCount) * 0.4;

    // Normalize to 0-100 range
    return Math.min(Math.max(complexityScore * 10, 0), 100);
  } catch (error) {
    console.error('Complexity analysis failed:', error);
    return 0;
  }
}

async function analyzeThemes(text: string): Promise<string[]> {
  try {
    const ollama = OllamaService.getInstance();
    const result = await ollama.generate(
      `Analyze the following text and identify the main themes. Format the response as a JSON array of theme objects with 'name' and 'confidence' properties:\n\n${text}`,
      {
        temperature: 0.3,
        topP: 0.8,
      }
    );

    const themes = JSON.parse(result.text);
    return themes
      .filter((theme: { name: string; confidence: number }) => theme.confidence > 0.5)
      .map((theme: { name: string }) => theme.name)
      .slice(0, 10);
  } catch (error) {
    console.error('Theme analysis failed:', error);
    return [];
  }
}

async function analyzeEntities(text: string): Promise<string[]> {
  try {
    const flair = FlairService.getInstance();
    const result = await flair.analyze(text);

    if (!result.entities) {
      throw new Error('Entity extraction failed');
    }

    return result.entities
      .filter(entity => entity.confidence > 0.7)
      .sort((a, b) => b.confidence - a.confidence)
      .map(entity => entity.text)
      .slice(0, 20);
  } catch (error) {
    console.error('Entity analysis failed:', error);
    return [];
  }
}

async function analyzeKeywords(text: string): Promise<string[]> {
  try {
    const allenNLP = AllenNLPService.getInstance();
    const result = await allenNLP.analyze(text, {
      modelType: 'dependency',
    });

    if (!result.dependency) {
      throw new Error('Dependency parsing failed');
    }

    // Extract keywords based on dependency structure
    const keywords = result.dependency.words
      .map((word, index) => ({
        word,
        pos: result.dependency!.pos[index],
        isRoot: result.dependency!.predicted_dependencies[index] === 'root',
      }))
      .filter(({ pos }) => ['NOUN', 'VERB', 'ADJ'].includes(pos))
      .map(({ word }) => word);

    return Array.from(new Set(keywords)).slice(0, 15);
  } catch (error) {
    console.error('Keyword analysis failed:', error);
    return [];
  }
}

async function analyzeEmotions(text: string): Promise<{ type: string; score: number }[]> {
  try {
    const ollama = OllamaService.getInstance();
    const result = await ollama.generate(
      `Analyze the emotions in the following text. Format the response as a JSON array of emotion objects with 'name' and 'confidence' properties:\n\n${text}`,
      {
        temperature: 0.3,
        topP: 0.8,
      }
    );

    const emotions = JSON.parse(result.text);
    return emotions
      .map((emotion: { name: string; confidence: number }) => ({
        type: emotion.name,
        score: Math.min(Math.max(emotion.confidence * 100, 0), 100),
      }))
      .filter((emotion: { score: number }) => emotion.score > 10)
      .sort((a: { score: number }, b: { score: number }) => b.score - a.score)
      .slice(0, 5);
  } catch (error) {
    console.error('Emotion analysis failed:', error);
    return [];
  }
}

async function analyzeSegment(text: string): Promise<AnalysisResult> {
  try {
    // Run all analyses in parallel for the segment
    const [readability, sentiment, complexity, themes, entities, keywords, emotions] =
      await Promise.all([
        analyzeReadability(text),
        analyzeSentiment(text),
        analyzeComplexity(text),
        analyzeThemes(text),
        analyzeEntities(text),
        analyzeKeywords(text),
        analyzeEmotions(text),
      ]);

    return {
      readability,
      sentiment,
      complexity,
      themes,
      entities,
      keywords,
      emotions,
    };
  } catch (error) {
    console.error('Segment analysis failed:', error);
    return {};
  }
}

async function storeSegmentAnalyses(
  documentId: string,
  analyses: (SegmentAnalysis & { id: string })[]
): Promise<void> {
  try {
    // Store analyses in IndexedDB for persistence
    const db = await openDB('analysis-store', 1, {
      upgrade(db) {
        db.createObjectStore('segment-analyses', { keyPath: ['documentId', 'segmentId'] });
      },
    });

    // Store each segment analysis
    const tx = db.transaction('segment-analyses', 'readwrite');
    await Promise.all(
      analyses.map(analysis =>
        tx.store.put({
          documentId,
          segmentId: analysis.id,
          analysis,
          timestamp: Date.now(),
        })
      )
    );

    await tx.done;
  } catch (error) {
    console.error('Failed to store segment analyses:', error);
  }
}
