import { Router } from 'express';
import roomService from '../services/roomService.js';

const router = Router();

router.get('/stats', (req, res) => {
    res.json(roomService.getStats());
});

export default router;
