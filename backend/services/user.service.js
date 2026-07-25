import { getRoom } from "./room.service.js";

// Add User
export const addUserToRoom = (roomId, user) => {

    const room = getRoom(roomId);

    if (!room) return false;

    room.users.set(user.socketId, user);

    return true;
};

// Remove User
export const removeUserFromRoom = (roomId, socketId) => {

    const room = getRoom(roomId);

    if (!room) return false;

    room.users.delete(socketId);

    return true;
};

// Get All Users
export const getUsersInRoom = (roomId) => {

    const room = getRoom(roomId);

    if (!room) return [];

    return [...room.users.values()];
};

// Get Single User
export const getUserBySocketId = (roomId, socketId) => {

    const room = getRoom(roomId);

    if (!room) return null;

    return room.users.get(socketId);
};