import { logging } from '../../../services/logging';

class MonitoringService {
  logEvent(event: string, data?: Record<string, unknown>) {
    logging.info(event, data);
  }

  logError(error: Error, context?: Record<string, unknown>) {
    logging.error(error.message, {
      ...context,
      stack: error.stack,
    });
  }
}

export const monitoring = new MonitoringService();
