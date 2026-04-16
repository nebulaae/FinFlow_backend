import { Response, NextFunction } from 'express';
import contactService from '../service/contactService';

export class ContactController {
  async addContact(req: any, res: Response, next: NextFunction) {
    try {
      const { identifier, nickname } = req.body;
      const result = await contactService.addContact(
        req.user.userId,
        identifier,
        nickname
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getContacts(req: any, res: Response, next: NextFunction) {
    try {
      const result = await contactService.getContacts(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async removeContact(req: any, res: Response, next: NextFunction) {
    try {
      const result = await contactService.removeContact(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async toggleFavorite(req: any, res: Response, next: NextFunction) {
    try {
      const result = await contactService.toggleFavorite(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getContactActivity(req: any, res: Response, next: NextFunction) {
    try {
      const result = await contactService.getContactActivity(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new ContactController();
