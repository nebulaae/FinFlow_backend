import fs from 'fs';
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

import { setupAssociations } from '../shared/models/associations';

dotenv.config();

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  process.env.ADMIN_URL || 'http://localhost:3001',
  process.env.BACKEND_URL,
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
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/v1/', mainRouter);
// app.use(express.static(PUBLIC_ROOT));

// Initialize database and start server
const startServer = async () => {
  try {
    // Authenticate database connection
    await db.authenticate();
    console.log('Database connection established');

    setupAssociations();
    
    // Sync database models with database schema
    // For development with SQLite, use force: false to avoid ALTER TABLE issues
    await db.sync({ force: false, alter: false });
    console.log('Database synchronized successfully');

    server.listen(PORT, () => {
      console.log(`Server successfully started and running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer().then((r) => console.log('Server started'));
