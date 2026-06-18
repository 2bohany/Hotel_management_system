/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { initDb } from './server/db/connection';
import { seedIfEmpty } from './server/db/seed';
import apiRoutes from './server/routes';

const app = express();
const PORT = Number(process.env.HMS_PORT) || 3000;
const DATA_DIR = process.env.HMS_DATA_DIR || path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'hms.db');

initDb(DB_FILE);
seedIfEmpty();

app.use(express.json());
app.use('/api/hms', apiRoutes);

// Serve static Vite bundle in production, raw Vite in dev
async function run() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.env.HMS_APP_ROOT || process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  return new Promise<void>((resolve) => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`HMS Server booting at http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
      resolve();
    });
  });
}

run().catch(err => {
  console.error("Error launching Express HMS app:", err);
});
