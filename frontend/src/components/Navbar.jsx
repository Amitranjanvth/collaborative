export default function Navbar({ roomId, userName, remoteUsers, onToggleFullscreen, onLeaveRoom }) {
    const totalUsers = remoteUsers.length + 1;

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <h2 className="room-title">Collaborative Canvas</h2>
                <div className="room-info">
                    <span className="badge">Room: <strong>{roomId}</strong></span>
                    <span className="badge">You: <strong>{userName}</strong></span>
                </div>
            </div>

            <div className="navbar-center">
                <span className="users-count"><strong>{totalUsers}</strong> user(s) online</span>
                <div className="users-list">
                    <span className="user-badge">{userName} (You)</span>
                    {remoteUsers.map((user) => (
                        <span
                            key={user.id}
                            className="user-badge"
                            style={{ borderLeft: `3px solid ${user.color}` }}
                        >
                            {user.name}
                        </span>
                    ))}
                </div>
            </div>

            <div className="navbar-right">
                <button className="btn-icon" onClick={onToggleFullscreen} title="Fullscreen">
                    Fullscreen
                </button>
                <button className="btn-icon danger" onClick={onLeaveRoom} title="Leave Room">
                    Leave
                </button>
            </div>
        </nav>
    );
}
