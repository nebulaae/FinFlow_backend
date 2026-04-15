import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const isTest = process.env.NODE_ENV === 'test';

const db = new Sequelize({
  dialect: 'sqlite',
  storage: isTest ? ':memory:' : process.env.DB_STORAGE || './finflow.sqlite',
  logging: isTest
    ? false
    : process.env.NODE_ENV === 'development'
      ? console.log
      : false,
  define: {
    timestamps: true,
    underscored: false,
  },
});

export default db;
