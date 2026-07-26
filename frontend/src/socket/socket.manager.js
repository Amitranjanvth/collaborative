import { io } from 'socket.io-client';

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;
const CONNECT_TIMEOUT_MS = 20000;

/**
 * Thin wrapper around a socket.io-client connection.
 *
 * - Exposes emit helpers that match the backend's event names exactly
 *   (join-room, draw, draw-line, clear-canvas, cursor-move, undo, redo, ping).
 * - Re-emits every server event through a local pub/sub (`on`/`off`) so
 *   React hooks/components can subscribe without touching socket.io directly.
 *
 * This is a drop-in replacement for the old public/websocket.js, minus the
 * dynamic <script> loading (socket.io-client is now an npm dependency).
 */
class SocketManager {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.callbacks = {};
    }

    /**
     * @param {string} url
     * @returns {Promise<void>} resolves once the socket has connected
     */
    connect(url) {
        return new Promise((resolve, reject) => {
            if (this.socket) {
                try {
                    this.socket.disconnect();
                } catch (_err) {
                    // ignore
                }
            }

            const timeoutId = setTimeout(() => {
                reject(new Error('Socket connection timeout'));
            }, CONNECT_TIMEOUT_MS);

            this.socket = io(url, {
                transports: ['websocket', 'polling'],
                reconnection: true,
                reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
                reconnectionDelay: RECONNECT_DELAY,
                reconnectionDelayMax: 5000,
                autoConnect: true
            });

            this.socket.on('connect', () => {
                this.isConnected = true;
                clearTimeout(timeoutId);
                this._emitLocal('connected');
                resolve();
            });

            this.socket.on('connect_error', (error) => {
                if (!this.isConnected) {
                    clearTimeout(timeoutId);
                    reject(error);
                }
            });

            this._registerServerListeners();
        });
    }

    _registerServerListeners() {
        const socket = this.socket;

        socket.on('disconnect', (reason) => {
            this.isConnected = false;
            this._emitLocal('disconnected', reason);
        });

        socket.on('reconnect_attempt', () => this._emitLocal('reconnect-attempt'));
        socket.on('reconnect_failed', () => this._emitLocal('reconnect-failed'));

        // Room / presence events
        socket.on('users-list', (data) => this._emitLocal('users-list', data));
        socket.on('user-joined', (data) => this._emitLocal('user-joined', data));
        socket.on('user-left', (data) => this._emitLocal('user-left', data));
        socket.on('room-error', (data) => this._emitLocal('room-error', data));

        // Drawing events
        socket.on('draw', (data) => this._emitLocal('remote-draw', data));
        socket.on('draw-line', (data) => this._emitLocal('remote-draw-line', data));
        socket.on('clear-canvas', () => this._emitLocal('remote-clear-canvas'));
        socket.on('drawing-history', (data) => this._emitLocal('drawing-history', data));
        socket.on('full-history-update', (data) => this._emitLocal('full-history-update', data));

        // Cursor events
        socket.on('cursor-move', (data) => this._emitLocal('remote-cursor-move', data));

        socket.on('pong', () => this._emitLocal('pong'));
    }

    // ---- outgoing emitters ----
    joinRoom(data) {
        this.socket?.emit('join-room', data);
    }

    sendDraw(data) {
        this.socket?.emit('draw', data);
    }

    sendDrawLine(data) {
        this.socket?.emit('draw-line', data);
    }

    clearCanvas() {
        this.socket?.emit('clear-canvas');
    }

    sendCursorMove(x, y) {
        this.socket?.emit('cursor-move', { x, y });
    }

    sendUndo() {
        this.socket?.emit('undo');
    }

    sendRedo() {
        this.socket?.emit('redo');
    }

    ping() {
        this.socket?.emit('ping');
    }

    // ---- local pub/sub ----
    on(event, callback) {
        if (!this.callbacks[event]) this.callbacks[event] = [];
        this.callbacks[event].push(callback);
        return () => this.off(event, callback);
    }

    off(event, callback) {
        if (!this.callbacks[event]) return;
        this.callbacks[event] = this.callbacks[event].filter((fn) => fn !== callback);
    }

    _emitLocal(event, data) {
        (this.callbacks[event] || []).forEach((cb) => {
            try {
                cb(data);
            } catch (err) {
                console.error(`Callback error for "${event}":`, err);
            }
        });
    }

    isSocketConnected() {
        return this.isConnected && !!this.socket?.connected;
    }

    disconnect() {
        try {
            this.socket?.disconnect();
        } catch (_err) {
            // ignore
        }
    }
}

// One shared instance for the whole app (mirrors the old global `wsManager`).
const socketManager = new SocketManager();
export default socketManager;
