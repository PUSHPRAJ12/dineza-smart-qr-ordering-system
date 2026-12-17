import { Router } from 'express';
import { createStaff, getMe, listStaff, login, updateStaff } from '../controllers/authController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/staff', protect, authorize('admin'), listStaff);
router.post('/staff', protect, authorize('admin'), createStaff);
router.patch('/staff/:id', protect, authorize('admin'), updateStaff);

export default router;
