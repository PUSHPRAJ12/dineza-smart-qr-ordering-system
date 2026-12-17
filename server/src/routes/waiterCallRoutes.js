import { Router } from 'express';
import {
  acceptWaiterCall,
  cancelWaiterCall,
  completeWaiterCall,
  createWaiterCall,
  listWaiterCalls,
  reassignWaiterCall,
} from '../controllers/waiterCallController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', createWaiterCall);
router.get('/', protect, authorize('admin', 'waiter'), listWaiterCalls);
router.patch('/:id/accept', protect, authorize('admin', 'waiter'), acceptWaiterCall);
router.patch('/:id/complete', protect, authorize('admin', 'waiter'), completeWaiterCall);
router.patch('/:id/cancel', protect, authorize('admin', 'waiter'), cancelWaiterCall);
router.patch('/:id/reassign', protect, authorize('admin'), reassignWaiterCall);

export default router;
