import { Router } from 'express';
import pageRoutes from './pageroutes.js';
import healthRoutes from './healthroutes.js';
import statsRoutes from './statsroutes.js';

const router = Router();

router.use(pageRoutes);
router.use(healthRoutes);
router.use(statsRoutes);

export default router;
