import { createApp } from './app.js';
import { config, isGeminiConfigured } from './config.js';
import { initializeDatabase } from './database/db.js';
import { logInfo } from './utils/logger.js';

const db = initializeDatabase(config.databasePath);
const app = createApp(db);

app.listen(config.port, () => {
  logInfo(`ProofLoop API listening on http://localhost:${config.port}`, {
    aiMode: isGeminiConfigured() ? 'live' : 'demo',
  });
});
