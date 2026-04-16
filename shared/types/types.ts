import { Request } from 'express';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

// ─── Enums ────────────────────────────────────────────────────────────────────
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  PENDING = 'pending',
}

export enum CardStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  EXPIRED = 'expired',
  FROZEN = 'frozen',
}

export enum CardType {
  VIRTUAL = 'virtual',
  DEBIT = 'debit',
}

export enum TransactionType {
  TRANSFER = 'transfer',
  CARD_TRANSFER = 'card_transfer',
  DEPOSIT = 'deposit',
  WITHDRAWAL = 'withdrawal',
  PAYMENT = 'payment',
  FEE = 'fee',
  CASHBACK = 'cashback',
  REFUND = 'refund',
  STOCK_BUY = 'stock_buy',
  STOCK_SELL = 'stock_sell',
  CRYPTO_BUY = 'crypto_buy',
  CRYPTO_SELL = 'crypto_sell',
  LOAN_DISBURSEMENT = 'loan_disbursement',
  LOAN_REPAYMENT = 'loan_repayment',
  DEBT_LEND = 'debt_lend',
  DEBT_REPAY = 'debt_repay',
  RECURRING_PAYMENT = 'recurring_payment',
  SAVINGS_DEPOSIT = 'savings_deposit',
  SAVINGS_WITHDRAWAL = 'savings_withdrawal',
}

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REVERSED = 'reversed',
}

export enum Currency {
  USD = 'USD',
  EUR = 'EUR',
  RUB = 'RUB',
  UZS = 'UZS',
}

export enum ServiceCategory {
  UTILITY = 'utility',
  INTERNET = 'internet',
  PHONE = 'phone',
  SUBSCRIPTION = 'subscription',
  TRANSPORT = 'transport',
  OTHER = 'other',
}

// ─── Investment Enums ─────────────────────────────────────────────────────────
export enum AssetType {
  STOCK = 'stock',
  ETF = 'etf',
  CRYPTO = 'crypto',
}

export enum TradeAction {
  BUY = 'buy',
  SELL = 'sell',
}

export enum TradeStatus {
  PENDING = 'pending',
  EXECUTED = 'executed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

// ─── Loan Enums ───────────────────────────────────────────────────────────────
export enum LoanStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  REPAID = 'repaid',
  OVERDUE = 'overdue',
  REJECTED = 'rejected',
}

export enum RepaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  OVERDUE = 'overdue',
  SKIPPED = 'skipped',
}

// ─── P2P Debt Enums ──────────────────────────────────────────────────────────
export enum DebtStatus {
  PENDING_CONFIRMATION = 'pending_confirmation',
  ACTIVE = 'active',
  REPAID = 'repaid',
  OVERDUE = 'overdue',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

// ─── Savings Goal Enums ──────────────────────────────────────────────────────
export enum SavingsGoalStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

// ─── Recurring Payment Enums ─────────────────────────────────────────────────
export enum RecurringFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export enum RecurringPaymentStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

// ─── Notification Enums ──────────────────────────────────────────────────────
export enum NotificationType {
  TRANSACTION = 'transaction',
  LOAN = 'loan',
  DEBT = 'debt',
  SYSTEM = 'system',
  SECURITY = 'security',
  INVESTMENT = 'investment',
  SAVINGS = 'savings',
  SOCIAL = 'social',
}

// ─── KYC Enums ───────────────────────────────────────────────────────────────
export enum KycStatus {
  NOT_STARTED = 'not_started',
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ─── API Response ─────────────────────────────────────────────────────────────
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  meta?: any;
}
