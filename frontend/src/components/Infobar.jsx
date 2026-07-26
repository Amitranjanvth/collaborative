const TOOL_LABELS = {
    brush: 'Brush',
    eraser: 'Eraser',
    line: 'Line',
    rectangle: 'Rectangle',
    circle: 'Circle'
};

export default function InfoBar({ position, tool, status }) {
    return (
        <div className="info-bar">
            <div className="info-item">
                <span>Position: <strong>{position.x}, {position.y}</strong></span>
            </div>
            <div className="info-item">
                <span>Tool: <strong>{TOOL_LABELS[tool] || tool}</strong></span>
            </div>
            <div className="info-item">
                <span id="statusDisplay" className={status.isError ? 'error' : ''}>
                    {status.text}
                </span>
            </div>
        </div>
    );
}
