import { config } from '../config/index.js';

/**
 * Represents a single collaborative canvas room: its users,
 * drawing history, and per-user redo stacks.
 */
export default class Room {
    constructor(roomId, roomName, capacity) {
        this.roomId = roomId;
        this.roomName = roomName;
        this.capacity = capacity;
        this.users = new Map();
        this.drawingHistory = [];
        this.userRedoStacks = new Map();
        this.createdAt = new Date();
    }

    isFull() {
        return this.users.size >= this.capacity;
    }

    isEmpty() {
        return this.users.size === 0;
    }

    getUserCount() {
        return this.users.size;
    }

    addUser(userId, userName, userColor) {
        if (this.isFull()) return false;
        this.users.set(userId, { id: userId, name: userName, color: userColor, x: 0, y: 0 });
        return true;
    }

    removeUser(userId) {
        const user = this.users.get(userId);
        this.users.delete(userId);
        return user || null;
    }

    getUsersList() {
        return Array.from(this.users.values());
    }

    updateCursor(userId, x, y) {
        const user = this.users.get(userId);
        if (user) {
            user.x = x;
            user.y = y;
        }
    }

    pushStroke(stroke) {
        this.drawingHistory.push(stroke);
        this.userRedoStacks.delete(stroke.userId);

        if (this.drawingHistory.length > config.maxHistoryPerRoom) {
            this.drawingHistory.shift();
        }
    }

    pushRedoGroup(userId, strokes) {
        if (!this.userRedoStacks.has(userId)) {
            this.userRedoStacks.set(userId, []);
        }
        this.userRedoStacks.get(userId).push({ strokes });
    }

    popRedoGroup(userId) {
        const stack = this.userRedoStacks.get(userId);
        if (stack && stack.length > 0) {
            return stack.pop();
        }
        return null;
    }

    clearCanvas() {
        this.drawingHistory = [];
        this.userRedoStacks = new Map();
    }
}
