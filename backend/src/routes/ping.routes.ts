import { Router } from 'express';
import { pingHost } from '../controllers/ping.controller.js';

const router = Router();

router.post('/ping', pingHost);

export default router;
