import { Router } from 'express';
import { bookingController } from '../controllers/bookingController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', bookingController.list);
router.post('/', bookingController.create);
router.patch('/:id/cancel', bookingController.cancel);

export default router;
