import roomService from '../../services/room.services.js';

export function handleDisconnect(io, socket) {
    return () => {
        if (socket.roomId) {
            roomService.removeUserFromRoom(socket.roomId, socket.id);

            const users = roomService.getRoomUsers(socket.roomId);
            io.to(socket.roomId).emit('user-left', { userId: socket.id, users });
        }

        console.log(`User disconnected: ${socket.id}`);
    };
}

export function handlePing(socket) {
    return () => {
        socket.emit('pong');
    };
}
