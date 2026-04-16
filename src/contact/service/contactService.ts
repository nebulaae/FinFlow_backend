import contactRepository from '../repository/contactRepository';
import userRepository from '../../user/repository/userRepository';
import transactionRepository from '../../transaction/repository/transactionRepository';
import {
  AppError,
  NotFoundError,
  ValidationError,
} from '../../../shared/utils/errorHandler';
import { TransactionStatus } from '../../../shared/types/types';

export class ContactService {
  async addContact(userId: string, identifier: string, nickname?: string) {
    // identifier can be email or userId
    let contactUser;
    if (identifier.includes('@')) {
      contactUser = await userRepository.findByEmail(identifier);
    } else {
      contactUser = await userRepository.findById(identifier);
    }
    if (!contactUser) throw new NotFoundError('User');
    if (contactUser.id === userId)
      throw new ValidationError('Cannot add yourself as contact');

    const existing = await contactRepository.findByUserAndContact(
      userId,
      contactUser.id
    );
    if (existing) throw new AppError('Contact already added', 400);

    const contact = await contactRepository.create({
      userId,
      contactUserId: contactUser.id,
      nickname: nickname || `${contactUser.firstName} ${contactUser.lastName}`,
      isFavorite: false,
    });

    return {
      ...contact.toJSON(),
      contactUser: {
        id: contactUser.id,
        firstName: contactUser.firstName,
        lastName: contactUser.lastName,
        email: contactUser.email,
        avatarUrl: contactUser.avatarUrl,
      },
    };
  }

  async getContacts(userId: string) {
    const contacts = await contactRepository.findByUser(userId);
    const enriched = [];

    for (const contact of contacts) {
      const user = await userRepository.findById(contact.contactUserId);
      if (user) {
        enriched.push({
          ...contact.toJSON(),
          contactUser: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            avatarUrl: user.avatarUrl,
          },
        });
      }
    }

    return enriched;
  }

  async removeContact(userId: string, contactId: string) {
    const contact = await contactRepository.findById(contactId);
    if (!contact || contact.userId !== userId)
      throw new NotFoundError('Contact');
    await contactRepository.delete(contactId);
    return { message: 'Contact removed' };
  }

  async toggleFavorite(userId: string, contactId: string) {
    const contact = await contactRepository.findById(contactId);
    if (!contact || contact.userId !== userId)
      throw new NotFoundError('Contact');
    await contactRepository.update(contactId, {
      isFavorite: !contact.isFavorite,
    });
    return {
      message: `Contact ${contact.isFavorite ? 'unfavorited' : 'favorited'}`,
    };
  }

  // ─── Activity Feed ──────────────────────────────────────────────────────────
  async getContactActivity(userId: string) {
    const contacts = await contactRepository.findByUser(userId);
    const contactUserIds = contacts.map((c) => c.contactUserId);

    const activity: any[] = [];
    for (const contactUserId of contactUserIds.slice(0, 10)) {
      const user = await userRepository.findById(contactUserId);
      if (!user) continue;

      const { rows: txns } = await transactionRepository.findByUserId(
        contactUserId,
        {
          limit: 5,
        }
      );

      const recentTxns = txns
        .filter((tx: any) => tx.status === TransactionStatus.COMPLETED)
        .slice(0, 3)
        .map((tx: any) => ({
          type: tx.type,
          amount: Number(tx.amount),
          description: tx.description,
          date: tx.createdAt,
        }));

      if (recentTxns.length > 0) {
        activity.push({
          user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            avatarUrl: user.avatarUrl,
          },
          recentActivity: recentTxns,
        });
      }
    }

    return activity;
  }
}

export default new ContactService();
