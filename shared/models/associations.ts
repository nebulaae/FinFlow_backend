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

export const setupAssociations = (): void => {
  // ─── User → Cards ───────────────────────────────────────────────────────────
  User.hasMany(Card, {
    foreignKey: 'userId',
    as: 'cards',
    onDelete: 'CASCADE',
  });
  Card.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // ─── User → Transactions (sender/receiver) ───────��────────────────��────────
  User.hasMany(Transaction, { foreignKey: 'senderId', as: 'sentTransactions' });
  Transaction.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
  User.hasMany(Transaction, {
    foreignKey: 'receiverId',
    as: 'receivedTransactions',
  });
  Transaction.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

  // ─── Card → Transactions ────────────────────────────────────────────────────
  Card.hasMany(Transaction, {
    foreignKey: 'senderCardId',
    as: 'sentCardTransactions',
  });
  Transaction.belongsTo(Card, { foreignKey: 'senderCardId', as: 'senderCard' });
  Card.hasMany(Transaction, {
    foreignKey: 'receiverCardId',
    as: 'receiverCardTransactions',
  });
  Transaction.belongsTo(Card, {
    foreignKey: 'receiverCardId',
    as: 'receiverCard',
  });

  // ─── User → Beneficiaries ──────────────────────────────────��───────────────
  User.hasMany(Beneficiary, {
    foreignKey: 'userId',
    as: 'beneficiaries',
    onDelete: 'CASCADE',
  });
  Beneficiary.belongsTo(User, { foreignKey: 'userId', as: 'owner' });
  Beneficiary.belongsTo(User, {
    foreignKey: 'beneficiaryUserId',
    as: 'beneficiaryUser',
  });

  // ─── User → Portfolio ────��───────────────────────────────────��─────────────
  User.hasMany(Portfolio, {
    foreignKey: 'userId',
    as: 'portfolios',
    onDelete: 'CASCADE',
  });
  Portfolio.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // ─── User → Trades ──────���─────────────────────────────────────────────────
  User.hasMany(Trade, {
    foreignKey: 'userId',
    as: 'trades',
    onDelete: 'CASCADE',
  });
  Trade.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Portfolio.hasMany(Trade, { foreignKey: 'portfolioId', as: 'trades' });
  Trade.belongsTo(Portfolio, { foreignKey: 'portfolioId', as: 'portfolio' });

  // ─��─ User → Loans ───────────��─────────────────────────────────────────────
  User.hasMany(Loan, {
    foreignKey: 'userId',
    as: 'loans',
    onDelete: 'CASCADE',
  });
  Loan.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Loan.hasMany(LoanRepayment, {
    foreignKey: 'loanId',
    as: 'repayments',
    onDelete: 'CASCADE',
  });
  LoanRepayment.belongsTo(Loan, { foreignKey: 'loanId', as: 'loan' });
  User.hasMany(LoanRepayment, { foreignKey: 'userId', as: 'loanRepayments' });
  LoanRepayment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // ─── User → Debts ─────────────────────���───────────────────────────────────
  User.hasMany(Debt, { foreignKey: 'lenderId', as: 'lentDebts' });
  Debt.belongsTo(User, { foreignKey: 'lenderId', as: 'lender' });
  User.hasMany(Debt, { foreignKey: 'borrowerId', as: 'borrowedDebts' });
  Debt.belongsTo(User, { foreignKey: 'borrowerId', as: 'borrower' });

  // ─── User → Contacts ─────���────────────────────────────────────────────────
  User.hasMany(Contact, {
    foreignKey: 'userId',
    as: 'contacts',
    onDelete: 'CASCADE',
  });
  Contact.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Contact.belongsTo(User, { foreignKey: 'contactUserId', as: 'contactUser' });

  // ─── User → Savings Goals ─────────────────────────────────────────────────
  User.hasMany(SavingsGoal, {
    foreignKey: 'userId',
    as: 'savingsGoals',
    onDelete: 'CASCADE',
  });
  SavingsGoal.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // ─── User → Recurring Payments ────────���───────────────────────────────────
  User.hasMany(RecurringPayment, {
    foreignKey: 'userId',
    as: 'recurringPayments',
    onDelete: 'CASCADE',
  });
  RecurringPayment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // ─── User → Notifications ─────────────────���───────────────────────────────
  User.hasMany(Notification, {
    foreignKey: 'userId',
    as: 'notifications',
    onDelete: 'CASCADE',
  });
  Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // ─── User → KYC ───────��────────────────────────────────��──────────────────
  User.hasOne(KycRecord, {
    foreignKey: 'userId',
    as: 'kycRecord',
    onDelete: 'CASCADE',
  });
  KycRecord.belongsTo(User, { foreignKey: 'userId', as: 'user' });
};

export {
  User,
  Card,
  Transaction,
  Service,
  Beneficiary,
  Portfolio,
  Trade,
  Loan,
  LoanRepayment,
  Debt,
  Contact,
  SavingsGoal,
  RecurringPayment,
  Notification,
  KycRecord,
};
