// src/router.ts
import { Router } from 'express';
import userRouter from './user/user';
import transactionRouter from './transaction/transaction';
import cardRouter from './card/card';
import beneficiaryRouter from './beneficiary/beneficiary';
import serviceRouter from './service/service';
import investmentRouter from './investment/investment';
import loanRouter from './loan/loan';
import debtRouter from './debt/debt';
import contactRouter from './contact/contact';
import savingsRouter from './savings/savings';
import recurringRouter from './recurring/recurring';
import notificationRouter from './notification/notification';
import kycRouter from './kyc/kyc';
import adminRouter from './admin/admin';
import { errorHandler, notFoundHandler } from '../shared/utils/errorHandler';

// Импорт Swagger
import { swaggerUi, swaggerDefinition } from './swagger';

const mainRouter = Router();

// Подключение Swagger UI
mainRouter.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDefinition));

// Health check для Docker/K8s
mainRouter.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Маршруты доменов
mainRouter.use('/users', userRouter);
mainRouter.use('/transactions', transactionRouter);
mainRouter.use('/cards', cardRouter);
mainRouter.use('/beneficiaries', beneficiaryRouter);
mainRouter.use('/services', serviceRouter);
mainRouter.use('/investments', investmentRouter);
mainRouter.use('/loans', loanRouter);
mainRouter.use('/debts', debtRouter);
mainRouter.use('/contacts', contactRouter);
mainRouter.use('/savings', savingsRouter);
mainRouter.use('/recurring', recurringRouter);
mainRouter.use('/notifications', notificationRouter);
mainRouter.use('/kyc', kycRouter);
mainRouter.use('/admin', adminRouter);

// Глобальные обработчики (должны быть в конце)
mainRouter.use(notFoundHandler);
mainRouter.use(errorHandler);

export default mainRouter;
