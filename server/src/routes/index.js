import { Router } from 'express';
import authRoutes from './authRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import feedbackRoutes from './feedbackRoutes.js';
import healthRoutes from './healthRoutes.js';
import orderRoutes from './orderRoutes.js';
import productRoutes from './productRoutes.js';
import sessionRoutes from './sessionRoutes.js';
import tableRoutes from './tableRoutes.js';
import waiterCallRoutes from './waiterCallRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/tables', tableRoutes);
router.use('/orders', orderRoutes);
router.use('/sessions', sessionRoutes);
router.use('/waiter-calls', waiterCallRoutes);
router.use('/feedback', feedbackRoutes);

export default router;
