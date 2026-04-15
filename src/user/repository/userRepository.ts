import { Op } from 'sequelize';
import User, { UserCreationAttributes } from '../models/User';

export class UserRepository {
  async create(userData: UserCreationAttributes): Promise<User> {
    return await User.create(userData);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return await User.findByPk(id);
  }

  async findAll(): Promise<User[]> {
    return await User.findAll({ order: [['createdAt', 'DESC']] });
  }

  async update(
    id: string,
    data: Partial<UserCreationAttributes>
  ): Promise<User | null> {
    await User.update(data, { where: { id } });
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const count = await User.destroy({ where: { id } });
    return count > 0;
  }

  async updateBalance(id: string, amount: number, t?: any): Promise<void> {
    const user = await User.findByPk(id, { transaction: t });
    if (user) {
      user.balance = Number(user.balance) + Number(amount);
      await user.save({ transaction: t });
    }
  }

  async updateRefreshToken(id: string, token: string | null): Promise<void> {
    await User.update({ refreshToken: token ?? undefined }, { where: { id } });
  }

  async incrementLoginAttempts(id: string): Promise<void> {
    const user = await User.findByPk(id);
    if (user) {
      user.loginAttempts = user.loginAttempts + 1;
      await user.save();
    }
  }

  async resetLoginAttempts(id: string): Promise<void> {
    await User.update(
      { loginAttempts: 0, lockedUntil: undefined },
      { where: { id } }
    );
  }
}

export default new UserRepository();
