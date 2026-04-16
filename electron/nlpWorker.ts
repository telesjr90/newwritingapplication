import * as path from 'path';
import { Worker } from 'worker_threads';
import { Character } from '../src/types/character';
import { ThroughlineAnalysis } from '../src/types/throughline';

interface NLPWorkerMessage {
  type: 'analyzeCharacter' | 'analyzeRelationships' | 'analyzeThroughlines';
  data: any;
}

interface CharacterAnalysisData {
  name: string;
  context: string;
  existingCharacters: Character[];
}

interface RelationshipAnalysisData {
  characterId: string;
  context: string;
  existingCharacters: Character[];
}

export function setupNlpWorker() {
  let worker: Worker | null = null;

  function getWorker() {
    if (!worker) {
      worker = new Worker(path.join(__dirname, 'nlpWorker.js'));

      worker.on('error', error => {
        console.error('NLP Worker error:', error);
        worker = null;
      });

      worker.on('exit', code => {
        console.log(`NLP Worker exited with code ${code}`);
        worker = null;
      });
    }
    return worker;
  }

  return {
    async analyzeCharacter(data: CharacterAnalysisData) {
      const worker = getWorker();
      return new Promise((resolve, reject) => {
        const message: NLPWorkerMessage = {
          type: 'analyzeCharacter',
          data,
        };
        worker.postMessage(message);
        worker.once('message', result => {
          if (result.error) {
            reject(new Error(result.error));
          } else {
            resolve(result);
          }
        });
      });
    },

    async analyzeRelationships(data: RelationshipAnalysisData) {
      const worker = getWorker();
      return new Promise((resolve, reject) => {
        const message: NLPWorkerMessage = {
          type: 'analyzeRelationships',
          data,
        };
        worker.postMessage(message);
        worker.once('message', result => {
          if (result.error) {
            reject(new Error(result.error));
          } else {
            resolve(result);
          }
        });
      });
    },

    async analyzeThroughlines(context: string): Promise<ThroughlineAnalysis> {
      const worker = getWorker();
      return new Promise((resolve, reject) => {
        const message: NLPWorkerMessage = {
          type: 'analyzeThroughlines',
          data: { context },
        };
        worker.postMessage(message);
        worker.once('message', result => {
          if (result.error) {
            reject(new Error(result.error));
          } else {
            resolve(result);
          }
        });
      });
    },
  };
}
