export default function CursorLayer({ cursors }) {
    return (
        <div className="cursors-container">
            {Object.entries(cursors).map(([userId, cursor]) => (
                <div
                    key={userId}
                    className="remote-cursor"
                    style={{ left: cursor.x - 10, top: cursor.y - 10 }}
                >
                    <div className="cursor-pointer" style={{ borderColor: cursor.color || '#7e22ce' }} />
                    <div className="cursor-label" style={{ background: cursor.color || '#7e22ce' }}>
                        {cursor.name || 'User'}
                    </div>
                </div>
            ))}
        </div>
    );
}
