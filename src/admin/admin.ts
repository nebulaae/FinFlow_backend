import { Router } from 'express';
import adminController from './controller/adminController';
import { authenticate } from '../../shared/middleware/auth';
import { requireAdmin } from '../../shared/middleware/admin';

const router = Router();
router.use(authenticate);
router.use(requireAdmin);

// Dashboard
router.get('/dashboard', adminController.getAdminDashboard);

// Users
router.get('/users', adminController.getAllUsers);
router.delete('/users/:id', adminController.deleteUser);

// Transactions
router.get('/transactions', adminController.getAllTransactions);
router.get('/transactions/stats', adminController.getTransactionStats);

// Loans
router.get('/loans', adminController.getAllLoans);

// KYC
router.get('/kyc', adminController.getAllKyc);
router.post('/kyc/verify', adminController.verifyKyc);

export default router;
