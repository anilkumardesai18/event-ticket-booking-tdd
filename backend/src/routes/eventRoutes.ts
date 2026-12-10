import { Router } from 'express';
import { eventController } from '../controllers/eventController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/', eventController.list);
router.get('/:id', eventController.getById);
router.post('/', authenticate, requireAdmin, eventController.create);

export default router;
