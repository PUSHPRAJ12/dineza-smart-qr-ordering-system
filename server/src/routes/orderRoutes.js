import { Router } from 'express';
import {
  createOrder,
  listOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listOrders);
router.post('/', createOrder);
router.patch('/:id/status', protect, authorize('admin', 'kitchen', 'waiter'), updateOrderStatus);

export default router;
