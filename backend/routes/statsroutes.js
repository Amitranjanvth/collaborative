import { Router } from 'express';
import roomService from '../services/room.services.js';

const router = Router();

router.get('/stats', (req, res) => {
    res.json(roomService.getStats());
});

export default router;
