import { v4 as uuidv4 } from 'uuid';
import db from '../../../shared/config/database';
import loanRepository from '../repository/loanRepository';
import userRepository from '../../user/repository/userRepository';
import transactionRepository from '../../transaction/repository/transactionRepository';
import {
  AppError,
  InsufficientFundsError,
  NotFoundError,
  ValidationError,
} from '../../../shared/utils/errorHandler';
import {
  LoanStatus,
  RepaymentStatus,
  TransactionType,
  TransactionStatus,
  Currency,
} from '../../../shared/types/types';

const MAX_LOAN_AMOUNT = 100_000;
const MIN_LOAN_AMOUNT = 100;
const DEFAULT_INTEREST_RATE = 12; // 12% annual
const MAX_TERM_MONTHS = 60;

export class LoanService {
  // ─── Request Loan ───────────────────────────────────────────────────────────
  async requestLoan(
    userId: string,
    amount: number,
    termMonths: number,
    purpose?: string
  ) {
    if (amount < MIN_LOAN_AMOUNT || amount > MAX_LOAN_AMOUNT) {
      throw new ValidationError(
        `Loan amount must be between $${MIN_LOAN_AMOUNT} and $${MAX_LOAN_AMOUNT}`
      );
    }
    if (termMonths < 1 || termMonths > MAX_TERM_MONTHS) {
      throw new ValidationError(
        `Term must be between 1 and ${MAX_TERM_MONTHS} months`
      );
    }

    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');

    // Check existing active loans
    const activeLoans = await loanRepository.findActive(userId);
    if (activeLoans.length >= 3) {
      throw new AppError('Maximum 3 active loans allowed', 400);
    }

    const interestRate = DEFAULT_INTEREST_RATE;
    const monthlyRate = interestRate / 100 / 12;
    const monthlyPayment = +(
      (amount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths))) /
      (Math.pow(1 + monthlyRate, termMonths) - 1)
    ).toFixed(2);
    const totalRepayable = +(monthlyPayment * termMonths).toFixed(2);

    const t = await db.transaction();
    try {
      // Auto-approve for simulation
      const loan = await loanRepository.create(
        {
          userId,
          amount,
          interestRate,
          termMonths,
          monthlyPayment,
          totalRepayable,
          amountRepaid: 0,
          status: LoanStatus.ACTIVE,
          currency: user.currency || Currency.USD,
          purpose,
          approvedAt: new Date(),
          nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        t
      );

      // Generate repayment schedule
      const schedule = this.generateSchedule(
        loan.id,
        userId,
        amount,
        interestRate,
        termMonths,
        monthlyPayment
      );
      await loanRepository.createRepayments(schedule, t);

      // Disburse funds to user
      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore + amount;
      await userRepository.updateBalance(userId, amount, t);

      await transactionRepository.create(
        {
          referenceId:
            `LND-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          receiverId: userId,
          type: TransactionType.LOAN_DISBURSEMENT,
          status: TransactionStatus.COMPLETED,
          amount,
          fee: 0,
          netAmount: amount,
          currency: user.currency || Currency.USD,
          description: `Loan disbursement - ${purpose || 'Personal loan'}`,
          balanceBefore,
          balanceAfter,
          metadata: JSON.stringify({ loanId: loan.id }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return loan;
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Make Repayment ─────────────────────────────────────────────────────────
  async makeRepayment(userId: string, loanId: string) {
    const loan = await loanRepository.findById(loanId);
    if (!loan) throw new NotFoundError('Loan');
    if (loan.userId !== userId) throw new AppError('Forbidden', 403);
    if (loan.status !== LoanStatus.ACTIVE)
      throw new AppError('Loan is not active', 400);

    const nextRepayment = await loanRepository.findNextPendingRepayment(loanId);
    if (!nextRepayment) throw new AppError('No pending repayments', 400);

    const t = await db.transaction();
    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new NotFoundError('User');
      if (Number(user.balance) < Number(nextRepayment.amount))
        throw new InsufficientFundsError();

      const balanceBefore = Number(user.balance);
      const repaymentAmount = Number(nextRepayment.amount);
      const balanceAfter = balanceBefore - repaymentAmount;

      await userRepository.updateBalance(userId, -repaymentAmount, t);

      await loanRepository.updateRepayment(
        nextRepayment.id,
        {
          status: RepaymentStatus.PAID,
          paidAt: new Date(),
        },
        t
      );

      const newAmountRepaid = Number(loan.amountRepaid) + repaymentAmount;
      const isFullyPaid = newAmountRepaid >= Number(loan.totalRepayable) - 0.01;

      // Calculate next payment date (30 days from now)
      const nextPaymentDate = isFullyPaid
        ? null
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

      await loanRepository.update(
        loanId,
        {
          amountRepaid: +newAmountRepaid.toFixed(2),
          status: isFullyPaid ? LoanStatus.REPAID : LoanStatus.ACTIVE,
          nextPaymentDate,
          ...(isFullyPaid ? { completedAt: new Date() } : {}),
        },
        t
      );

      await transactionRepository.create(
        {
          referenceId:
            `LRP-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId: userId,
          type: TransactionType.LOAN_REPAYMENT,
          status: TransactionStatus.COMPLETED,
          amount: repaymentAmount,
          fee: 0,
          netAmount: repaymentAmount,
          currency: user.currency || Currency.USD,
          description: `Loan repayment #${nextRepayment.installmentNumber}`,
          balanceBefore,
          balanceAfter,
          metadata: JSON.stringify({ loanId, repaymentId: nextRepayment.id }),
          completedAt: new Date(),
        },
        t
      );

      await t.commit();
      return {
        repayment: nextRepayment,
        loanStatus: isFullyPaid ? LoanStatus.REPAID : LoanStatus.ACTIVE,
        newBalance: balanceAfter,
        remainingAmount: +(
          Number(loan.totalRepayable) - newAmountRepaid
        ).toFixed(2),
      };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  // ─── Get Loans ──────────────────────────────────────────────────────────────
  async getUserLoans(userId: string) {
    return await loanRepository.findByUser(userId);
  }

  async getLoanDetails(userId: string, loanId: string) {
    const loan = await loanRepository.findById(loanId);
    if (!loan) throw new NotFoundError('Loan');
    if (loan.userId !== userId) throw new AppError('Forbidden', 403);

    const repayments = await loanRepository.findRepaymentsByLoan(loanId);
    return { loan, repayments };
  }

  async getRepaymentSchedule(userId: string, loanId: string) {
    const loan = await loanRepository.findById(loanId);
    if (!loan) throw new NotFoundError('Loan');
    if (loan.userId !== userId) throw new AppError('Forbidden', 403);
    return await loanRepository.findRepaymentsByLoan(loanId);
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────
  private generateSchedule(
    loanId: string,
    userId: string,
    principal: number,
    annualRate: number,
    termMonths: number,
    monthlyPayment: number
  ) {
    const monthlyRate = annualRate / 100 / 12;
    let remainingPrincipal = principal;
    const schedule: any[] = [];

    for (let i = 1; i <= termMonths; i++) {
      const interest = +(remainingPrincipal * monthlyRate).toFixed(2);
      const principalPayment = +(monthlyPayment - interest).toFixed(2);
      remainingPrincipal = +(remainingPrincipal - principalPayment).toFixed(2);

      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + i);

      schedule.push({
        loanId,
        userId,
        amount: monthlyPayment,
        principal: principalPayment,
        interest,
        installmentNumber: i,
        status: RepaymentStatus.PENDING,
        dueDate,
      });
    }

    return schedule;
  }

  // Calculate loan preview (no DB writes)
  calculateLoanPreview(amount: number, termMonths: number) {
    if (amount < MIN_LOAN_AMOUNT || amount > MAX_LOAN_AMOUNT) {
      throw new ValidationError(
        `Amount must be between $${MIN_LOAN_AMOUNT} and $${MAX_LOAN_AMOUNT}`
      );
    }
    const interestRate = DEFAULT_INTEREST_RATE;
    const monthlyRate = interestRate / 100 / 12;
    const monthlyPayment = +(
      (amount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths))) /
      (Math.pow(1 + monthlyRate, termMonths) - 1)
    ).toFixed(2);
    const totalRepayable = +(monthlyPayment * termMonths).toFixed(2);
    const totalInterest = +(totalRepayable - amount).toFixed(2);

    return {
      amount,
      termMonths,
      interestRate,
      monthlyPayment,
      totalRepayable,
      totalInterest,
    };
  }
}

export default new LoanService();
