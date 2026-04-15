// src/router.ts
import { Router } from 'express';
import userRouter from './user/user';
import transactionRouter from './transaction/transaction';
import cardRouter from './card/card';
import beneficiaryRouter from './beneficiary/beneficiary';
import serviceRouter from './service/service';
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

// Глобальные обработчики (должны быть в конце)
mainRouter.use(notFoundHandler);
mainRouter.use(errorHandler);

export default mainRouter;