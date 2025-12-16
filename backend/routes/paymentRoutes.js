import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getAllPayments,
  paySalary,
  getPaymentStats,
  processAppointmentPayment,
} from '../controllers/paymentController.js';

const router = express.Router();

// Admin routes
router.get('/', authenticate, authorize('admin'), getAllPayments);
router.get('/stats', authenticate, authorize('admin'), getPaymentStats);
router.post('/salary', authenticate, authorize('admin'), paySalary);

// Patient routes - appointment payment
router.post('/appointment', authenticate, processAppointmentPayment);

export default router;

