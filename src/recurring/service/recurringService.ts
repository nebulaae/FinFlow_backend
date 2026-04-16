import recurringRepository from '../repository/recurringRepository';
import {
  AppError,
  NotFoundError,
  ValidationError,
} from '../../../shared/utils/errorHandler';
import {
  RecurringFrequency,
  RecurringPaymentStatus,
  Currency,
} from '../../../shared/types/types';

export class RecurringService {
  async createRecurring(userId: string, data: any) {
    if (!data.name) throw new ValidationError('Name is required');
    if (!data.amount || data.amount <= 0)
      throw new ValidationError('Valid amount is required');
    if (!data.frequency) throw new ValidationError('Frequency is required');

    const nextExecution = data.nextExecutionDate
      ? new Date(data.nextExecutionDate)
      : this.calculateNextExecution(data.frequency);

    const payment = await recurringRepository.create({
      userId,
      name: data.name,
      amount: data.amount,
      currency: data.currency || Currency.USD,
      frequency: data.frequency,
      status: RecurringPaymentStatus.ACTIVE,
      recipientId: data.recipientId,
      serviceId: data.serviceId,
      accountNumber: data.accountNumber,
      nextExecutionDate: nextExecution,
      executionCount: 0,
      maxExecutions: data.maxExecutions,
    });

    return payment;
  }

  async getUserRecurring(userId: string) {
    return await recurringRepository.findByUser(userId);
  }

  async pauseRecurring(userId: string, paymentId: string) {
    const payment = await recurringRepository.findByIdAndUser(
      paymentId,
      userId
    );
    if (!payment) throw new NotFoundError('Recurring payment');
    if (payment.status !== RecurringPaymentStatus.ACTIVE)
      throw new AppError('Payment is not active', 400);

    await recurringRepository.update(paymentId, {
      status: RecurringPaymentStatus.PAUSED,
    });
    return { message: 'Recurring payment paused' };
  }

  async resumeRecurring(userId: string, paymentId: string) {
    const payment = await recurringRepository.findByIdAndUser(
      paymentId,
      userId
    );
    if (!payment) throw new NotFoundError('Recurring payment');
    if (payment.status !== RecurringPaymentStatus.PAUSED)
      throw new AppError('Payment is not paused', 400);

    const nextExecution = this.calculateNextExecution(payment.frequency);
    await recurringRepository.update(paymentId, {
      status: RecurringPaymentStatus.ACTIVE,
      nextExecutionDate: nextExecution,
    });
    return { message: 'Recurring payment resumed' };
  }

  async cancelRecurring(userId: string, paymentId: string) {
    const payment = await recurringRepository.findByIdAndUser(
      paymentId,
      userId
    );
    if (!payment) throw new NotFoundError('Recurring payment');

    await recurringRepository.update(paymentId, {
      status: RecurringPaymentStatus.CANCELLED,
    });
    return { message: 'Recurring payment cancelled' };
  }

  async deleteRecurring(userId: string, paymentId: string) {
    const payment = await recurringRepository.findByIdAndUser(
      paymentId,
      userId
    );
    if (!payment) throw new NotFoundError('Recurring payment');
    await recurringRepository.delete(paymentId);
    return { message: 'Recurring payment deleted' };
  }

  private calculateNextExecution(frequency: RecurringFrequency): Date {
    const now = new Date();
    switch (frequency) {
      case RecurringFrequency.DAILY:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
      case RecurringFrequency.WEEKLY:
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      case RecurringFrequency.MONTHLY:
        const next = new Date(now);
        next.setMonth(next.getMonth() + 1);
        return next;
      case RecurringFrequency.YEARLY:
        const yearly = new Date(now);
        yearly.setFullYear(yearly.getFullYear() + 1);
        return yearly;
      default:
        return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }
  }
}

export default new RecurringService();
