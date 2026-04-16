import { AnalysisEngine, AnalysisParams, AnalysisResult } from '../../types';

export class BeliefAnalysisEngine implements AnalysisEngine {
  private worker: Worker | null = null;

  async analyze(params: AnalysisParams): Promise<AnalysisResult> {
    if (this.worker) {
      this.worker.terminate();
    }

    this.worker = new Worker(new URL('./belief.worker.ts', import.meta.url));

    return new Promise((resolve, reject) => {
      if (!this.worker) {
        return reject(new Error('Worker not initialized'));
      }

      this.worker.onmessage = e => {
        resolve(e.data as AnalysisResult);
        this.worker?.terminate();
        this.worker = null;
      };

      this.worker.onerror = e => {
        reject(e.error);
        this.worker?.terminate();
        this.worker = null;
      };

      this.worker.postMessage(params);
    });
  }

  cancel(): void {
    this.worker?.terminate();
    this.worker = null;
  }
}
