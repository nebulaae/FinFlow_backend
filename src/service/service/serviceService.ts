import { v4 as uuidv4 } from 'uuid';
import db from '../../../shared/config/database';
import serviceRepository from '../repository/serviceRepository';
import userRepository from '../../user/repository/userRepository';
import transactionRepository from '../../transaction/repository/transactionRepository';
import {
  AppError,
  InsufficientFundsError,
} from '../../../shared/utils/errorHandler';
import {
  TransactionType,
  TransactionStatus,
  Currency,
  ServiceCategory,
} from '../../../shared/types/types';

export class PaymentService {
  async getActiveServices(category?: ServiceCategory) {
    return await serviceRepository.findActive(category);
  }

  async payForService(
    userId: string,
    serviceId: string,
    amount: number,
    accountNumber: string
  ) {
    const service = await serviceRepository.findById(serviceId);
    if (!service) throw new AppError('Service not found or inactive', 404);

    if (amount < service.minAmount || amount > service.maxAmount) {
      throw new AppError(
        `Amount must be between ${service.minAmount} and ${service.maxAmount}`,
        400
      );
    }
    if (service.requiresAccountNumber && !accountNumber) {
      throw new AppError(
        `${service.accountNumberLabel || 'Account number'} is required`,
        400
      );
    }

    // Расчет комиссии
    const fee = (amount * Number(service.feePercent)) / 100;
    const totalDeduction = amount + fee;

    const t = await db.transaction();

    try {
      const user = await userRepository.findById(userId);
      if (!user) throw new AppError('User not found', 404);
      if (Number(user.balance) < totalDeduction)
        throw new InsufficientFundsError();

      const balanceBefore = Number(user.balance);
      const balanceAfter = balanceBefore - totalDeduction;

      // 1. Списание средств пользователя
      await userRepository.updateBalance(userId, -totalDeduction, t);

      // 2. Создание записи о транзакции (платеж провайдеру)
      const transaction = await transactionRepository.create(
        {
          referenceId:
            `PAY-${Date.now()}-${uuidv4().slice(0, 4)}`.toUpperCase(),
          senderId: userId,
          type: TransactionType.PAYMENT,
          status: TransactionStatus.COMPLETED,
          amount: totalDeduction,
          fee,
          netAmount: amount, // сумма ушедшая провайдеру
          currency: user.currency || Currency.USD,
          serviceName: service.name,
          serviceCategory: service.category,
          metadata: JSON.stringify({ accountNumber }),
          balanceBefore,
          balanceAfter,
          description: `Payment for ${service.name} (${accountNumber})`,
        },
        t
      );

      await t.commit();
      return transaction;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

export default new PaymentService();
