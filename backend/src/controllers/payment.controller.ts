import { Request, Response } from 'express';
import { paymentService } from '../services/payment.service.js';
import { env } from '../config/env.js';

/**
 * Создать тестовый платеж
 */
export const createTestPayment = async (req: Request, res: Response) => {
  try {
    const { amount, description, subscriptionType } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount',
      });
    }

    if (!paymentService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Payment service not configured',
      });
    }

    const returnUrl = `${env.FRONTEND_URL}/payment/result`;
    
    const payment = await paymentService.createPayment(
      amount,
      description || 'Test payment',
      returnUrl,
      {
        userId: req.user!.id,
        subscriptionType: subscriptionType || 'PREMIUM',
        type: 'subscription',
      }
    );

    console.log('Payment created:', {
      paymentId: payment.id,
      status: payment.status,
      userId: req.user?.id,
    });

    res.json({
      success: true,
      data: {
        paymentId: payment.id,
        confirmationUrl: payment.confirmation?.confirmation_url,
        amount: payment.amount,
        status: payment.status,
        metadata: payment.metadata,
      },
    });
  } catch (error: any) {
    console.error('Create payment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create payment',
    });
  }
};

/**
 * Получить платеж по временному ID (из metadata)
 */
export const getPaymentByTempId = async (req: Request, res: Response) => {
  try {
    const { tempPaymentId } = req.params;

    if (!tempPaymentId) {
      return res.status(400).json({
        success: false,
        message: 'Temporary payment ID required',
      });
    }

    if (!paymentService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Payment service not configured',
      });
    }

    const payment = await paymentService.getPaymentByTempId(tempPaymentId);

    res.json({
      success: true,
      data: {
        paymentId: payment.id,
        status: payment.status,
        amount: payment.amount,
        paid: payment.paid,
        createdAt: payment.created_at,
        metadata: payment.metadata,
      },
    });
  } catch (error: any) {
    console.error('Get payment by temp ID error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get payment',
    });
  }
};

/**
 * Проверить статус платежа
 */
export const checkPayment = async (req: Request, res: Response) => {
  try {
    const { paymentId } = req.params;

    if (!paymentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID required',
      });
    }

    if (!paymentService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'Payment service not configured',
      });
    }

    const payment = await paymentService.getPayment(paymentId);

    res.json({
      success: true,
      data: {
        paymentId: payment.id,
        status: payment.status,
        amount: payment.amount,
        paid: payment.paid,
        createdAt: payment.created_at,
        metadata: payment.metadata,
      },
    });
  } catch (error: any) {
    console.error('Check payment error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to check payment',
    });
  }
};

/**
 * Получить статус конфигурации платежей
 */
export const getPaymentStatus = async (req: Request, res: Response) => {
  try {
    const isConfigured = paymentService.isConfigured();

    res.json({
      success: true,
      data: {
        configured: isConfigured,
        testMode: env.YOOKASSA_SECRET_KEY?.startsWith('test_'),
      },
    });
  } catch (error: any) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get payment status',
    });
  }
};
