import cors from 'cors';
import http from 'http';
import dotenv from 'dotenv';
import express from 'express';
import mainRouter from './router';
import cookieParser from 'cookie-parser';
import db from '../shared/config/database';

// Import all models to ensure they're registered with Sequelize
import User from './user/models/User';
import Card from './card/models/Card';
import Transaction from './transaction/model/Transaction';
import Service from './service/models/Service';
import Beneficiary from './beneficiary/models/Beneficiary';
import Portfolio from './investment/models/Portfolio';
import Trade from './investment/models/Trade';
import Loan from './loan/models/Loan';
import LoanRepayment from './loan/models/LoanRepayment';
import Debt from './debt/models/Debt';
import Contact from './contact/models/Contact';
import SavingsGoal from './savings/models/SavingsGoal';
import RecurringPayment from './recurring/models/RecurringPayment';
import Notification from './notification/models/Notification';
import KycRecord from './kyc/models/KycRecord';

import { setupAssociations } from '../shared/models/associations';

// Initialize price cache (starts background refresh)
import '../shared/services/priceCache';

dotenv.config();

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  process.env.ADMIN_URL || 'http://localhost:3001',
  process.env.BACKEND_URL || 'http://localhost:5000',
];
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/v1/', mainRouter);

// Initialize database and start server
const startServer = async () => {
  try {
    // Authenticate database connection
    await db.authenticate();
    console.log('Database connection established');

    setupAssociations();

    // Sync database models with database schema
    await db.sync({ force: false, alter: false });
    console.log('Database synchronized successfully');

    server.listen(PORT, () => {
      console.log(`Server successfully started and running on port ${PORT}`);
    });
  } catch (error: any) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer().then(() => console.log('Server started'));
