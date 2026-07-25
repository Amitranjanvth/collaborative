import rooms from "../managers/roomManager.js";

// Create a new room
export const createRoom = (roomId, roomData = {}) => {

    if (rooms.has(roomId)) {
        return rooms.get(roomId);
    }

    const room = {
        roomId,
        users: new Map(),
        drawingHistory: [],
        redoStack: [],
        createdAt: new Date(),
        ...roomData
    };

    rooms.set(roomId, room);

    return room;
};

// Get room
export const getRoom = (roomId) => {
    return rooms.get(roomId);
};

// Delete room
export const deleteRoom = (roomId) => {
    rooms.delete(roomId);
};

// Check room exists
export const roomExists = (roomId) => {
    return rooms.has(roomId);
};

// Get all rooms
export const getAllRooms = () => {
    return rooms;
};