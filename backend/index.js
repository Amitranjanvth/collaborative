import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './app.js';
import { registerSocketHandlers } from './socket/index.js';
import { config } from './config/index.js';



const app = createApp();
const server = http.createServer(app);

const io = new SocketIOServer(server, {
    cors: {
        origin: config.corsOrigin,
        methods: ['GET', 'POST']
    }
});

registerSocketHandlers(io);

server.listen(config.port, () => {
    console.log(`
   Collaborative Canvas Server
Server running on port ${config.port}
Stats: http://localhost:${config.port}/stats
    `);
});

process.on('SIGTERM', () => {
    console.log('Shutting down...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

export default server;
