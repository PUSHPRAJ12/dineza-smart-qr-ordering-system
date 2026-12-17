import { Router } from 'express';
import {
  closeSession,
  generateFinalBill,
  getActiveSessionByTable,
  getSessionBill,
  getSessionById,
  listSessions,
  processSessionPayment,
  requestFinalBill,
  startSession,
} from '../controllers/sessionController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/start', startSession);
router.get('/active-by-table', getActiveSessionByTable);
router.get('/', protect, authorize('admin', 'waiter'), listSessions);
router.get('/:id', getSessionById);
router.get('/:id/bill', getSessionBill);
router.post('/:id/request-bill', requestFinalBill);
router.post('/:id/generate-bill', protect, authorize('admin', 'waiter'), generateFinalBill);
router.post('/:id/payment', (req, res, next) => {
  // Confirming cash requires staff auth; customer UPI / cash selection is allowed
  if (req.body?.action === 'confirm_cash') {
    return protect(req, res, (err) => {
      if (err) return next(err);
      return authorize('admin', 'waiter')(req, res, () => processSessionPayment(req, res, next));
    });
  }
  return processSessionPayment(req, res, next);
});
router.post('/:id/close', protect, authorize('admin', 'waiter'), closeSession);

export default router;
