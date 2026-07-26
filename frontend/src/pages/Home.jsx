import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateRoomId } from '../utils/generate.roomId.js';

import '../pages/Home.css';

const ROOM_ID_LENGTH = 12;

export default function Home() {
    const navigate = useNavigate();

    const [mode, setMode] = useState('create');
    const [userName, setUserName] = useState('');
    const [roomName, setRoomName] = useState('');
    const [capacity, setCapacity] = useState(5);
    const [joinRoomId, setJoinRoomId] = useState('');
    const [createdRoom, setCreatedRoom] = useState(null);

    function handleCreateRoom() {
        const trimmedName = userName.trim();
        const trimmedRoomName = roomName.trim();

        if (!trimmedName) {
            alert('Please enter your name');
            return;
        }
        if (!trimmedRoomName) {
            alert('Please enter a room name');
            return;
        }

        const roomId = generateRoomId();
        setCreatedRoom({ roomId, capacity });

        localStorage.setItem('userName', trimmedName);
        localStorage.setItem('roomId', roomId);
        localStorage.setItem('roomName', trimmedRoomName);
        localStorage.setItem('roomCapacity', String(capacity));
        localStorage.setItem('isHost', 'true');

        console.log(`Room Created: ${trimmedRoomName} (ID: ${roomId}, Capacity: ${capacity}) by ${trimmedName}`);

        setTimeout(() => navigate('/canvas'), 1500);
    }

    function handleJoinRoom() {
        const trimmedName = userName.trim();
        const trimmedRoomId = joinRoomId.trim();

        if (!trimmedName) {
            alert('Please enter your name');
            return;
        }
        if (!trimmedRoomId) {
            alert('Please enter a room ID');
            return;
        }
        if (trimmedRoomId.length !== ROOM_ID_LENGTH) {
            alert(`Invalid Room ID (must be ${ROOM_ID_LENGTH} characters)`);
            return;
        }

        localStorage.setItem('userName', trimmedName);
        localStorage.setItem('roomId', trimmedRoomId);
        localStorage.setItem('isHost', 'false');

        console.log(`Joining Room: ${trimmedRoomId} as ${trimmedName}`);
        navigate('/canvas');
    }

    function handleEnterKey(e, action) {
        if (e.key === 'Enter') action();
    }

    return (
        <div className="home-page">
            <div className="container">
                <div className="header">
                    <h1>Collaborative Canvas</h1>
                    <p>Draw together in real-time with your team</p>
                </div>

                <div className="card main-card">
                    <div className="form-group">
                        <label htmlFor="userName">Your Name</label>
                        <input
                            type="text"
                            id="userName"
                            placeholder="e.g., John Doe"
                            maxLength={30}
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            onKeyPress={(e) => handleEnterKey(e, mode === 'create' ? handleCreateRoom : handleJoinRoom)}
                        />
                    </div>

                    <div className="toggle-buttons">
                        <button
                            className={`toggle-btn ${mode === 'create' ? 'active' : ''}`}
                           onClick={() => setMode('create')}
                        >
                            Create Room
                        </button>
                        <button
                            className={`toggle-btn ${mode === 'join' ? 'active' : ''}`}
                           onClick={() => setMode('join')}
                        >
                            Join Room
                        </button>
                    </div>

                    <div className={`form-section ${mode === 'create' ? 'active' : ''}`}>
                        <div className="form-group">
                            <label htmlFor="createRoomName">Room Name</label>
                            <input
                                type="text"
                                id="createRoomName"
                                placeholder="e.g., Team Design"
                                maxLength={50}
                                value={roomName}
                               onChange={(e) => setRoomName(e.target.value)}
                               onKeyPress={(e) => handleEnterKey(e, handleCreateRoom)}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="createCapacity">Room Capacity</label>
                            <input
                                type="number"
                                id="createCapacity"
                                min={2}
                                max={20}
                                value={capacity}
                                onChange={(e) => setCapacity(Number(e.target.value))}
                                onKeyPress={(e) => handleEnterKey(e, handleCreateRoom)}
                            />
                        </div>
                        <button className="btn btn-primary" onClick={handleCreateRoom}>
                            Create Room
                        </button>
                        {createdRoom && (
                            <p className="room-id-display">
                                Room Created!<br />
                                ID: <strong>{createdRoom.roomId}</strong><br />
                                Capacity: {createdRoom.capacity}
                            </p>
                        )}
                    </div>

                    <div className={`form-section ${mode === 'join' ? 'active' : ''}`}>
                        <div className="form-group">
                            <label htmlFor="joinRoomId">Room ID</label>
                            <input
                                type="text"
                                id="joinRoomId"
                                placeholder="e.g., ABC123DEF456"
                                maxLength={20}
                                value={joinRoomId}
                              onChange={(e) => setJoinRoomId(e.target.value)}
                             onKeyPress={(e) => handleEnterKey(e, handleJoinRoom)}
                            />
                        </div>
                        <button className="btn btn-secondary" onClick={handleJoinRoom}>
                            Join Room
                        </button>
                    </div>
                </div>

                <div className="footer">
                    <p>Start collaborating now! Draw, share, create together.</p>
                </div>
            </div>
        </div>
    );
}
