import useCollaborativeCanvas from '../hooks/useCollaborativeCanvas.js';
import Navbar from '../components/Navbar.jsx';
import Toolbar from '../components/Toolbar.jsx';
import InfoBar from '../components/InfoBar.jsx';
import CursorLayer from '../components/CursorLayer.jsx';
import './Canvas.css';

export default function CanvasRoom() {
    const {
        refs: { canvasRef, remoteCanvasRef, containerRef },
        currentUser,
        tool,
        color,
        strokeWidth,
        position,
        status,
        remoteUsers,
        cursors,
        actions
    } = useCollaborativeCanvas();

    return (
        <div className="canvas-page">
            <Navbar
                roomId={currentUser.roomId}
                userName={currentUser.name}
                remoteUsers={remoteUsers}
                onToggleFullscreen={actions.toggleFullscreen}
                onLeaveRoom={actions.leaveRoom}
            />

            <div className="main-container">
                <Toolbar
                    tool={tool}
                    color={color}
                    strokeWidth={strokeWidth}
                    onSelectTool={actions.selectTool}
                    onChangeColor={actions.changeColor}
                    onChangeStrokeWidth={actions.changeStrokeWidth}
                    onUndo={actions.undoAction}
                    onRedo={actions.redoAction}
                    onClear={actions.clearCanvasAction}
                    onDownload={actions.downloadCanvas}
                />

                <div className="canvas-container" ref={containerRef}>
                    <canvas ref={canvasRef} id="canvas" />
                    <canvas ref={remoteCanvasRef} id="remoteCanvas" className="remote-canvas" />
                    <CursorLayer cursors={cursors} />
                </div>
            </div>

            <InfoBar position={position} tool={tool} status={status} />
        </div>
    );
}
