import { Router } from 'express';
import { scrape } from './hello.controller.js';

const router = Router();

router.post('/scrape', scrape);

export default router;
