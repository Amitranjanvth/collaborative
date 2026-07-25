import { Server } from "socket.io";

import roomSocket from "./sockets/room.socket.js";

const initializeSocket = (server) => {

    const io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN || "*",
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {

        console.log(`✅ Connected : ${socket.id}`);

        // Register Room Events
        roomSocket(io, socket);

        socket.on("disconnect", () => {
            console.log(`❌ Disconnected : ${socket.id}`);
        });

    });

};

export default initializeSocket;