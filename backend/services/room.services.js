import Room from '../models/room.model.js';

/**
 * Owns the in-memory collection of rooms and exposes
 * a small API for creating/joining/leaving rooms.
 */
class RoomService {
    constructor() {
        this.rooms = new Map();
    }

    createRoom(roomId, roomName, capacity) {
        if (!this.rooms.has(roomId)) {
            this.rooms.set(roomId, new Room(roomId, roomName, capacity));
            console.log(`Room created: ${roomName} (${roomId})`);
        }
        return this.rooms.get(roomId);
    }

    getRoom(roomId) {
        return this.rooms.get(roomId);
    }

    roomExists(roomId) {
        return this.rooms.has(roomId);
    }

    addUserToRoom(roomId, userId, userName, userColor) {
        const room = this.getRoom(roomId);
        if (!room) return false;

        const added = room.addUser(userId, userName, userColor);
        if (added) {
            console.log(`${userName} joined room ${roomId} (${room.getUserCount()}/${room.capacity})`);
        }
        return added;
    }

    removeUserFromRoom(roomId, userId) {
        const room = this.getRoom(roomId);
        if (!room) return null;

        const user = room.removeUser(userId);
        if (user) {
            console.log(`${user.name} left room ${roomId}`);
        }

        if (room.isEmpty()) {
            this.rooms.delete(roomId);
            console.log(`Room deleted: ${roomId}`);
        }

        return user;
    }

    getRoomUsers(roomId) {
        const room = this.getRoom(roomId);
        return room ? room.getUsersList() : [];
    }

    getStats() {
        return {
            totalRooms: this.rooms.size,
            totalUsers: Array.from(this.rooms.values()).reduce((sum, room) => sum + room.getUserCount(), 0),
            rooms: Array.from(this.rooms.values()).map((room) => ({
                roomId: room.roomId,
                roomName: room.roomName,
                users: room.getUserCount(),
                capacity: room.capacity
            }))
        };
    }
}

// Shared singleton — one instance for the whole app.
export default new RoomService();
