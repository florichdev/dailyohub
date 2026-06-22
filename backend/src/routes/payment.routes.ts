import express from 'express';
import { createTestPayment, checkPayment, getPaymentStatus, getPaymentByTempId } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

// Получить статус конфигурации платежей (публичный)
router.get('/status', getPaymentStatus);

// Webhook от ЮКасса (публичный)
router.post('/webhook', async (req, res) => {
  const { handleYooKassaWebhook } = await import('../controllers/webhook.controller.js');
  return handleYooKassaWebhook(req, res);
});

// Получить платеж по временному ID (публичный для возврата с ЮКасса)
router.get('/temp/:tempPaymentId', getPaymentByTempId);

// Создать тестовый платеж (требует авторизации)
router.post('/create', authenticate, createTestPayment);

// Проверить статус платежа (требует авторизации)
router.get('/:paymentId', authenticate, checkPayment);

export default router;
