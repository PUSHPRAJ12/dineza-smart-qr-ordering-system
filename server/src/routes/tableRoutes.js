import { Router } from 'express';
import {
  createTable,
  deleteTable,
  listTables,
  updateTable,
  verifyTableQr,
} from '../controllers/tableController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

// Public QR verification for customers
router.get('/verify', verifyTableQr);

router.get('/', listTables);
router.post('/', protect, authorize('admin'), createTable);
router.put('/:id', protect, authorize('admin'), updateTable);
router.delete('/:id', protect, authorize('admin'), deleteTable);

export default router;
