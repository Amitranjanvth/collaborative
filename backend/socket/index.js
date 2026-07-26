import { handleJoinRoom } from './handlers/roomHandlers.js';
import {
    handleDraw,
    handleDrawLine,
    handleClearCanvas,
    handleUndo,
    handleRedo
} from './handlers/drawingHandlers.js';
import { handleCursorMove } from './handlers/cursorHandlers.js';
import { handleDisconnect, handlePing } from './handlers/connectionHandlers.js';

/**
 * Attaches all socket.io event listeners for each new connection.
 * To add a new real-time feature: create a handler function under
 * ./handlers, import it here, and register it below.
 */
export function registerSocketHandlers(io) {
    io.on('connection', (socket) => {
        console.log(`New connection: ${socket.id}`);

        socket.on('join-room', handleJoinRoom(io, socket));
        socket.on('draw', handleDraw(io, socket));
        socket.on('draw-line', handleDrawLine(io, socket));
        socket.on('clear-canvas', handleClearCanvas(io, socket));
        socket.on('cursor-move', handleCursorMove(io, socket));
        socket.on('undo', handleUndo(io, socket));
        socket.on('redo', handleRedo(io, socket));
        socket.on('disconnect', handleDisconnect(io, socket));
        socket.on('ping', handlePing(socket));
    });
}
