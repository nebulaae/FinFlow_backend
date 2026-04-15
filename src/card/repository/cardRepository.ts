import Card from '../models/Card';
import { CardType, CardStatus } from '../../../shared/types/types';

export class CardRepository {
  async create(data: any): Promise<any> {
    return await Card.create(data);
  }

  async findByUserId(userId: string): Promise<any[]> {
    return await Card.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findByIdAndUser(id: string, userId: string): Promise<any | null> {
    return await Card.findOne({ where: { id, userId } });
  }

  async findById(id: string): Promise<any | null> {
    return await Card.findByPk(id);
  }

  async updateStatus(id: string, status: CardStatus): Promise<void> {
    await Card.update({ status }, { where: { id } });
  }

  async update(id: string, data: any): Promise<void> {
    await Card.update(data, { where: { id } });
  }

  async updateDefault(userId: string, cardId: string): Promise<void> {
    // Remove default from all user's cards
    await Card.update({ isDefault: false }, { where: { userId } });
    // Set this card as default
    await Card.update({ isDefault: true }, { where: { id: cardId } });
  }

  async delete(id: string): Promise<void> {
    await Card.destroy({ where: { id } });
  }
}

export default new CardRepository();
