# 🎨 DrawVerse – Real-Time Collaborative Whiteboard

<div align="center">

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-black?logo=socket.io)
![License](https://img.shields.io/badge/License-MIT-yellow)
![Status](https://img.shields.io/badge/Status-Completed-success)

### 🚀 Draw Together. Collaborate Instantly.

A real-time collaborative whiteboard application that allows multiple users to draw simultaneously in shared rooms using **React**, **Node.js**, **Express**, **Socket.IO**, and **HTML5 Canvas**.

</div>

---

# 📖 Overview

**DrawVerse** is a collaborative whiteboard platform where users can create or join drawing rooms and collaborate in real-time.

Every drawing action is synchronized instantly across all connected users using **Socket.IO**, providing a smooth and interactive collaborative experience.

The project demonstrates real-time communication, canvas rendering, room management, and synchronized drawing history using modern web technologies.

---

# ✨ Features

### 🎨 Drawing Tools

- Brush
- Eraser
- Straight Line
- Rectangle
- Circle

---

### 👥 Collaboration

- Create Room
- Join Existing Room
- Multiple users in same room
- Live cursor tracking
- User presence
- Room capacity support

---

### ⚡ Real-Time Synchronization

- Live drawing updates
- Shape synchronization
- Cursor synchronization
- Instant room updates
- Drawing history synchronization

---

### ↩️ Canvas Controls

- Undo
- Redo
- Clear Canvas
- Download Canvas as PNG

---

### 🖥️ User Experience

- Responsive Design
- Fullscreen Mode
- Coordinate Tracking
- Connection Status Indicator
- Smooth Drawing Experience

---

# 🛠️ Tech Stack

## Frontend

- React
- React Router
- HTML5 Canvas API
- CSS3
- JavaScript (ES6+)
- Vite

---

## Backend

- Node.js
- Express.js
- Socket.IO
- REST API

---

## Real-Time Communication

- Socket.IO
- WebSocket
- Polling Fallback

---

# 🏗️ Architecture

```
                ┌───────────────┐
                │ React Client  │
                └──────┬────────┘
                       │
                 Socket.IO Client
                       │
───────────────────────┼──────────────────────
                       │
                Socket.IO Server
                       │
               Express.js Backend
                       │
                 Room Service
                       │
               In-Memory Storage
```

---

# 📂 Project Structure

```
DrawVerse
│
├── client
│   ├── src
│   │   ├── components
│   │   ├── hooks
│   │   ├── pages
│   │   ├── services
│   │   ├── utils
│   │   ├── styles
│   │   └── App.jsx
│   │
│   └── package.json
│
├── server
│   ├── config
│   ├── handlers
│   ├── models
│   ├── routes
│   ├── services
│   ├── socket
│   ├── app.js
│   └── server.js
│
└── README.md
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/yourusername/drawverse.git

cd drawverse
```

---

# Install Dependencies

## Frontend

```bash
cd client

npm install
```

---

## Backend

```bash
cd server

npm install
```

---

# Environment Variables

Create a `.env` file inside **server**

```env
PORT=8000
CORS_ORIGIN=http://localhost:5173
```

---

# Run Backend

```bash
cd server

npm run dev
```

Server starts at

```
http://localhost:8000
```

---

# Run Frontend

```bash
cd client

npm run dev
```

Application starts at

```
http://localhost:5173
```

---

# How It Works

## 1. Create Room

The host creates a room by providing

- Room Name
- Room ID
- Capacity

---

## 2. Join Room

Participants enter

- Room ID
- Username

and instantly connect to the room.

---

## 3. Draw

Users can

- Draw freely
- Draw shapes
- Erase
- Undo
- Redo

Every action is synchronized across all connected users.

---

# Socket Events

| Client Event | Description |
|-------------|-------------|
| join-room | Join collaborative room |
| draw | Freehand drawing |
| draw-line | Draw shapes |
| clear-canvas | Clear board |
| undo | Undo last action |
| redo | Redo last action |
| cursor-move | Live cursor updates |
| ping | Connection heartbeat |

---

## Server Events

| Server Event | Description |
|--------------|-------------|
| users-list | Active users |
| user-joined | User entered room |
| user-left | User left room |
| drawing-history | Send previous drawings |
| full-history-update | Refresh board |
| remote-draw | Broadcast drawing |
| remote-draw-line | Broadcast shapes |
| remote-clear-canvas | Broadcast clear action |
| remote-cursor-move | Broadcast cursor |
| room-error | Room validation errors |

---

# Core Functionalities

### ✔ Room Management

- Room creation
- Join room
- Leave room
- Capacity validation

---

### ✔ Drawing Engine

- Canvas API
- Brush rendering
- Shape rendering
- Stroke history
- Eraser

---

### ✔ Collaboration

- Multi-user synchronization
- Cursor tracking
- Live updates
- History synchronization

---

### ✔ Canvas Utilities

- Undo
- Redo
- Clear
- Download PNG
- Fullscreen

---

# Technologies Used

| Technology | Purpose |
|------------|----------|
| React | Frontend UI |
| Vite | Build Tool |
| HTML5 Canvas | Drawing Engine |
| Express.js | Backend API |
| Socket.IO | Real-Time Communication |
| Node.js | Server Runtime |
| CSS3 | Styling |

---

# Future Improvements

- Authentication
- Persistent database storage
- Room invitations
- Private/Public rooms
- Image upload support
- Text tool
- Sticky notes
- Color palettes
- Zoom & Pan
- Infinite canvas
- Voice Chat
- Video Calling
- Screen Sharing
- Collaborative cursors with animations
- Export as PDF
- Mobile gesture optimization

---

# Learning Outcomes

This project demonstrates practical experience with:

- React Hooks
- Custom Hooks
- Canvas API
- Socket.IO
- Real-Time Communication
- Event-driven Architecture
- State Management
- Room-based Collaboration
- Responsive UI Design
- Frontend & Backend Integration

---

# Performance Highlights

- ⚡ Low latency drawing synchronization
- 🎯 Room-based event broadcasting
- 🖌️ Smooth canvas rendering
- 🔄 Efficient drawing history updates
- 📱 Responsive across screen sizes

---

# Screenshots

> Add your screenshots here.

```
<h1> Home Page </h1>
<p align="center">
  <img src="../frontend/src/assets/image.png" width="100%">
</p>

<h1> Edit Page </h1>
<p align="center">
  <img src="../frontend/src/assets/page.png" width="100%">
</p>
 
```

---

# Author

**AMIT RAJ RANJAN**

GitHub: https://github.com/yourusername

LinkedIn: https://linkedin.com/in/amitxranjan01

---

# License

This project is licensed under the **MIT License**.

---

<div align="center">

## ⭐ If you like this project, consider giving it a Star!

Made with ❤️ using **React, Node.js, Socket.IO & HTML5 Canvas**

</div>