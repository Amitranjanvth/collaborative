const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ROOM_ID_LENGTH = 6;

export function generateRoomId() {
    let roomId = '';
    for (let i = 0; i < ROOM_ID_LENGTH; i++) {
        roomId += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    }
    return roomId;
}
