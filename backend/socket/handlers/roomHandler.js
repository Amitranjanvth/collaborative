import roomService from '../../services/room.services.js';

export function handleJoinRoom(io, socket) {
    return (data) => {
        const { roomId, roomName, userName, userColor, capacity, isHost } = data;

        if (isHost) {
            roomService.createRoom(roomId, roomName, capacity);
        }

        const room = roomService.getRoom(roomId);
        if (!room) {
            socket.emit('room-error', { message: 'ERROR: Room not found' });
            return;
        }

        if (room.isFull()) {
            socket.emit('room-error', { message: 'ERROR: Room is full' });
            return;
        }

        roomService.addUserToRoom(roomId, socket.id, userName, userColor);

        socket.join(roomId);
        socket.roomId = roomId;
        socket.userName = userName;
        socket.userColor = userColor;

        const users = roomService.getRoomUsers(roomId);
        socket.emit('users-list', { users });

        socket.to(roomId).emit('user-joined', {
            userId: socket.id,
            userName,
            userColor,
            users
        });

        if (room.drawingHistory.length > 0) {
            socket.emit('drawing-history', { history: room.drawingHistory });
        }

        console.log(`Room ${roomId} has ${room.getUserCount()} user(s)`);
    };
}
