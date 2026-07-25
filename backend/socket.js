import { Server } from "socket.io";

const initializeSocket = (server) => {

    const io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN || "*",
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {

        console.log(`✅ User Connected: ${socket.id}`);

        socket.on("disconnect", () => {
            console.log(`❌ User Disconnected: ${socket.id}`);
        });

    });

    return io;
};

export default initializeSocket;