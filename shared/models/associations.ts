import User from '../../src/user/models/User';
import Card from '../../src/card/models/Card';
import Transaction from '../../src/transaction/model/Transaction'; // fixed: was importing Card instead of Transaction
import Service from '../../src/service/models/Service';
import Beneficiary from '../../src/beneficiary/models/Beneficiary';

export const setupAssociations = (): void => {
  // User → Cards
  User.hasMany(Card, {
    foreignKey: 'userId',
    as: 'cards',
    onDelete: 'CASCADE',
  });
  Card.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // User → Transactions (sender)
  User.hasMany(Transaction, { foreignKey: 'senderId', as: 'sentTransactions' });
  Transaction.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

  // User → Transactions (receiver)
  User.hasMany(Transaction, {
    foreignKey: 'receiverId',
    as: 'receivedTransactions',
  });
  Transaction.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

  // Card → Transactions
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

  // User → Beneficiaries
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
};

export { User, Card, Transaction, Service, Beneficiary };
