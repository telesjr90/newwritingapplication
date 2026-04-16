import styles from '@/features/analysis/components/RealTimeAnalysis.module.scss';
import { logger } from '@/features/analysis/components/logging/config';
import { AnalysisResult } from '@/features/analysis/components/types/analysis';
import React, { useEffect, useState } from 'react';

interface RealTimeAnalysisProps {
  documentId: string;
  content: string;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}

/**
 * RealTimeAnalysis Component
 *
 * @component
 * @description Performs real-time analysis of document content with WebSocket connection
 */
export const RealTimeAnalysis: React.FC<RealTimeAnalysisProps> = ({
  documentId,
  content,
  onAnalysisComplete,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const analyzeContent = async () => {
      if (!content) {
        logger.info('Analysis skipped - empty content', {
          documentId,
          contentLength: 0,
        });
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        logger.info('Starting content analysis', {
          documentId,
          contentLength: content.length,
          timestamp: new Date().toISOString(),
        });

        // Simulate API call for analysis
        await new Promise(resolve => setTimeout(resolve, 1500));

        const result: AnalysisResult = {
          type: 'theme',
          timestamp: new Date().toISOString(),
          data: {
            themes: ['exploration', 'friendship', 'discovery'],
            confidence: 0.85,
          },
        };

        logger.info('Analysis completed successfully', {
          documentId,
          analysisType: result.type,
          confidence: result.data.confidence,
          themes: result.data.themes,
          duration: 1500, // In a real implementation, calculate actual duration
        });

        setAnalysisResult(result);
        onAnalysisComplete?.(result);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to analyze content';

        logger.error('Analysis failed', {
          documentId,
          error: errorMessage,
          contentLength: content.length,
          timestamp: new Date().toISOString(),
          stack: err instanceof Error ? err.stack : undefined,
        });

        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    // Log WebSocket connection status
    const logConnectionStatus = () => {
      logger.info('WebSocket connection status', {
        documentId,
        connected: !error,
        timestamp: new Date().toISOString(),
      });
    };

    // Set up connection status logging interval
    const intervalId = setInterval(logConnectionStatus, 30000); // Log every 30 seconds

    analyzeContent();

    // Cleanup
    return () => {
      clearInterval(intervalId);
      logger.info('Analysis component unmounted', {
        documentId,
        timestamp: new Date().toISOString(),
      });
    };
  }, [content, documentId, onAnalysisComplete]);

  if (error) {
    logger.warn('Rendering error state', {
      documentId,
      error,
      timestamp: new Date().toISOString(),
    });
    return <div className={styles.error}>{error}</div>;
  }

  if (isLoading) {
    logger.debug('Rendering loading state', {
      documentId,
      timestamp: new Date().toISOString(),
    });
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <span className={styles.loadingText}>Analyzing content...</span>
      </div>
    );
  }

  if (analysisResult) {
    logger.debug('Rendering success state', {
      documentId,
      timestamp: new Date().toISOString(),
    });
    return (
      <div className={styles.container}>
        <span className={styles.successText}>Analysis complete</span>
      </div>
    );
  }

  return null;
};
