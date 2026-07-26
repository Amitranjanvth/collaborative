import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import routes from './routes/index.js';
import { config } from './config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, '..', 'public');

export function createApp() {
    const app = express();

    app.use(cors({ origin: config.corsOrigin }));
    app.use(express.json());
    app.use(express.static(publicDir));

    app.use(routes);

    return app;
}
