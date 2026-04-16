import { v4 as uuidv4 } from 'uuid';
import db from '../../../shared/config/database';
import debtRepository from '../repository/debtRepository';
import userRepository from '../../user/repository/userRepository';
import transactionRepository from '../../transaction/repository/transactionRepository';
import {
  AppError,
  InsufficientFundsError,
  NotFoundError,
  ValidationError,
} from '../../../shared/utils/errorHandler';
import {
  DebtStatus,
  TransactionType,
  TransactionStatus,
  Currency,
} from '../../../shared/types/types';

export class DebtService {
  // ─── Lend Money (Create Debt) ───────────────────────────────────────────────
  async lendMoney(
    lenderId: string,
    borrowerId: string,
    amount: number,
    termMonths: number = 1,
    interestRate: number = 0,
    description?: string
  ) {
    if (lenderId === borrowerId)
      throw new AppError('Cannot lend to yourself', 400);
    if (amount <= 0 || amount > 100_000)
      throw new ValidationError('Invalid amount');
    if (termMonths < 1 || termMonths > 36)
      throw new ValidationError('Term must be 1-36 months');

    const lender = await userRepository.findById(lenderId);
    if (!lender) throw new NotFoundError('Lender');
    if (Number(lender.balance) < amount) throw new InsufficientFundsError();

    const borrower = await userRepository.findById(borrowerId);
    if (!borrower) throw new NotFoundError('Borrower');

    const totalRepayable =
      interestRate > 0
        ? +(amount * (1 + (interestRate / 100) * (termMonths / 12))).toFixed(2)
        : amount;
    const monthlyPayment = +(totalRepayable / termMonths).toFixed(2);

    const t = await db.transaction();
    try {
      // Transfer money from lender to borrower
      const lenderBalanceBefore = Number(lender.balance);
      const borrowerBalanceBefore = Number(borrower.balance);

      await userRepository.updateBalance(lenderId, -amount, t);
      await userRepository.updateBalance(borrowerId, amount, t);

      const debt = await debtRepository.create(
        {
          lenderId,
          borrowerId,
          amount,
          amountRepaid: 0,
          interestRate,
          totalRepayable,
          monthlyPayment,
          termMonths,
          status: DebtStatus.PENDING_CONFIRMATION,
          currency: lender.currency || Currency.USD,
          description,
          nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        t
      );

      // Transaction for lender (sending money)
      await transactionRepository.create(
        {
          referenceId:
            `DLN-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId: lenderId,
          receiverId: borrowerId,
          type: TransactionType.DEBT_LEND,
          status: TransactionStatus.COMPLETED,
          amount,
          fee: 0,
          netAmount: amount,
          currency: lender.currency || Currency.USD,
          description: `Lent money to ${borrower.firstName} ${borrower.lastName}`,
          balanceBefore: lenderBalanceBefore,
          balanceAfter: lenderBalanceBefore - amount,
          metadata: JSON.stringify({ debtId: debt.id }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return debt;
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Confirm Debt (Borrower accepts) ────────────────────────────────────────
  async confirmDebt(borrowerId: string, debtId: string) {
    const debt = await debtRepository.findById(debtId);
    if (!debt) throw new NotFoundError('Debt');
    if (debt.borrowerId !== borrowerId) throw new AppError('Forbidden', 403);
    if (debt.status !== DebtStatus.PENDING_CONFIRMATION)
      throw new AppError('Debt is not pending confirmation', 400);

    await debtRepository.update(debtId, {
      status: DebtStatus.ACTIVE,
      confirmedAt: new Date(),
    });

    return { message: 'Debt confirmed successfully' };
  }

  // ─── Reject Debt ────────────────────────────────────────────────────────────
  async rejectDebt(borrowerId: string, debtId: string) {
    const debt = await debtRepository.findById(debtId);
    if (!debt) throw new NotFoundError('Debt');
    if (debt.borrowerId !== borrowerId) throw new AppError('Forbidden', 403);
    if (debt.status !== DebtStatus.PENDING_CONFIRMATION)
      throw new AppError('Debt is not pending confirmation', 400);

    // Refund lender
    const t = await db.transaction();
    try {
      await userRepository.updateBalance(debt.lenderId, Number(debt.amount), t);
      await userRepository.updateBalance(
        debt.borrowerId,
        -Number(debt.amount),
        t
      );

      await debtRepository.update(debtId, { status: DebtStatus.REJECTED }, t);
      await t.commit();
      return { message: 'Debt rejected, funds returned to lender' };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Repay Debt ─────────────────────────────────────────────────────────────
  async repayDebt(borrowerId: string, debtId: string, amount: number) {
    const debt = await debtRepository.findById(debtId);
    if (!debt) throw new NotFoundError('Debt');
    if (debt.borrowerId !== borrowerId) throw new AppError('Forbidden', 403);
    if (debt.status !== DebtStatus.ACTIVE)
      throw new AppError('Debt is not active', 400);

    const remaining = Number(debt.totalRepayable) - Number(debt.amountRepaid);
    const payAmount = Math.min(amount, remaining);
    if (payAmount <= 0) throw new AppError('Debt is already fully repaid', 400);

    const t = await db.transaction();
    try {
      const borrower = await userRepository.findById(borrowerId);
      if (!borrower) throw new NotFoundError('Borrower');
      if (Number(borrower.balance) < payAmount)
        throw new InsufficientFundsError();

      const balanceBefore = Number(borrower.balance);

      await userRepository.updateBalance(borrowerId, -payAmount, t);
      await userRepository.updateBalance(debt.lenderId, payAmount, t);

      const newAmountRepaid = Number(debt.amountRepaid) + payAmount;
      const isFullyPaid = newAmountRepaid >= Number(debt.totalRepayable) - 0.01;

      await debtRepository.update(
        debtId,
        {
          amountRepaid: +newAmountRepaid.toFixed(2),
          status: isFullyPaid ? DebtStatus.REPAID : DebtStatus.ACTIVE,
          ...(isFullyPaid ? { completedAt: new Date() } : {}),
        },
        t
      );

      await transactionRepository.create(
        {
          referenceId:
            `DRP-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId: borrowerId,
          receiverId: debt.lenderId,
          type: TransactionType.DEBT_REPAY,
          status: TransactionStatus.COMPLETED,
          amount: payAmount,
          fee: 0,
          netAmount: payAmount,
          currency: Currency.USD,
          description: `Debt repayment`,
          balanceBefore,
          balanceAfter: balanceBefore - payAmount,
          metadata: JSON.stringify({ debtId }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return {
        amountPaid: payAmount,
        remainingAmount: +(
          Number(debt.totalRepayable) - newAmountRepaid
        ).toFixed(2),
        status: isFullyPaid ? DebtStatus.REPAID : DebtStatus.ACTIVE,
      };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Get Debts ──────────────────────────────────────────────────────────────
  async getUserDebts(userId: string) {
    const debts = await debtRepository.findByUser(userId);
    return debts.map((d) => ({
      ...d.toJSON(),
      role: d.lenderId === userId ? 'lender' : 'borrower',
      remaining: +(Number(d.totalRepayable) - Number(d.amountRepaid)).toFixed(
        2
      ),
    }));
  }

  async getDebtDetails(userId: string, debtId: string) {
    const debt = await debtRepository.findById(debtId);
    if (!debt) throw new NotFoundError('Debt');
    if (debt.lenderId !== userId && debt.borrowerId !== userId)
      throw new AppError('Forbidden', 403);
    return {
      ...debt.toJSON(),
      role: debt.lenderId === userId ? 'lender' : 'borrower',
      remaining: +(
        Number(debt.totalRepayable) - Number(debt.amountRepaid)
      ).toFixed(2),
    };
  }

  async getPendingDebts(userId: string) {
    return await debtRepository.findPendingForBorrower(userId);
  }
}

export default new DebtService();
