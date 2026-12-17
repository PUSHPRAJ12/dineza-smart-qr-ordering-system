import { Router } from 'express';
import { createFeedback, listFeedback } from '../controllers/feedbackController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', createFeedback);
router.get('/', protect, authorize('admin'), listFeedback);

export default router;
