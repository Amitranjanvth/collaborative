const TOOLS = [
    { id: 'brush', label: '🖌️ Brush' },
    { id: 'eraser', label: '🧹 Eraser' }
];

const SHAPES = [
    { id: 'line', label: '📏 Line' },
    { id: 'rectangle', label: '⬜ Rectangle' },
    { id: 'circle', label: '⭕ Circle' }
];

export default function Toolbar({
    tool,
    color,
    strokeWidth,
    onSelectTool,
    onChangeColor,
    onChangeStrokeWidth,
    onUndo,
    onRedo,
    onClear,
    onDownload
}) {
    return (
        <aside className="toolbar-sidebar">
            <div className="tool-group">
                <label>Tools</label>
                {TOOLS.map((t) => (
                    <button
                        key={t.id}
                        className={`tool-btn ${tool === t.id ? 'active' : ''}`}
                        onClick={() => onSelectTool(t.id)}
                        title={t.label}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            <div className="tool-group">
                <label>Shapes</label>
                {SHAPES.map((s) => (
                    <button
                        key={s.id}
                        className={`tool-btn ${tool === s.id ? 'active' : ''}`}
                        onClick={() => onSelectTool(s.id)}
                        title={s.label}
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            <div className="tool-group">
                <label>Color</label>
                <div className="color-picker-container">
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => onChangeColor(e.target.value)}
                    />
                    <span className="color-preview" style={{ background: color }} />
                </div>
            </div>

            <div className="tool-group">
                <label>Brush Size</label>
                <input
                    type="range"
                    min={1}
                    max={50}
                    value={strokeWidth}
                    onChange={(e) => onChangeStrokeWidth(e.target.value)}
                />
                <span className="stroke-display">{strokeWidth}px</span>
            </div>

            <div className="tool-group">
                <label>Actions</label>
                <button className="tool-btn" onClick={onUndo} title="Undo">↶ Undo</button>
                <button className="tool-btn" onClick={onRedo} title="Redo">↷ Redo</button>
                <button className="tool-btn danger-btn" onClick={onClear} title="Clear Canvas">
                    🗑️ Clear
                </button>
            </div>

            <div className="tool-group">
                <button className="tool-btn download-btn" onClick={onDownload} title="Download Drawing">
                    ⬇️ Download
                </button>
            </div>
        </aside>
    );
}
