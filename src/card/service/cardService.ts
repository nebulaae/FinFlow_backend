import cardRepository from '../repository/cardRepository';
import userRepository from '../../user/repository/userRepository';
import { AppError, NotFoundError } from '../../../shared/utils/errorHandler';
import { CardType, CardStatus, Currency } from '../../../shared/types/types';

export class CardService {
  async issueVirtualCard(userId: string) {
    // Get user for cardholder name
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');

    // Генерация моковых данных для карты (в реальном приложении интеграция с процессингом)
    const cardNumber =
      '4000' +
      Math.floor(100000000000 + Math.random() * 900000000000).toString();
    const cardNumberLast4 = cardNumber.slice(-4);
    const cvv = Math.floor(100 + Math.random() * 900).toString();

    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 3);
    const expiryMonth = expiryDate.getMonth() + 1;
    const expiryYear = expiryDate.getFullYear();

    const card = await cardRepository.create({
      userId,
      cardNumber,
      cardNumberLast4,
      cardHolder: `${user.firstName} ${user.lastName}`,
      expiryMonth,
      expiryYear,
      cvv,
      type: CardType.VIRTUAL,
      status: CardStatus.ACTIVE,
      currency: user.currency || Currency.USD,
      color: '#4F46E5', // default indigo
      isDefault: false,
      dailyLimit: 5000,
      monthlyLimit: 50000,
      dailySpent: 0,
      monthlySpent: 0,
    });

    return card;
  }

  async getUserCards(userId: string) {
    return await cardRepository.findByUserId(userId);
  }

  async blockCard(userId: string, cardId: string) {
    const card = await cardRepository.findByIdAndUser(cardId, userId);
    if (!card) throw new AppError('Card not found', 404);
    if (card.status === CardStatus.BLOCKED)
      throw new AppError('Card is already blocked', 400);

    await cardRepository.updateStatus(cardId, CardStatus.BLOCKED);
    return { message: 'Card blocked successfully' };
  }

  async unblockCard(userId: string, cardId: string) {
    const card = await cardRepository.findByIdAndUser(cardId, userId);
    if (!card) throw new AppError('Card not found', 404);
    if (card.status !== CardStatus.BLOCKED)
      throw new AppError('Card is not blocked', 400);

    await cardRepository.updateStatus(cardId, CardStatus.ACTIVE);
    return { message: 'Card unblocked successfully' };
  }

  async deleteCard(userId: string, cardId: string) {
    const card = await cardRepository.findByIdAndUser(cardId, userId);
    if (!card) throw new AppError('Card not found', 404);

    await cardRepository.delete(cardId);
    return { message: 'Card deleted successfully' };
  }

  async setDefaultCard(userId: string, cardId: string) {
    const card = await cardRepository.findByIdAndUser(cardId, userId);
    if (!card) throw new AppError('Card not found', 404);

    // Unset previous default
    await cardRepository.updateDefault(userId, cardId);
    return { message: 'Default card set successfully' };
  }

  async updateCardLimit(
    userId: string,
    cardId: string,
    dailyLimit?: number,
    monthlyLimit?: number
  ) {
    const card = await cardRepository.findByIdAndUser(cardId, userId);
    if (!card) throw new AppError('Card not found', 404);

    const updates: any = {};
    if (dailyLimit !== undefined) updates.dailyLimit = dailyLimit;
    if (monthlyLimit !== undefined) updates.monthlyLimit = monthlyLimit;

    await cardRepository.update(cardId, updates);
    return { message: 'Card limits updated successfully' };
  }

  async getCardDetails(userId: string, cardId: string) {
    const card = await cardRepository.findByIdAndUser(cardId, userId);
    if (!card) throw new AppError('Card not found', 404);
    return card.toJSON();
  }
}

export default new CardService();
