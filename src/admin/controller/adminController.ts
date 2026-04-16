import { Response, NextFunction } from 'express';
import userService from '../../user/service/userService';
import transactionService from '../../transaction/service/transactionService';
import loanService from '../../loan/service/loanService';
import kycService from '../../kyc/service/kycService';
import loanRepository from '../../loan/repository/loanRepository';

export class AdminController {
  // ─── Users ──────────────────────────────────────────────────────────────────
  async getAllUsers(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.getAllUsers();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.deleteUser(req.params.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ─── Transactions ───────────────────────────────────────────────────────────
  async getAllTransactions(req: any, res: Response, next: NextFunction) {
    try {
      const result = await transactionService.getAllTransactions(req.query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getTransactionStats(req: any, res: Response, next: NextFunction) {
    try {
      const result = await transactionService.getAdminStats(req.query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ─── Loans ──────────────────────────────────────────────────────────────────
  async getAllLoans(req: any, res: Response, next: NextFunction) {
    try {
      const result = await loanRepository.findAll({
        status: req.query.status,
        limit: parseInt(req.query.limit) || 50,
        offset:
          ((parseInt(req.query.page) || 1) - 1) *
          (parseInt(req.query.limit) || 50),
      });
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ─── KYC ────────────────────────────────────────────────────────────────────
  async getAllKyc(req: any, res: Response, next: NextFunction) {
    try {
      const result = await kycService.getAllKyc(req.query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async verifyKyc(req: any, res: Response, next: NextFunction) {
    try {
      const { userId, approved, rejectionReason } = req.body;
      const result = await kycService.verifyKyc(
        userId,
        approved,
        rejectionReason
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ─── Dashboard ──────────────────────────────────────────────────────────────
  async getAdminDashboard(req: any, res: Response, next: NextFunction) {
    try {
      const [users, txStats, loans] = await Promise.all([
        userService.getAllUsers(),
        transactionService.getAdminStats(req.query),
        loanRepository.findAll({ limit: 1000 }),
      ]);

      const activeLoans = loans.rows.filter((l: any) => l.status === 'active');
      const totalLoanVolume = loans.rows.reduce(
        (s: number, l: any) => s + Number(l.amount),
        0
      );

      res.status(200).json({
        success: true,
        data: {
          totalUsers: users.length,
          transactionStats: txStats,
          loanStats: {
            totalLoans: loans.count,
            activeLoans: activeLoans.length,
            totalLoanVolume,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminController();
