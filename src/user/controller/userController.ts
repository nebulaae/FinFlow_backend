import { Request, Response, NextFunction } from 'express';
import userService from '../service/userService';

export class UserController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.register(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.login(req.body);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        res
          .status(400)
          .json({ success: false, error: 'Refresh token required' });
        return;
      }
      const result = await userService.refreshToken(refreshToken);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.logout(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.getProfile(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.updateProfile(req.user.userId, req.body);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req: any, res: Response, next: NextFunction) {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await userService.changePassword(
        req.user.userId,
        currentPassword,
        newPassword
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async setPin(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.setPin(req.user.userId, req.body.pin);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deposit(req: any, res: Response, next: NextFunction) {
    try {
      const { amount, note } = req.body;
      const result = await userService.deposit(
        req.user.userId,
        parseFloat(amount),
        note
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async withdraw(req: any, res: Response, next: NextFunction) {
    try {
      const { amount, note } = req.body;
      const result = await userService.withdraw(
        req.user.userId,
        parseFloat(amount),
        note
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getDashboard(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.getDashboard(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // Admin only
  async getAllUsers(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.getAllUsers();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: any, res: Response, next: NextFunction) {
    try {
      const result = await userService.deleteUser(req.params.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();
