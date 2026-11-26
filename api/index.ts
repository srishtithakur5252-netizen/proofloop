import { createApp } from '../server/src/app.js';
import { config } from '../server/src/config.js';
import { initializeDatabase } from '../server/src/database/db.js';

const db = initializeDatabase(config.databasePath);
const app = createApp(db);

export default app;
