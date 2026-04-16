import Contact from '../models/Contact';

export class ContactRepository {
  async create(data: any): Promise<Contact> {
    return await Contact.create(data);
  }

  async findByUser(userId: string): Promise<Contact[]> {
    return await Contact.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findByUserAndContact(
    userId: string,
    contactUserId: string
  ): Promise<Contact | null> {
    return await Contact.findOne({
      where: { userId, contactUserId },
    });
  }

  async findById(id: string): Promise<Contact | null> {
    return await Contact.findByPk(id);
  }

  async update(id: string, data: any): Promise<void> {
    await Contact.update(data, { where: { id } });
  }

  async delete(id: string): Promise<void> {
    await Contact.destroy({ where: { id } });
  }
}

export default new ContactRepository();
