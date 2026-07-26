import roomService from '../../services/room.services.js';

export function handleCursorMove(io, socket) {
    return (data) => {
        if (!socket.roomId) return;

        const { x, y } = data;
        const room = roomService.getRoom(socket.roomId);
        if (room) {
            room.updateCursor(socket.id, x, y);
        }

        socket.to(socket.roomId).emit('cursor-move', {
            userId: socket.id,
            userName: socket.userName,
            userColor: socket.userColor,
            x,
            y
        });
    };
}
