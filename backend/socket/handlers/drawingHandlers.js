import drawingService from '../../services/drawingServices.js';
import roomService from '../../services/room.services.js';

export function handleDraw(io, socket) {
    return (data) => {
        if (!socket.roomId) return;

        const { fromX, fromY, toX, toY, color, width, tool, strokeId } = data;

        if (tool === 'brush' || tool === 'eraser') {
            drawingService.addStroke(socket.roomId, {
                fromX, fromY, toX, toY, color, width, tool,
                userId: socket.id,
                strokeId: strokeId || null,
                timestamp: Date.now()
            });
        }

        socket.to(socket.roomId).emit('draw', {
            userId: socket.id,
            userName: socket.userName,
            fromX, fromY, toX, toY, color, width, tool, strokeId
        });
    };
}

export function handleDrawLine(io, socket) {
    return (data) => {
        if (!socket.roomId) return;

        drawingService.addStroke(socket.roomId, {
            ...data,
            userId: socket.id,
            strokeId: data.strokeId || null,
            timestamp: Date.now()
        });

        socket.to(socket.roomId).emit('draw-line', {
            userId: socket.id,
            userName: socket.userName,
            ...data
        });
    };
}

export function handleClearCanvas(io, socket) {
    return () => {
        if (!socket.roomId) return;

        drawingService.clearCanvas(socket.roomId);
        console.log(`Room ${socket.roomId} canvas cleared by ${socket.id}`);

        const room = roomService.getRoom(socket.roomId);
        io.to(socket.roomId).emit('full-history-update', { history: room ? room.drawingHistory : [] });
    };
}

export function handleUndo(io, socket) {
    return () => {
        if (!socket.roomId) return;

        const updatedHistory = drawingService.undo(socket.roomId, socket.id);
        if (updatedHistory) {
            io.to(socket.roomId).emit('full-history-update', { history: updatedHistory });
        }
    };
}

export function handleRedo(io, socket) {
    return () => {
        if (!socket.roomId) return;

        const updatedHistory = drawingService.redo(socket.roomId, socket.id);
        if (updatedHistory) {
            io.to(socket.roomId).emit('full-history-update', { history: updatedHistory });
        }
    };
}
