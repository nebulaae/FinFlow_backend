/**
 * Seed script — creates realistic demo data for all FinFlow modules.
 * Usage: npm run seed
 */

import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import db from '../config/database';
import { setupAssociations } from '../models/associations';

// Models
import User from '../../src/user/models/User';
import Card from '../../src/card/models/Card';
import Transaction from '../../src/transaction/model/Transaction';
import Service from '../../src/service/models/Service';
import Beneficiary from '../../src/beneficiary/models/Beneficiary';
import Portfolio from '../../src/investment/models/Portfolio';
import Trade from '../../src/investment/models/Trade';
import Loan from '../../src/loan/models/Loan';
import LoanRepayment from '../../src/loan/models/LoanRepayment';
import Debt from '../../src/debt/models/Debt';
import Contact from '../../src/contact/models/Contact';
import SavingsGoal from '../../src/savings/models/SavingsGoal';
import RecurringPayment from '../../src/recurring/models/RecurringPayment';
import Notification from '../../src/notification/models/Notification';
import KycRecord from '../../src/kyc/models/KycRecord';

// Enums
import {
  UserRole, UserStatus, Currency, CardStatus, CardType,
  ServiceCategory, TransactionType, TransactionStatus,
  AssetType, TradeAction, TradeStatus,
  LoanStatus, RepaymentStatus,
  DebtStatus, SavingsGoalStatus,
  RecurringFrequency, RecurringPaymentStatus,
  NotificationType, KycStatus,
} from '../types/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const hash = (pwd: string) => bcrypt.hashSync(pwd, 10);
const ref = (prefix: string) => `${prefix}-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase();
const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const daysFromNow = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function seed() {
  try {
    await db.authenticate();
    setupAssociations();
    await db.sync({ force: true });
    console.log('Database reset & synced');

    // ═══════════════════════════════════════════════════════════════════════════
    // 1. USERS
    // ═══════════════════════════════════════════════════════════════════════════
    const passwordHash = hash('password123');
    const pinHash = hash('1234');

    const users = await User.bulkCreate([
      {
        id: uuidv4(), email: 'admin@finflow.com', password: passwordHash, firstName: 'Admin', lastName: 'User',
        phone: '+1000000001', role: UserRole.ADMIN, status: UserStatus.ACTIVE, balance: 500000, currency: Currency.USD,
        pin: pinHash, kycVerified: true, twoFactorEnabled: false, loginAttempts: 0,
      },
      {
        id: uuidv4(), email: 'john@example.com', password: passwordHash, firstName: 'John', lastName: 'Doe',
        phone: '+1000000002', role: UserRole.USER, status: UserStatus.ACTIVE, balance: 25000, currency: Currency.USD,
        pin: pinHash, kycVerified: true, twoFactorEnabled: false, loginAttempts: 0,
        avatarUrl: 'https://i.pravatar.cc/150?u=john', address: '123 Wall Street, New York',
      },
      {
        id: uuidv4(), email: 'jane@example.com', password: passwordHash, firstName: 'Jane', lastName: 'Smith',
        phone: '+1000000003', role: UserRole.USER, status: UserStatus.ACTIVE, balance: 18500, currency: Currency.USD,
        pin: pinHash, kycVerified: true, twoFactorEnabled: false, loginAttempts: 0,
        avatarUrl: 'https://i.pravatar.cc/150?u=jane', address: '456 Market St, San Francisco',
      },
      {
        id: uuidv4(), email: 'alex@example.com', password: passwordHash, firstName: 'Alex', lastName: 'Johnson',
        phone: '+1000000004', role: UserRole.USER, status: UserStatus.ACTIVE, balance: 42000, currency: Currency.USD,
        pin: pinHash, kycVerified: false, twoFactorEnabled: false, loginAttempts: 0,
        avatarUrl: 'https://i.pravatar.cc/150?u=alex',
      },
      {
        id: uuidv4(), email: 'maria@example.com', password: passwordHash, firstName: 'Maria', lastName: 'Garcia',
        phone: '+1000000005', role: UserRole.USER, status: UserStatus.ACTIVE, balance: 8750, currency: Currency.EUR,
        pin: pinHash, kycVerified: true, twoFactorEnabled: false, loginAttempts: 0,
        avatarUrl: 'https://i.pravatar.cc/150?u=maria',
      },
      {
        id: uuidv4(), email: 'blocked@example.com', password: passwordHash, firstName: 'Blocked', lastName: 'User',
        phone: '+1000000006', role: UserRole.USER, status: UserStatus.BLOCKED, balance: 100, currency: Currency.USD,
        kycVerified: false, twoFactorEnabled: false, loginAttempts: 5,
      },
    ]);

    const [admin, john, jane, alex, maria, blocked] = users;
    console.log(`Created ${users.length} users`);

    // ═══════════════════════════════════════════════════════════════════════════
    // 2. CARDS
    // ═══════════════════════════════════════════════════════════════════════════
    const cardData = [
      { userId: john.id, type: CardType.VIRTUAL, color: '#4F46E5', label: 'Main Card', isDefault: true, balance: 5000 },
      { userId: john.id, type: CardType.DEBIT, color: '#10B981', label: 'Savings Card', isDefault: false, balance: 2000 },
      { userId: jane.id, type: CardType.VIRTUAL, color: '#F59E0B', label: 'Shopping', isDefault: true, balance: 3000 },
      { userId: alex.id, type: CardType.VIRTUAL, color: '#EF4444', label: 'Business', isDefault: true, balance: 10000 },
      { userId: maria.id, type: CardType.VIRTUAL, color: '#8B5CF6', label: 'Travel', isDefault: true, balance: 1500 },
    ];

    const cards = [];
    for (const cd of cardData) {
      const num = '4000' + Math.floor(100000000000 + Math.random() * 900000000000).toString();
      cards.push(await Card.create({
        userId: cd.userId, cardNumber: num, cardNumberLast4: num.slice(-4),
        cardHolder: users.find(u => u.id === cd.userId)!.firstName + ' ' + users.find(u => u.id === cd.userId)!.lastName,
        expiryMonth: 12, expiryYear: 2028, cvv: Math.floor(100 + Math.random() * 900).toString(),
        type: cd.type, status: CardStatus.ACTIVE, balance: cd.balance, currency: Currency.USD,
        color: cd.color, label: cd.label, isDefault: cd.isDefault,
        dailyLimit: 5000, monthlyLimit: 50000, dailySpent: 0, monthlySpent: 0,
      }));
    }
    console.log(`Created ${cards.length} cards`);

    // ═══════════════════════════════════════════════════════════════════════════
    // 3. SERVICES
    // ═══════════════════════════════════════════════════════════════════════════
    const services = await Service.bulkCreate([
      { name: 'Electric Company', description: 'Electricity bill payment', category: ServiceCategory.UTILITY, minAmount: 10, maxAmount: 5000, isActive: true, requiresAccountNumber: true, accountNumberLabel: 'Account #', feePercent: 1.5 },
      { name: 'City Water', description: 'Water utility', category: ServiceCategory.UTILITY, minAmount: 5, maxAmount: 2000, isActive: true, requiresAccountNumber: true, accountNumberLabel: 'Customer ID', feePercent: 1.0 },
      { name: 'FastNet ISP', description: 'Internet service', category: ServiceCategory.INTERNET, minAmount: 15, maxAmount: 500, isActive: true, requiresAccountNumber: true, accountNumberLabel: 'Subscriber ID', feePercent: 0 },
      { name: 'MobileOne', description: 'Mobile top-up', category: ServiceCategory.PHONE, minAmount: 5, maxAmount: 200, isActive: true, requiresAccountNumber: true, accountNumberLabel: 'Phone Number', feePercent: 0 },
      { name: 'Netflix', description: 'Streaming subscription', category: ServiceCategory.SUBSCRIPTION, fixedAmount: 15.99, minAmount: 15.99, maxAmount: 15.99, isActive: true, requiresAccountNumber: false, feePercent: 0 },
      { name: 'Spotify', description: 'Music subscription', category: ServiceCategory.SUBSCRIPTION, fixedAmount: 9.99, minAmount: 9.99, maxAmount: 9.99, isActive: true, requiresAccountNumber: false, feePercent: 0 },
      { name: 'Metro Transit', description: 'Transit card top-up', category: ServiceCategory.TRANSPORT, minAmount: 5, maxAmount: 100, isActive: true, requiresAccountNumber: true, accountNumberLabel: 'Card Number', feePercent: 0 },
    ]);
    console.log(`Created ${services.length} services`);

    // ═══════════════════════════════════════════════════════════════════════════
    // 4. BENEFICIARIES
    // ═══════════════════════════════════════════════════════════════════════════
    await Beneficiary.bulkCreate([
      { userId: john.id, beneficiaryUserId: jane.id, name: 'Jane Smith', email: jane.email, isFavorite: true, alias: 'Jane' },
      { userId: john.id, beneficiaryUserId: alex.id, name: 'Alex Johnson', email: alex.email, isFavorite: false },
      { userId: jane.id, beneficiaryUserId: john.id, name: 'John Doe', email: john.email, isFavorite: true, alias: 'Johnny' },
      { userId: alex.id, beneficiaryUserId: maria.id, name: 'Maria Garcia', email: maria.email, isFavorite: true },
    ]);
    console.log('Created 4 beneficiaries');

    // ═══════════════════════════════════════════════════════════════════════════
    // 5. TRANSACTIONS
    // ═══════════════════════════════════════════════════════════════════════════
    const txns = [
      // Deposits
      { referenceId: ref('DEP'), receiverId: john.id, type: TransactionType.DEPOSIT, status: TransactionStatus.COMPLETED, amount: 10000, fee: 0, netAmount: 10000, currency: Currency.USD, description: 'Initial deposit', balanceBefore: 15000, balanceAfter: 25000, completedAt: daysAgo(30) },
      { referenceId: ref('DEP'), receiverId: jane.id, type: TransactionType.DEPOSIT, status: TransactionStatus.COMPLETED, amount: 5000, fee: 0, netAmount: 5000, currency: Currency.USD, description: 'Salary deposit', balanceBefore: 13500, balanceAfter: 18500, completedAt: daysAgo(25) },
      { referenceId: ref('DEP'), receiverId: alex.id, type: TransactionType.DEPOSIT, status: TransactionStatus.COMPLETED, amount: 20000, fee: 0, netAmount: 20000, currency: Currency.USD, description: 'Freelance payment', balanceBefore: 22000, balanceAfter: 42000, completedAt: daysAgo(20) },
      // Transfers
      { referenceId: ref('TXN'), senderId: john.id, receiverId: jane.id, type: TransactionType.TRANSFER, status: TransactionStatus.COMPLETED, amount: 500, fee: 0, netAmount: 500, currency: Currency.USD, description: 'Dinner split', note: 'For yesterday', balanceBefore: 25500, balanceAfter: 25000, completedAt: daysAgo(15) },
      { referenceId: ref('TXN'), senderId: jane.id, receiverId: alex.id, type: TransactionType.TRANSFER, status: TransactionStatus.COMPLETED, amount: 200, fee: 0, netAmount: 200, currency: Currency.USD, description: 'Book payment', balanceBefore: 19000, balanceAfter: 18800, completedAt: daysAgo(10) },
      { referenceId: ref('TXN'), senderId: alex.id, receiverId: john.id, type: TransactionType.TRANSFER, status: TransactionStatus.COMPLETED, amount: 1000, fee: 0, netAmount: 1000, currency: Currency.USD, description: 'Project payment', balanceBefore: 43000, balanceAfter: 42000, completedAt: daysAgo(5) },
      // Withdrawals
      { referenceId: ref('WDR'), senderId: john.id, type: TransactionType.WITHDRAWAL, status: TransactionStatus.COMPLETED, amount: 300, fee: 0, netAmount: 300, currency: Currency.USD, description: 'ATM withdrawal', balanceBefore: 26000, balanceAfter: 25700, completedAt: daysAgo(12) },
      // Payments
      { referenceId: ref('PAY'), senderId: john.id, type: TransactionType.PAYMENT, status: TransactionStatus.COMPLETED, amount: 150.50, fee: 2.26, netAmount: 148.24, currency: Currency.USD, serviceName: 'Electric Company', serviceCategory: 'utility', description: 'Electric bill Jan', balanceBefore: 25700, balanceAfter: 25547.24, completedAt: daysAgo(8) },
      { referenceId: ref('PAY'), senderId: jane.id, type: TransactionType.PAYMENT, status: TransactionStatus.COMPLETED, amount: 15.99, fee: 0, netAmount: 15.99, currency: Currency.USD, serviceName: 'Netflix', serviceCategory: 'subscription', description: 'Netflix monthly', balanceBefore: 18800, balanceAfter: 18784.01, completedAt: daysAgo(3) },
      // Failed
      { referenceId: ref('TXN'), senderId: blocked.id, receiverId: john.id, type: TransactionType.TRANSFER, status: TransactionStatus.FAILED, amount: 50000, fee: 0, netAmount: 0, currency: Currency.USD, description: 'Transfer attempt', failureReason: 'Insufficient funds', balanceBefore: 100, balanceAfter: 100, completedAt: daysAgo(1) },
      // Investment transactions
      { referenceId: ref('SBY'), senderId: john.id, type: TransactionType.STOCK_BUY, status: TransactionStatus.COMPLETED, amount: 1701.70, fee: 1.70, netAmount: 1700, currency: Currency.USD, description: 'Buy 10 AAPL @ $170.00', balanceBefore: 26700, balanceAfter: 24998.30, completedAt: daysAgo(60) },
      { referenceId: ref('CBY'), senderId: john.id, type: TransactionType.CRYPTO_BUY, status: TransactionStatus.COMPLETED, amount: 3253.25, fee: 3.25, netAmount: 3250, currency: Currency.USD, description: 'Buy 0.05 BTC @ $65000', balanceBefore: 28000, balanceAfter: 24746.75, completedAt: daysAgo(30) },
      // Loan transactions
      { referenceId: ref('LND'), receiverId: john.id, type: TransactionType.LOAN_DISBURSEMENT, status: TransactionStatus.COMPLETED, amount: 5000, fee: 0, netAmount: 5000, currency: Currency.USD, description: 'Loan disbursement - Home improvement', balanceBefore: 20000, balanceAfter: 25000, completedAt: daysAgo(60) },
      { referenceId: ref('LRP'), senderId: john.id, type: TransactionType.LOAN_REPAYMENT, status: TransactionStatus.COMPLETED, amount: 444.24, fee: 0, netAmount: 444.24, currency: Currency.USD, description: 'Loan repayment #1', balanceBefore: 25000, balanceAfter: 24555.76, completedAt: daysAgo(30) },
      // Savings
      { referenceId: ref('SAV'), senderId: john.id, type: TransactionType.SAVINGS_DEPOSIT, status: TransactionStatus.COMPLETED, amount: 2350, fee: 0, netAmount: 2350, currency: Currency.USD, description: 'Savings deposit: Vacation Fund', balanceBefore: 27350, balanceAfter: 25000, completedAt: daysAgo(14) },
    ];

    for (const tx of txns) {
      await Transaction.create(tx as any);
    }
    console.log(`Created ${txns.length} transactions`);

    // ═══════════════════════════════════════════════════════════════════════════
    // 6. PORTFOLIO & TRADES
    // ═══════════════════════════════════════════════════════════════════════════
    const portfolios = await Portfolio.bulkCreate([
      { userId: john.id, assetType: AssetType.STOCK, symbol: 'AAPL', name: 'Apple Inc.', quantity: 10, averageBuyPrice: 170.00, totalInvested: 1700, currency: Currency.USD },
      { userId: john.id, assetType: AssetType.STOCK, symbol: 'MSFT', name: 'Microsoft Corp.', quantity: 5, averageBuyPrice: 370.00, totalInvested: 1850, currency: Currency.USD },
      { userId: john.id, assetType: AssetType.CRYPTO, symbol: 'BTC', name: 'Bitcoin', quantity: 0.05, averageBuyPrice: 65000.00, totalInvested: 3250, currency: Currency.USD },
      { userId: jane.id, assetType: AssetType.STOCK, symbol: 'NVDA', name: 'NVIDIA Corp.', quantity: 3, averageBuyPrice: 850.00, totalInvested: 2550, currency: Currency.USD },
      { userId: jane.id, assetType: AssetType.CRYPTO, symbol: 'ETH', name: 'Ethereum', quantity: 2, averageBuyPrice: 3400.00, totalInvested: 6800, currency: Currency.USD },
      { userId: alex.id, assetType: AssetType.STOCK, symbol: 'SPY', name: 'SPDR S&P 500 ETF', quantity: 20, averageBuyPrice: 495.00, totalInvested: 9900, currency: Currency.USD },
      { userId: alex.id, assetType: AssetType.CRYPTO, symbol: 'SOL', name: 'Solana', quantity: 50, averageBuyPrice: 160.00, totalInvested: 8000, currency: Currency.USD },
    ]);

    const trades = [
      { userId: john.id, portfolioId: portfolios[0].id, assetType: AssetType.STOCK, symbol: 'AAPL', name: 'Apple Inc.', action: TradeAction.BUY, status: TradeStatus.EXECUTED, quantity: 10, pricePerUnit: 170.00, totalAmount: 1700, fee: 1.70, currency: Currency.USD, executedAt: daysAgo(60) },
      { userId: john.id, portfolioId: portfolios[1].id, assetType: AssetType.STOCK, symbol: 'MSFT', name: 'Microsoft Corp.', action: TradeAction.BUY, status: TradeStatus.EXECUTED, quantity: 5, pricePerUnit: 370.00, totalAmount: 1850, fee: 1.85, currency: Currency.USD, executedAt: daysAgo(45) },
      { userId: john.id, portfolioId: portfolios[2].id, assetType: AssetType.CRYPTO, symbol: 'BTC', name: 'Bitcoin', action: TradeAction.BUY, status: TradeStatus.EXECUTED, quantity: 0.05, pricePerUnit: 65000.00, totalAmount: 3250, fee: 3.25, currency: Currency.USD, executedAt: daysAgo(30) },
      { userId: jane.id, portfolioId: portfolios[3].id, assetType: AssetType.STOCK, symbol: 'NVDA', name: 'NVIDIA Corp.', action: TradeAction.BUY, status: TradeStatus.EXECUTED, quantity: 3, pricePerUnit: 850.00, totalAmount: 2550, fee: 2.55, currency: Currency.USD, executedAt: daysAgo(20) },
      { userId: alex.id, portfolioId: portfolios[5].id, assetType: AssetType.STOCK, symbol: 'SPY', name: 'SPDR S&P 500 ETF', action: TradeAction.BUY, status: TradeStatus.EXECUTED, quantity: 20, pricePerUnit: 495.00, totalAmount: 9900, fee: 9.90, currency: Currency.USD, executedAt: daysAgo(40) },
    ];
    for (const tr of trades) await Trade.create(tr as any);
    console.log(`Created ${portfolios.length} portfolio positions, ${trades.length} trades`);

    // ═══════════════════════════════════════════════════════════════════════════
    // 7. LOANS
    // ═══════════════════════════════════════════════════════════════════════════
    const loan1 = await Loan.create({
      userId: john.id, amount: 5000, interestRate: 12, termMonths: 12,
      monthlyPayment: 444.24, totalRepayable: 5330.88, amountRepaid: 888.48,
      status: LoanStatus.ACTIVE, currency: Currency.USD, purpose: 'Home improvement',
      approvedAt: daysAgo(60), nextPaymentDate: daysFromNow(15),
    });

    const repayments = [];
    for (let i = 1; i <= 12; i++) {
      const interest = +((5000 - (444.24 - 50) * (i - 1)) * 0.01).toFixed(2);
      repayments.push({
        loanId: loan1.id, userId: john.id, amount: 444.24,
        principal: +(444.24 - interest).toFixed(2), interest,
        installmentNumber: i,
        status: i <= 2 ? RepaymentStatus.PAID : RepaymentStatus.PENDING,
        dueDate: new Date(Date.now() + (i - 2) * 30 * 24 * 60 * 60 * 1000),
        paidAt: i <= 2 ? daysAgo(60 - i * 30) : undefined,
      });
    }
    await LoanRepayment.bulkCreate(repayments as any);

    await Loan.create({
      userId: jane.id, amount: 2000, interestRate: 12, termMonths: 6,
      monthlyPayment: 345.03, totalRepayable: 2070.18, amountRepaid: 0,
      status: LoanStatus.ACTIVE, currency: Currency.USD, purpose: 'Education',
      approvedAt: daysAgo(10), nextPaymentDate: daysFromNow(20),
    });
    console.log('Created 2 loans with repayment schedules');

    // ═══════════════════════════════════════════════════════════════════════════
    // 8. P2P DEBTS
    // ═══════════════════════════════════════════════════════════════════════════
    await Debt.bulkCreate([
      {
        lenderId: john.id, borrowerId: alex.id, amount: 1000, amountRepaid: 250,
        interestRate: 0, totalRepayable: 1000, monthlyPayment: 250, termMonths: 4,
        status: DebtStatus.ACTIVE, currency: Currency.USD, description: 'Emergency loan',
        confirmedAt: daysAgo(45), nextPaymentDate: daysFromNow(15),
      },
      {
        lenderId: alex.id, borrowerId: jane.id, amount: 500, amountRepaid: 0,
        interestRate: 0, totalRepayable: 500, monthlyPayment: 500, termMonths: 1,
        status: DebtStatus.PENDING_CONFIRMATION, currency: Currency.USD, description: 'Concert tickets',
        nextPaymentDate: daysFromNow(30),
      },
      {
        lenderId: maria.id, borrowerId: john.id, amount: 300, amountRepaid: 300,
        interestRate: 0, totalRepayable: 300, monthlyPayment: 300, termMonths: 1,
        status: DebtStatus.REPAID, currency: Currency.USD, description: 'Lunch',
        confirmedAt: daysAgo(60), completedAt: daysAgo(30),
      },
    ]);
    console.log('Created 3 debts');

    // ═══════════════════════════════════════════════════════════════════════════
    // 9. CONTACTS
    // ═══════════════════════════════════════════════════════════════════════════
    await Contact.bulkCreate([
      { userId: john.id, contactUserId: jane.id, nickname: 'Jane', isFavorite: true },
      { userId: john.id, contactUserId: alex.id, nickname: 'Alex', isFavorite: false },
      { userId: john.id, contactUserId: maria.id, nickname: 'Maria', isFavorite: false },
      { userId: jane.id, contactUserId: john.id, nickname: 'John', isFavorite: true },
      { userId: jane.id, contactUserId: alex.id, nickname: 'Alex J', isFavorite: true },
      { userId: alex.id, contactUserId: john.id, nickname: 'JD', isFavorite: true },
    ]);
    console.log('Created 6 contacts');

    // ═══════════════════════════════════════════════════════════════════════════
    // 10. SAVINGS GOALS
    // ═══════════════════════════════════════════════════════════════════════════
    await SavingsGoal.bulkCreate([
      { userId: john.id, name: 'Vacation Fund', targetAmount: 5000, currentAmount: 2350, currency: Currency.USD, status: SavingsGoalStatus.ACTIVE, targetDate: daysFromNow(180), icon: 'airplane', color: '#3B82F6' },
      { userId: john.id, name: 'Emergency Fund', targetAmount: 10000, currentAmount: 7500, currency: Currency.USD, status: SavingsGoalStatus.ACTIVE, icon: 'shield', color: '#EF4444' },
      { userId: jane.id, name: 'New Laptop', targetAmount: 2000, currentAmount: 2000, currency: Currency.USD, status: SavingsGoalStatus.COMPLETED, completedAt: daysAgo(5), icon: 'laptop', color: '#10B981' },
      { userId: alex.id, name: 'Car Down Payment', targetAmount: 15000, currentAmount: 8200, currency: Currency.USD, status: SavingsGoalStatus.ACTIVE, targetDate: daysFromNow(365), icon: 'car', color: '#F59E0B' },
    ]);
    console.log('Created 4 savings goals');

    // ═══════════════════════════════════════════════════════════════════════════
    // 11. RECURRING PAYMENTS
    // ═══════════════════════════════════════════════════════════════════════════
    await RecurringPayment.bulkCreate([
      { userId: john.id, name: 'Netflix Subscription', amount: 15.99, currency: Currency.USD, frequency: RecurringFrequency.MONTHLY, status: RecurringPaymentStatus.ACTIVE, serviceId: services[4].id, nextExecutionDate: daysFromNow(15), executionCount: 3 },
      { userId: john.id, name: 'Rent to Alex', amount: 500, currency: Currency.USD, frequency: RecurringFrequency.MONTHLY, status: RecurringPaymentStatus.ACTIVE, recipientId: alex.id, nextExecutionDate: daysFromNow(1), executionCount: 6 },
      { userId: jane.id, name: 'Spotify', amount: 9.99, currency: Currency.USD, frequency: RecurringFrequency.MONTHLY, status: RecurringPaymentStatus.ACTIVE, serviceId: services[5].id, nextExecutionDate: daysFromNow(22), executionCount: 12 },
      { userId: alex.id, name: 'Phone bill', amount: 45, currency: Currency.USD, frequency: RecurringFrequency.MONTHLY, status: RecurringPaymentStatus.PAUSED, nextExecutionDate: daysFromNow(10), executionCount: 8 },
    ]);
    console.log('Created 4 recurring payments');

    // ═══════════════════════════════════════════════════════════════════════════
    // 12. NOTIFICATIONS
    // ═══════════════════════════════════════════════════════════════════════════
    await Notification.bulkCreate([
      { userId: john.id, type: NotificationType.TRANSACTION, title: 'Transfer Received', message: 'You received $1,000 from Alex Johnson', isRead: false },
      { userId: john.id, type: NotificationType.LOAN, title: 'Loan Payment Due', message: 'Your next loan payment of $444.24 is due in 15 days', isRead: false },
      { userId: john.id, type: NotificationType.INVESTMENT, title: 'Portfolio Update', message: 'Your AAPL position is up 5% this week', isRead: true },
      { userId: john.id, type: NotificationType.SYSTEM, title: 'Welcome to FinFlow', message: 'Your account is set up and ready to use!', isRead: true },
      { userId: jane.id, type: NotificationType.DEBT, title: 'New Debt Request', message: 'Alex wants to lend you $500 for Concert tickets', isRead: false },
      { userId: jane.id, type: NotificationType.SAVINGS, title: 'Goal Completed!', message: 'Congratulations! You reached your "New Laptop" savings goal!', isRead: true },
      { userId: alex.id, type: NotificationType.TRANSACTION, title: 'Transfer Sent', message: 'You sent $200 to Jane Smith', isRead: true },
      { userId: alex.id, type: NotificationType.SECURITY, title: 'New Login', message: 'New login detected from Chrome on Windows', isRead: false },
      { userId: maria.id, type: NotificationType.SYSTEM, title: 'KYC Verified', message: 'Your identity has been verified successfully', isRead: true },
    ]);
    console.log('Created 9 notifications');

    // ═══════════════════════════════════════════════════════════════════════════
    // 13. KYC RECORDS
    // ═══════════════════════════════════════════════════════════════════════════
    await KycRecord.bulkCreate([
      { userId: john.id, status: KycStatus.VERIFIED, documentType: 'passport', documentNumber: 'US123456789', fullName: 'John Michael Doe', dateOfBirth: new Date('1990-03-15'), nationality: 'American', submittedAt: daysAgo(90), verifiedAt: daysAgo(88) },
      { userId: jane.id, status: KycStatus.VERIFIED, documentType: 'driver_license', documentNumber: 'DL987654321', fullName: 'Jane Elizabeth Smith', dateOfBirth: new Date('1992-07-22'), nationality: 'American', submittedAt: daysAgo(60), verifiedAt: daysAgo(58) },
      { userId: alex.id, status: KycStatus.PENDING, documentType: 'passport', documentNumber: 'UK555444333', fullName: 'Alexander James Johnson', dateOfBirth: new Date('1988-11-05'), nationality: 'British', submittedAt: daysAgo(3) },
      { userId: maria.id, status: KycStatus.VERIFIED, documentType: 'national_id', documentNumber: 'ES112233445', fullName: 'Maria Elena Garcia', dateOfBirth: new Date('1995-01-30'), nationality: 'Spanish', submittedAt: daysAgo(45), verifiedAt: daysAgo(43) },
    ]);
    console.log('Created 4 KYC records');

    // ═══════════════════════════════════════════════════════════════════════════
    console.log('\n✓ Seed completed successfully!');
    console.log('─────────────────────────────────────────');
    console.log('Admin:  admin@finflow.com / password123');
    console.log('Users:  john@example.com  / password123');
    console.log('        jane@example.com  / password123');
    console.log('        alex@example.com  / password123');
    console.log('        maria@example.com / password123');
    console.log('PIN for all users: 1234');
    console.log('─────────────────────────────────────────');

    process.exit(0);
  } catch (error: any) {
    console.error('Seed failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

seed();
