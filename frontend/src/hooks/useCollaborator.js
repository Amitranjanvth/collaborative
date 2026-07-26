import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import socketManager from '../socket/socket.manager.js';
import { SERVER_URL } from '../config.js';
import { generateUserColor } from '../utils/generate.usercolor.js';
import { drawSegment, eraseAt, renderStroke } from '../canvas/StrokeRender.js';

const MAX_LOCAL_HISTORY = 50;
const UNDO_REDO_DEBOUNCE_MS = 500;
const SHAPE_TOOLS = ['line', 'rectangle', 'circle'];

function readCurrentUserFromStorage() {
    return {
        name: localStorage.getItem('userName') || 'Anonymous',
        roomId: localStorage.getItem('roomId') || 'LOADING',
        roomName: localStorage.getItem('roomName') || 'Room',
        capacity: Number(localStorage.getItem('roomCapacity')) || 5,
        isHost: localStorage.getItem('isHost') === 'true',
        color: generateUserColor()
    };
}

/**
 * Owns all collaborative-canvas state: the two stacked <canvas> elements
 * (local + remote), drawing tools, socket connection/events, remote users,
 * and remote cursors. Returns refs + state + action handlers for the
 * CanvasRoom page to render.
 */
export default function useCollaborativeCanvas() {
    const navigate = useNavigate();

    const canvasRef = useRef(null);
    const remoteCanvasRef = useRef(null);
    const containerRef = useRef(null);

    const ctxRef = useRef(null);
    const remoteCtxRef = useRef(null);

    const localHistoryRef = useRef([]); // ImageData snapshots, for shape-preview restore
    const isDrawingRef = useRef(false);
    const startPointRef = useRef({ x: 0, y: 0 });
    const currentStrokeIdRef = useRef(null);
    const lastUndoAtRef = useRef(0);
    const lastRedoAtRef = useRef(0);

    const [currentUser] = useState(readCurrentUserFromStorage);

    const [tool, setTool] = useState('brush');
    const [color, setColor] = useState('#000000');
    const [strokeWidth, setStrokeWidth] = useState(3);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [status, setStatus] = useState({ text: 'Connecting...', isError: false });
    const [remoteUsers, setRemoteUsers] = useState([]); // [{id, name, color}]
    const [cursors, setCursors] = useState({}); // { [userId]: {x, y, name, color} }

    // Refs mirroring the latest tool/color/width so native event listeners
    // (attached once) always read the current value, not a stale closure.
    const toolRef = useRef(tool);
    const colorRef = useRef(color);
    const widthRef = useRef(strokeWidth);
    useEffect(() => { toolRef.current = tool; }, [tool]);
    useEffect(() => { colorRef.current = color; }, [color]);
    useEffect(() => { widthRef.current = strokeWidth; }, [strokeWidth]);

    const saveLocalHistory = useCallback(() => {
        const ctx = ctxRef.current;
        const canvas = canvasRef.current;
        if (!ctx || !canvas) return;
        try {
            const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
            localHistoryRef.current.push(snapshot);
            if (localHistoryRef.current.length > MAX_LOCAL_HISTORY) {
                localHistoryRef.current.shift();
            }
        } catch (err) {
            console.warn('saveLocalHistory failed:', err);
        }
    }, []);

    const restoreLastSnapshot = useCallback(() => {
        const ctx = ctxRef.current;
        const history = localHistoryRef.current;
        if (!ctx) return;
        if (history.length > 0) {
            ctx.putImageData(history[history.length - 1], 0, 0);
        } else {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        }
    }, []);

    const resizeCanvases = useCallback(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        const remoteCanvas = remoteCanvasRef.current;
        if (!container || !canvas || !remoteCanvas) return;

        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        remoteCanvas.width = container.clientWidth;
        remoteCanvas.height = container.clientHeight;

        restoreLastSnapshot();
    }, [restoreLastSnapshot]);

    // ---- pointer coordinate helpers ----
    const toCanvasPoint = useCallback((clientX, clientY) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        return { x: clientX - rect.left, y: clientY - rect.top };
    }, []);

    // ---- drawing lifecycle ----
    const beginStroke = useCallback((clientX, clientY) => {
        isDrawingRef.current = true;
        startPointRef.current = toCanvasPoint(clientX, clientY);
        currentStrokeIdRef.current = `s-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
        // Snapshot before the stroke starts, so shape-tool previews can
        // restore back to this point on every pointer move.
        saveLocalHistory();
    }, [saveLocalHistory, toCanvasPoint]);

    const continueStroke = useCallback((clientX, clientY) => {
        const ctx = ctxRef.current;
        if (!ctx) return;

        const { x, y } = toCanvasPoint(clientX, clientY);
        setPosition({ x: Math.round(x), y: Math.round(y) });

        if (socketManager.isSocketConnected()) {
            socketManager.sendCursorMove(x, y);
        }

        if (!isDrawingRef.current) return;

        const currentTool = toolRef.current;
        const { x: startX, y: startY } = startPointRef.current;

        if (currentTool === 'brush') {
            drawSegment(ctx, startX, startY, x, y, colorRef.current, widthRef.current);
            socketManager.sendDraw({
                fromX: startX, fromY: startY, toX: x, toY: y,
                color: colorRef.current, width: widthRef.current, tool: 'brush',
                strokeId: currentStrokeIdRef.current
            });
            startPointRef.current = { x, y };
        } else if (currentTool === 'eraser') {
            eraseAt(ctx, x, y, widthRef.current);
            socketManager.sendDraw({
                fromX: startX, fromY: startY, toX: x, toY: y,
                color: 'transparent', width: widthRef.current, tool: 'eraser',
                strokeId: currentStrokeIdRef.current
            });
            startPointRef.current = { x, y };
        } else if (SHAPE_TOOLS.includes(currentTool)) {
            restoreLastSnapshot();
            renderStroke(ctx, {
                fromX: startX, fromY: startY, toX: x, toY: y,
                color: colorRef.current, width: widthRef.current, tool: currentTool
            });
        }
    }, [restoreLastSnapshot, toCanvasPoint]);

    const endStroke = useCallback((clientX, clientY) => {
        if (!isDrawingRef.current) return;
        isDrawingRef.current = false;

        const ctx = ctxRef.current;
        const currentTool = toolRef.current;
        const { x: startX, y: startY } = startPointRef.current;
        const end = clientX != null ? toCanvasPoint(clientX, clientY) : { x: startX, y: startY };

        if (SHAPE_TOOLS.includes(currentTool) && socketManager.isSocketConnected()) {
            socketManager.sendDrawLine({
                fromX: startX, fromY: startY, toX: end.x, toY: end.y,
                color: colorRef.current, width: widthRef.current, tool: currentTool,
                strokeId: `s-${Date.now()}-${Math.floor(Math.random() * 100000)}`
            });

            restoreLastSnapshot();
            renderStroke(ctx, {
                fromX: startX, fromY: startY, toX: end.x, toY: end.y,
                color: colorRef.current, width: widthRef.current, tool: currentTool
            });
        }

        saveLocalHistory();
        currentStrokeIdRef.current = null;
    }, [restoreLastSnapshot, saveLocalHistory, toCanvasPoint]);

    // ---- native event listeners (need {passive:false} for touch) ----
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const onMouseDown = (e) => beginStroke(e.clientX, e.clientY);
        const onMouseMove = (e) => continueStroke(e.clientX, e.clientY);
        const onMouseUp = (e) => endStroke(e.clientX, e.clientY);
        const onMouseOut = (e) => endStroke(e.clientX, e.clientY);

        const onTouchStart = (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            if (touch) beginStroke(touch.clientX, touch.clientY);
        };
        const onTouchMove = (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            if (touch) continueStroke(touch.clientX, touch.clientY);
        };
        const onTouchEnd = (e) => {
            const touch = e.changedTouches && e.changedTouches[0];
            endStroke(touch ? touch.clientX : null, touch ? touch.clientY : null);
        };

        canvas.addEventListener('mousedown', onMouseDown);
        canvas.addEventListener('mousemove', onMouseMove);
        canvas.addEventListener('mouseup', onMouseUp);
        canvas.addEventListener('mouseout', onMouseOut);
        canvas.addEventListener('touchstart', onTouchStart, { passive: false });
        canvas.addEventListener('touchmove', onTouchMove, { passive: false });
        canvas.addEventListener('touchend', onTouchEnd);

        return () => {
            canvas.removeEventListener('mousedown', onMouseDown);
            canvas.removeEventListener('mousemove', onMouseMove);
            canvas.removeEventListener('mouseup', onMouseUp);
            canvas.removeEventListener('mouseout', onMouseOut);
            canvas.removeEventListener('touchstart', onTouchStart);
            canvas.removeEventListener('touchmove', onTouchMove);
            canvas.removeEventListener('touchend', onTouchEnd);
        };
    }, [beginStroke, continueStroke, endStroke]);

    // ---- canvas setup + resize ----
    useEffect(() => {
        ctxRef.current = canvasRef.current?.getContext('2d') ?? null;
        remoteCtxRef.current = remoteCanvasRef.current?.getContext('2d') ?? null;

        resizeCanvases();
        saveLocalHistory();

        window.addEventListener('resize', resizeCanvases);
        return () => window.removeEventListener('resize', resizeCanvases);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ---- socket connection + event wiring ----
    useEffect(() => {
        const unsubscribers = [];
        const sub = (event, handler) => unsubscribers.push(socketManager.on(event, handler));

        sub('users-list', (data) => {
            if (!data || !Array.isArray(data.users)) return;
            const selfId = socketManager.socket?.id;
            setRemoteUsers(data.users.filter((u) => u.id !== selfId));
        });

        sub('user-joined', (data) => {
            if (!data) return;
            setRemoteUsers((prev) => [
                ...prev.filter((u) => u.id !== data.userId),
                { id: data.userId, name: data.userName, color: data.userColor }
            ]);
        });

        sub('user-left', (data) => {
            if (!data) return;
            setRemoteUsers((prev) => prev.filter((u) => u.id !== data.userId));
            setCursors((prev) => {
                const next = { ...prev };
                delete next[data.userId];
                return next;
            });
        });

        sub('room-error', (data) => {
            if (data?.message) alert(data.message);
            navigate('/');
        });

        sub('remote-draw', (stroke) => {
            if (remoteCtxRef.current) renderStroke(remoteCtxRef.current, stroke);
        });

        sub('remote-draw-line', (stroke) => {
            if (remoteCtxRef.current) renderStroke(remoteCtxRef.current, stroke);
        });

        sub('drawing-history', (data) => {
            if (!remoteCtxRef.current || !Array.isArray(data?.history)) return;
            data.history.forEach((stroke) => renderStroke(remoteCtxRef.current, stroke));
        });

        sub('full-history-update', (data) => {
            const ctx = ctxRef.current;
            const remoteCtx = remoteCtxRef.current;
            if (!ctx || !remoteCtx) return;

            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            remoteCtx.clearRect(0, 0, remoteCtx.canvas.width, remoteCtx.canvas.height);
            localHistoryRef.current = [];

            if (Array.isArray(data?.history)) {
                data.history.forEach((stroke) => {
                    renderStroke(remoteCtx, stroke);
                    renderStroke(ctx, stroke);
                });
            }

            saveLocalHistory();
        });

        sub('remote-clear-canvas', () => {
            const ctx = ctxRef.current;
            const remoteCtx = remoteCtxRef.current;
            if (!ctx || !remoteCtx) return;
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            remoteCtx.clearRect(0, 0, remoteCtx.canvas.width, remoteCtx.canvas.height);
            localHistoryRef.current = [];
            saveLocalHistory();
        });

        sub('remote-cursor-move', (data) => {
            if (!data) return;
            setCursors((prev) => ({
                ...prev,
                [data.userId]: { x: data.x, y: data.y, name: data.userName, color: data.userColor }
            }));
        });

        socketManager.connect(SERVER_URL)
            .then(() => {
                setStatus({ text: 'Connected', isError: false });
                socketManager.joinRoom({
                    roomId: currentUser.roomId,
                    roomName: currentUser.roomName,
                    userName: currentUser.name,
                    userColor: currentUser.color,
                    capacity: currentUser.capacity,
                    isHost: currentUser.isHost
                });
            })
            .catch((err) => {
                console.error('WebSocket connection failed:', err);
                setStatus({ text: 'Connection Failed', isError: true });
            });

        sub('disconnected', () => setStatus({ text: 'Disconnected', isError: true }));
        sub('connected', () => setStatus({ text: 'Connected', isError: false }));

        return () => {
            unsubscribers.forEach((unsub) => unsub());
            socketManager.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ---- toolbar actions ----
    const selectTool = useCallback((nextTool) => setTool(nextTool), []);
    const changeColor = useCallback((nextColor) => setColor(nextColor), []);
    const changeStrokeWidth = useCallback((nextWidth) => setStrokeWidth(Number(nextWidth)), []);

    const undoAction = useCallback(() => {
        if (!socketManager.isSocketConnected()) return;
        const now = Date.now();
        if (now - lastUndoAtRef.current < UNDO_REDO_DEBOUNCE_MS) return;
        lastUndoAtRef.current = now;
        socketManager.sendUndo();
    }, []);

    const redoAction = useCallback(() => {
        if (!socketManager.isSocketConnected()) return;
        const now = Date.now();
        if (now - lastRedoAtRef.current < UNDO_REDO_DEBOUNCE_MS) return;
        lastRedoAtRef.current = now;
        socketManager.sendRedo();
    }, []);

    const clearCanvasAction = useCallback(() => {
        if (!window.confirm('Are you sure you want to clear the entire canvas?')) return;
        const ctx = ctxRef.current;
        const remoteCtx = remoteCtxRef.current;
        if (ctx) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        if (remoteCtx) remoteCtx.clearRect(0, 0, remoteCtx.canvas.width, remoteCtx.canvas.height);
        saveLocalHistory();
        if (socketManager.isSocketConnected()) socketManager.clearCanvas();
    }, [saveLocalHistory]);

    const downloadCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = `canvas-${currentUser.roomId}-${Date.now()}.png`;
        link.click();
    }, [currentUser.roomId]);

    const toggleFullscreen = useCallback(() => {
        const container = containerRef.current;
        if (!container) return;
        if (!document.fullscreenElement) {
            container.requestFullscreen?.().catch((err) => console.log('Fullscreen error:', err));
        } else {
            document.exitFullscreen?.();
        }
    }, []);

    const leaveRoom = useCallback(() => {
        if (!window.confirm('Are you sure you want to leave this room?')) return;
        socketManager.disconnect();
        localStorage.removeItem('userName');
        localStorage.removeItem('roomId');
        localStorage.removeItem('isHost');
        navigate('/');
    }, [navigate]);

    return {
        refs: { canvasRef, remoteCanvasRef, containerRef },
        currentUser,
        tool,
        color,
        strokeWidth,
        position,
        status,
        remoteUsers,
        cursors,
        actions: {
            selectTool,
            changeColor,
            changeStrokeWidth,
            undoAction,
            redoAction,
            clearCanvasAction,
            downloadCanvas,
            toggleFullscreen,
            leaveRoom
        }
    };
}
