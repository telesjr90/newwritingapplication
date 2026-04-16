import type { HealthCheckResult, PipelineConfig } from '@/services/nlp/workers/initialization/PipelineInitializer';

// Worker context type
const ctx: Worker = self as any;

// Service initialization states
const servicesInitialized = {
  stanza: false,
  flair: false,
  allenNLP: false,
  ollama: false
};

// Initialize Stanza
async function initializeStanza(modelPath?: string): Promise<void> {
  try {
    // Connect to Python backend Stanza service
    const response = await fetch('http://localhost:8000/nlp/stanza/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelPath })
    });

    if (!response.ok) {
      throw new Error(`Stanza initialization failed: ${response.statusText}`);
    }

    servicesInitialized.stanza = true;
    postServiceStatus('stanza', {
      status: 'ready',
      message: 'Stanza initialized successfully',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Stanza initialization error:', error);
    postServiceStatus('stanza', {
      status: 'error',
      message: error.message,
      timestamp: Date.now()
    });
  }
}

// Initialize Flair
async function initializeFlair(modelPath?: string): Promise<void> {
  try {
    const response = await fetch('http://localhost:8000/nlp/flair/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelPath })
    });

    if (!response.ok) {
      throw new Error(`Flair initialization failed: ${response.statusText}`);
    }

    servicesInitialized.flair = true;
    postServiceStatus('flair', {
      status: 'ready',
      message: 'Flair initialized successfully',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Flair initialization error:', error);
    postServiceStatus('flair', {
      status: 'error',
      message: error.message,
      timestamp: Date.now()
    });
  }
}

// Initialize AllenNLP
async function initializeAllenNLP(modelPath?: string): Promise<void> {
  try {
    const response = await fetch('http://localhost:8000/nlp/allennlp/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelPath })
    });

    if (!response.ok) {
      throw new Error(`AllenNLP initialization failed: ${response.statusText}`);
    }

    servicesInitialized.allenNLP = true;
    postServiceStatus('allenNLP', {
      status: 'ready',
      message: 'AllenNLP initialized successfully',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('AllenNLP initialization error:', error);
    postServiceStatus('allenNLP', {
      status: 'error',
      message: error.message,
      timestamp: Date.now()
    });
  }
}

// Initialize Ollama
async function initializeOllama(modelPath?: string): Promise<void> {
  try {
    const response = await fetch('http://localhost:8000/nlp/ollama/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelPath })
    });

    if (!response.ok) {
      throw new Error(`Ollama initialization failed: ${response.statusText}`);
    }

    servicesInitialized.ollama = true;
    postServiceStatus('ollama', {
      status: 'ready',
      message: 'Ollama initialized successfully',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Ollama initialization error:', error);
    postServiceStatus('ollama', {
      status: 'error',
      message: error.message,
      timestamp: Date.now()
    });
  }
}

// Post service status update
function postServiceStatus(service: string, status: HealthCheckResult): void {
  ctx.postMessage({
    type: 'SERVICE_STATUS',
    data: { service, status }
  });
}

// Handle initialization message
async function handleInitialize(config: PipelineConfig): Promise<void> {
  try {
    const initPromises: Promise<void>[] = [];

    if (config.useStanza) {
      postServiceStatus('stanza', {
        status: 'initializing',
        message: 'Initializing Stanza...',
        timestamp: Date.now()
      });
      initPromises.push(initializeStanza(config.modelPaths?.stanza));
    }

    if (config.useFlair) {
      postServiceStatus('flair', {
        status: 'initializing',
        message: 'Initializing Flair...',
        timestamp: Date.now()
      });
      initPromises.push(initializeFlair(config.modelPaths?.flair));
    }

    if (config.useAllenNLP) {
      postServiceStatus('allenNLP', {
        status: 'initializing',
        message: 'Initializing AllenNLP...',
        timestamp: Date.now()
      });
      initPromises.push(initializeAllenNLP(config.modelPaths?.allenNLP));
    }

    if (config.useOllama) {
      postServiceStatus('ollama', {
        status: 'initializing',
        message: 'Initializing Ollama...',
        timestamp: Date.now()
      });
      initPromises.push(initializeOllama(config.modelPaths?.ollama));
    }

    // Wait for all services to initialize
    await Promise.all(initPromises);

    // Check if all required services are initialized
    const allInitialized = Object.entries(servicesInitialized)
      .filter(([service]) => config[`use${service.charAt(0).toUpperCase()}${service.slice(1)}`])
      .every(([, initialized]) => initialized);

    if (allInitialized) {
      ctx.postMessage({ type: 'INITIALIZATION_COMPLETE' });
    } else {
      throw new Error('Some services failed to initialize');
    }
  } catch (error) {
    console.error('Pipeline initialization error:', error);
    ctx.postMessage({
      type: 'INITIALIZATION_ERROR',
      data: { error: error.message }
    });
  }
}

// Worker message handler
ctx.addEventListener('message', (event: MessageEvent) => {
  const { type, config } = event.data;

  switch (type) {
    case 'INITIALIZE':
      handleInitialize(config);
      break;
    default:
      console.warn('Unknown message type:', type);
  }
});
