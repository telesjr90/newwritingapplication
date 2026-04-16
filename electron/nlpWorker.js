const { parentPort } = require('worker_threads');
const { spawn } = require('child_process');
const path = require('path');

let pythonProcess = null;
let restartAttempts = 0;
const MAX_RESTART_ATTEMPTS = 3;
const RESTART_DELAY = 1000; // 1 second

function startPythonProcess() {
  if (pythonProcess) return true;
  if (restartAttempts >= MAX_RESTART_ATTEMPTS) {
    console.error('Max restart attempts reached');
    return false;
  }

  try {
    const pythonPath = path.join(
      __dirname,
      '../nlp_backend/venv/Scripts/python'
    );
    const scriptPath = path.join(__dirname, '../nlp_backend/main.py');

    pythonProcess = spawn(pythonPath, [scriptPath, '--worker'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    pythonProcess.stderr.on('data', data => {
      console.error(`Python Error: ${data}`);
    });

    pythonProcess.on('close', code => {
      console.log(`Python process exited with code ${code}`);
      pythonProcess = null;

      // Attempt restart after delay
      setTimeout(() => {
        restartAttempts++;
        startPythonProcess();
      }, RESTART_DELAY);
    });

    // Reset restart attempts on successful start
    restartAttempts = 0;
    return true;
  } catch (error) {
    console.error('Failed to start Python process:', error);
    return false;
  }
}

function sendRequest(endpoint, data) {
  return new Promise((resolve, reject) => {
    if (!startPythonProcess()) {
      reject(new Error('Failed to start Python process'));
      return;
    }

    let response = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', data => {
      response += data.toString();
    });

    pythonProcess.stderr.on('data', data => {
      errorOutput += data.toString();
    });

    pythonProcess.stdin.write(
      JSON.stringify({
        endpoint,
        data,
      }) + '\n'
    );

    const timeout = setTimeout(() => {
      reject(new Error('Request timed out'));
      cleanup();
    }, 30000); // 30 second timeout

    function cleanup() {
      clearTimeout(timeout);
      pythonProcess.stdout.removeAllListeners('data');
      pythonProcess.stderr.removeAllListeners('data');
    }

    pythonProcess.stdout.once('data', () => {
      try {
        cleanup();
        const result = JSON.parse(response);
        if (!result.success) {
          reject(new Error(result.error || 'Unknown error'));
        } else {
          resolve(result.data);
        }
      } catch (error) {
        reject(
          new Error(
            `Invalid response: ${error.message}\nError output: ${errorOutput}`
          )
        );
      }
    });
  });
}

parentPort.on('message', async message => {
  try {
    let result;
    switch (message.type) {
      case 'analyzeCharacter':
        result = await sendRequest('/api/nlp/analyze-character', message.data);
        break;
      case 'analyzeRelationships':
        result = await sendRequest(
          '/api/nlp/analyze-relationships',
          message.data
        );
        break;
      case 'analyzeThroughlines':
        result = await sendRequest(
          '/api/nlp/analyze-throughlines',
          message.data
        );
        break;
      default:
        throw new Error(`Unknown message type: ${message.type}`);
    }
    parentPort.postMessage(result);
  } catch (error) {
    parentPort.postMessage({ error: error.message });
  }
});

process.on('exit', () => {
  if (pythonProcess) {
    pythonProcess.kill();
  }
});
