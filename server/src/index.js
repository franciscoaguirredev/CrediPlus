import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { PORT, CLIENT_ORIGIN } from './config/env.js';
import './config/database.js';                     // inicializa el Singleton
import { registerListeners } from './patterns/observer/index.js';
import apiRoutes from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

registerListeners();

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'crediplus' }));
app.use('/api', apiRoutes);

// Servir el build del cliente cuando exista (modo produccion / monolito)
const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
        res.sendFile(path.join(clientDist, 'index.html'));
    });
}

// Manejo central de errores
app.use((err, _req, res, _next) => {
    console.error('[error]', err);
    res.status(err.status || 500).json({ error: err.message || 'Error interno' });
});

app.listen(PORT, () => {
    console.log(`[crediplus-server] escuchando en http://localhost:${PORT}`);
});
