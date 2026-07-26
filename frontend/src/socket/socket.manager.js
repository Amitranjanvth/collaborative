import { io } from "socket.io-client";

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;
const CONNECT_TIMEOUT_MS = 20000;

class SocketManager {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.callbacks = {};
        this.connectPromise = null;
    }

    connect(url) {
        // Already connected
        if (this.socket?.connected) {
            return Promise.resolve();
        }

        // Connection already in progress
        if (this.connectPromise) {
            return this.connectPromise;
        }

        // Cleanup old socket
        if (this.socket) {
            this.socket.removeAllListeners();
            this.socket.disconnect();
            this.socket = null;
        }

        this.connectPromise = new Promise((resolve, reject) => {
            const timeoutId = setTimeout(() => {
                this.connectPromise = null;
                reject(new Error("Socket connection timeout"));
            }, CONNECT_TIMEOUT_MS);

            this.socket = io(url, {
                transports: ["websocket", "polling"],
                reconnection: true,
                reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
                reconnectionDelay: RECONNECT_DELAY,
                reconnectionDelayMax: 5000,
                timeout: CONNECT_TIMEOUT_MS,
                autoConnect: true,
            });

            this.socket.once("connect", () => {
                console.log("✅ Connected:", this.socket.id);

                clearTimeout(timeoutId);
                this.isConnected = true;
                this.connectPromise = null;

                this._registerServerListeners();

                this._emitLocal("connected");
                resolve();
            });

            this.socket.once("connect_error", (error) => {
                console.error("❌ Connect Error:", error);

                clearTimeout(timeoutId);
                this.connectPromise = null;

                reject(error);
            });
        });

        return this.connectPromise;
    }

    _registerServerListeners() {
        if (!this.socket) return;

        const socket = this.socket;

        socket.on("disconnect", (reason) => {
            console.log("🔌 Disconnected:", reason);

            this.isConnected = false;
            this._emitLocal("disconnected", reason);
        });

        socket.on("reconnect_attempt", () =>
            this._emitLocal("reconnect-attempt")
        );

        socket.on("reconnect_failed", () =>
            this._emitLocal("reconnect-failed")
        );

        socket.on("users-list", (data) =>
            this._emitLocal("users-list", data)
        );

        socket.on("user-joined", (data) =>
            this._emitLocal("user-joined", data)
        );

        socket.on("user-left", (data) =>
            this._emitLocal("user-left", data)
        );

        socket.on("room-error", (data) =>
            this._emitLocal("room-error", data)
        );

        socket.on("draw", (data) =>
            this._emitLocal("remote-draw", data)
        );

        socket.on("draw-line", (data) =>
            this._emitLocal("remote-draw-line", data)
        );

        socket.on("clear-canvas", () =>
            this._emitLocal("remote-clear-canvas")
        );

        socket.on("drawing-history", (data) =>
            this._emitLocal("drawing-history", data)
        );

        socket.on("full-history-update", (data) =>
            this._emitLocal("full-history-update", data)
        );

        socket.on("cursor-move", (data) =>
            this._emitLocal("remote-cursor-move", data)
        );

        socket.on("pong", () =>
            this._emitLocal("pong")
        );
    }

    joinRoom(data) {
        this.socket?.emit("join-room", data);
    }

    sendDraw(data) {
        this.socket?.emit("draw", data);
    }

    sendDrawLine(data) {
        this.socket?.emit("draw-line", data);
    }

    clearCanvas() {
        this.socket?.emit("clear-canvas");
    }

    sendCursorMove(x, y) {
        this.socket?.emit("cursor-move", { x, y });
    }

    sendUndo() {
        this.socket?.emit("undo");
    }

    sendRedo() {
        this.socket?.emit("redo");
    }

    ping() {
        this.socket?.emit("ping");
    }

    on(event, callback) {
        if (!this.callbacks[event]) {
            this.callbacks[event] = [];
        }

        this.callbacks[event].push(callback);

        return () => this.off(event, callback);
    }

    off(event, callback) {
        if (!this.callbacks[event]) return;

        this.callbacks[event] = this.callbacks[event].filter(
            (fn) => fn !== callback
        );
    }

    _emitLocal(event, data) {
        (this.callbacks[event] || []).forEach((cb) => {
            try {
                cb(data);
            } catch (err) {
                console.error(err);
            }
        });
    }

    isSocketConnected() {
        return this.isConnected && !!this.socket?.connected;
    }

    disconnect() {
        if (!this.socket) return;

        console.log("🔌 Disconnect");

        this.socket.removeAllListeners();
        this.socket.disconnect();
        this.socket = null;
        this.isConnected = false;
        this.connectPromise = null;
    }
}

const socketManager = new SocketManager();

export default socketManager;