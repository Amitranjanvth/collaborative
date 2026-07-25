import { createRoom, getRoom } from "../services/room.service.js";

const roomSocket = (io, socket) => {

    socket.on("create-room", ({ roomId }) => {

        createRoom(roomId);

        socket.join(roomId);

        socket.emit("room-created", {
            success: true,
            roomId
        });

        console.log(`Room Created : ${roomId}`);

    });


    socket.on("join-room", ({ roomId }) => {

        const room = getRoom(roomId);

        if (!room) {

            socket.emit("room-error", {
                success: false,
                message: "Room not found"
            });

            return;
        }

        socket.join(roomId);

        socket.emit("room-joined", {
            success: true,
            roomId
        });

        console.log(`${socket.id} joined ${roomId}`);

    });

};

export default roomSocket;