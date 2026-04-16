import express from 'express';
import { register } from 'prom-client';
import { collectDefaultMetrics } from 'prom-client';

const app = express();
const port = process.env.PORT || 8080;

// Enable collection of default metrics
collectDefaultMetrics();

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err);
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});

app.listen(port, () => {
  console.log(`API server listening on port ${port}`);
}); 