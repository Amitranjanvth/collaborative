import roomService from './room.services.js';

/**
 * Handles everything related to a room's drawing history:
 * adding strokes, clearing the canvas, and per-user undo/redo.
 */
class DrawingService {
    addStroke(roomId, stroke) {
        const room = roomService.getRoom(roomId);
        if (!room) return;
        room.pushStroke(stroke);
    }

    clearCanvas(roomId) {
        const room = roomService.getRoom(roomId);
        if (!room) return;
        room.clearCanvas();
    }

    /**
     * Removes the last stroke group drawn by `userId` in `roomId`
     * and pushes it onto that user's redo stack.
     * Returns the updated history, or null if nothing was undone.
     */
    undo(roomId, userId) {
        const room = roomService.getRoom(roomId);
        if (!room) return null;

        const targetStrokeId = this.#findLastStrokeIdForUser(room, userId);

        // Legacy strokes without a strokeId: undo one at a time.
        if (targetStrokeId === null) {
            const index = room.drawingHistory.findLastIndex((s) => s.userId === userId);
            if (index === -1) return null;

            const removed = room.drawingHistory.splice(index, 1)[0];
            room.pushRedoGroup(userId, [removed]);
            return room.drawingHistory;
        }

        const removedGroup = [];
        for (let i = room.drawingHistory.length - 1; i >= 0; i--) {
            const stroke = room.drawingHistory[i];
            if (stroke.userId === userId && stroke.strokeId === targetStrokeId) {
                removedGroup.unshift(room.drawingHistory.splice(i, 1)[0]);
            }
        }

        if (removedGroup.length === 0) return null;

        room.pushRedoGroup(userId, removedGroup);
        return room.drawingHistory;
    }

    /**
     * Restores the most recently undone stroke group for `userId`.
     * Returns the updated history, or null if there was nothing to redo.
     */
    redo(roomId, userId) {
        const room = roomService.getRoom(roomId);
        if (!room) return null;

        const group = room.popRedoGroup(userId);
        if (!group || !Array.isArray(group.strokes) || group.strokes.length === 0) {
            return null;
        }

        group.strokes.forEach((stroke) => room.drawingHistory.push(stroke));
        return room.drawingHistory;
    }

    #findLastStrokeIdForUser(room, userId) {
        for (let i = room.drawingHistory.length - 1; i >= 0; i--) {
            const stroke = room.drawingHistory[i];
            if (stroke.userId === userId) {
                return stroke.strokeId || null;
            }
        }
        return null;
    }
}

export default new DrawingService();
