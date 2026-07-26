import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import CanvasRoom from './pages/Canvas.jsx';
import { useEffect, useState } from "react";



export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={ <Home />} />
                <Route path="/canvas" element={<CanvasRoom />} />
            </Routes>
        </BrowserRouter>
    );
}
