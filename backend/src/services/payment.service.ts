import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

const YOOKASSA_API = 'https://api.yookassa.ru/v3';

interface PaymentAmount {
  value: string;
  currency: string;
}

interface PaymentConfirmation {
  type: string;
  return_url: string;
}

interface CreatePaymentRequest {
  amount: PaymentAmount;
  confirmation: PaymentConfirmation;
  description: string;
  capture: boolean;
  metadata?: Record<string, any>;
}

interface PaymentResponse {
  id: string;
  status: string;
  amount: PaymentAmount;
  description: string;
  confirmation?: {
    type: string;
    confirmation_url?: string;
  };
  metadata?: Record<string, any>;
  created_at: string;
  paid: boolean;
}

export class PaymentService {
  private shopId: string;
  private secretKey: string;
  private auth: string;

  constructor() {
    this.shopId = env.YOOKASSA_SHOP_ID || '';
    this.secretKey = env.YOOKASSA_SECRET_KEY || '';
    
    if (!this.shopId || !this.secretKey) {
      console.warn('YooKassa credentials not configured');
    }
    
    this.auth = Buffer.from(`${this.shopId}:${this.secretKey}`).toString('base64');
  }

  /**
   * Создать платеж
   */
  async createPayment(
    amount: number,
    description: string,
    returnUrl: string,
    metadata?: Record<string, any>
  ): Promise<PaymentResponse> {
    if (!this.shopId || !this.secretKey) {
      throw new Error('YooKassa not configured');
    }

    try {
      const idempotenceKey = uuidv4();
      
      // Добавляем paymentId в returnUrl заранее (используем idempotenceKey как временный ID)
      const returnUrlWithId = `${returnUrl}?tempPaymentId=${idempotenceKey}`;
      
      const requestData: CreatePaymentRequest = {
        amount: {
          value: amount.toFixed(2),
          currency: 'RUB',
        },
        confirmation: {
          type: 'redirect',
          return_url: returnUrlWithId,
        },
        description,
        capture: true,
        metadata: {
          ...metadata,
          tempPaymentId: idempotenceKey, // Сохраняем для связи
        },
      };

      const response = await axios.post<PaymentResponse>(
        `${YOOKASSA_API}/payments`,
        requestData,
        {
          headers: {
            'Authorization': `Basic ${this.auth}`,
            'Idempotence-Key': idempotenceKey,
            'Content-Type': 'application/json',
          },
        }
      );

      // Сохраняем транзакцию в БД
      await prisma.transaction.create({
        data: {
          paymentId: response.data.id,
          tempPaymentId: idempotenceKey,
          userId: metadata?.userId,
          amount,
          currency: 'RUB',
          status: response.data.status,
          subscriptionType: metadata?.subscriptionType || 'PREMIUM',
          description,
          isTestMode: this.secretKey.startsWith('test_'),
        },
      });

      return response.data;
    } catch (error: any) {
      console.error('YooKassa create payment error:', error.response?.data || error.message);
      throw new Error('Failed to create payment');
    }
  }

  /**
   * Найти платёж по tempPaymentId (возврат с ЮKassa) и активировать подписку
   */
  async getPaymentByTempId(tempPaymentId: string): Promise<PaymentResponse> {
    const transaction = await prisma.transaction.findFirst({
      where: { tempPaymentId },
    });

    if (!transaction) {
      throw new Error('Payment not found');
    }

    const payment = await this.getPayment(transaction.paymentId);

    if (payment.paid && payment.status === 'succeeded' && transaction.userId && transaction.userId !== 'guest') {
      await prisma.user.update({
        where: { id: transaction.userId },
        data: {
          subscriptionStatus: transaction.subscriptionType || 'PREMIUM',
          updatedAt: new Date(),
        },
      });
      console.log(`Subscription activated for user ${transaction.userId}: ${transaction.subscriptionType}`);
    }

    return {
      ...payment,
      metadata: {
        ...payment.metadata,
        subscriptionType: transaction.subscriptionType,
        userId: transaction.userId,
      },
    };
  }

  /**
   * Проверить статус платежа
   */
  async getPayment(paymentId: string): Promise<PaymentResponse> {
    if (!this.shopId || !this.secretKey) {
      throw new Error('YooKassa not configured');
    }

    try {
      const response = await axios.get<PaymentResponse>(
        `${YOOKASSA_API}/payments/${paymentId}`,
        {
          headers: {
            'Authorization': `Basic ${this.auth}`,
            'Content-Type': 'application/json',
          },
        }
      );

      // Обновляем статус транзакции
      await prisma.transaction.updateMany({
        where: { paymentId },
        data: { 
          status: response.data.status,
          updatedAt: new Date(),
        },
      });

      return response.data;
    } catch (error: any) {
      console.error('YooKassa get payment error:', error.response?.data || error.message);
      throw new Error('Failed to get payment');
    }
  }

  /**
   * Отменить платеж
   */
  async cancelPayment(paymentId: string): Promise<PaymentResponse> {
    if (!this.shopId || !this.secretKey) {
      throw new Error('YooKassa not configured');
    }

    try {
      const idempotenceKey = uuidv4();
      
      const response = await axios.post<PaymentResponse>(
        `${YOOKASSA_API}/payments/${paymentId}/cancel`,
        {},
        {
          headers: {
            'Authorization': `Basic ${this.auth}`,
            'Idempotence-Key': idempotenceKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('YooKassa cancel payment error:', error.response?.data || error.message);
      throw new Error('Failed to cancel payment');
    }
  }

  /**
   * Проверить доступность сервиса
   */
  isConfigured(): boolean {
    return !!(this.shopId && this.secretKey);
  }
}

export const paymentService = new PaymentService();
