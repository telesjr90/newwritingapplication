import { v4 as uuidv4 } from 'uuid';
import { logging } from '../../../services/logging';

interface Span {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  error?: Error;
}

class TracingService {
  private spans: Map<string, Span> = new Map();

  startSpan(name: string): string {
    const spanId = uuidv4();
    this.spans.set(spanId, {
      id: spanId,
      name,
      startTime: performance.now(),
    });
    return spanId;
  }

  endSpan(spanId: string, error?: Error) {
    const span = this.spans.get(spanId);
    if (!span) {
      logging.warn(`Attempted to end non-existent span: ${spanId}`);
      return;
    }

    span.endTime = performance.now();
    span.error = error;

    if (error) {
      logging.error(`Span ${span.name} failed`, {
        spanId,
        duration: span.endTime - span.startTime,
        error: error.message,
        stack: error.stack,
      });
    } else {
      logging.debug(`Span ${span.name} completed`, {
        spanId,
        duration: span.endTime - span.startTime,
      });
    }
  }

  getSpan(spanId: string): Span | undefined {
    return this.spans.get(spanId);
  }

  clearSpans() {
    this.spans.clear();
  }
}

export const tracing = new TracingService();
