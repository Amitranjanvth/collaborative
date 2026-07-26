/**
 * Pure canvas-drawing helpers. These only touch a CanvasRenderingContext2D —
 * no React state, no sockets — so they're easy to unit test and easy to
 * extend when adding a new tool (add a branch here + a button in Toolbar).
 */

/** Draws a single round-capped line segment (used by the brush tool). */
export function drawSegment(ctx, fromX, fromY, toX, toY, color, width) {
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.closePath();
}

/** Clears a single square region centered on (x, y) — used while erasing live. */
export function eraseAt(ctx, x, y, size) {
    ctx.clearRect(x - size / 2, y - size / 2, size, size);
}

/**
 * Renders a stroke object (as stored in / broadcast from the server's
 * drawing history) onto the given context. Dispatches on `stroke.tool`.
 * Used for: remote live strokes, drawing-history replay, and
 * full-history-update replay after undo/redo/clear.
 */
export function renderStroke(ctx, stroke) {
    const { fromX, fromY, toX, toY, color, width, tool } = stroke;

    switch (tool) {
        case 'eraser':
            ctx.clearRect(fromX - width / 2, fromY - width / 2, width, width);
            ctx.clearRect(toX - width / 2, toY - width / 2, width, width);
            break;

        case 'rectangle':
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.strokeRect(fromX, fromY, toX - fromX, toY - fromY);
            break;

        case 'circle': {
            const radius = Math.sqrt((toX - fromX) ** 2 + (toY - fromY) ** 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.arc(fromX, fromY, radius, 0, 2 * Math.PI);
            ctx.stroke();
            break;
        }

        case 'line':
        case 'brush':
        default:
            drawSegment(ctx, fromX, fromY, toX, toY, color, width);
            break;
    }
}
