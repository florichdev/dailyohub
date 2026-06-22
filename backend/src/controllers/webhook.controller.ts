import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

/**
 * Webhook от ЮКасса для уведомлений о платежах
 */
export const handleYooKassaWebhook = async (req: Request, res: Response) => {
  try {
    const { event, object } = req.body;

    console.log('YooKassa webhook received:', { event, paymentId: object?.id });

    // Обрабатываем успешный платеж
    if (event === 'payment.succeeded' && object) {
      const paymentId = object.id;
      const metadata = object.metadata || {};
      const userId = metadata.userId;
      const subscriptionType = metadata.subscriptionType || 'PREMIUM';

      if (!userId || userId === 'guest') {
        console.error('No valid userId in payment metadata');
        return res.json({ success: true });
      }

      // Проверяем что пользователь существует
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        console.error('User not found:', userId);
        return res.json({ success: true });
      }

      // Активируем подписку
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30); // +30 дней

      await prisma.user.update({
        where: { id: userId },
        data: {
          subscriptionStatus: subscriptionType,
          updatedAt: new Date(),
        },
      });

      await prisma.transaction.updateMany({
        where: { paymentId },
        data: {
          status: 'succeeded',
          updatedAt: new Date(),
        },
      });

      console.log(`Subscription activated for user ${userId}: ${subscriptionType}`);
    }

    // Всегда отвечаем успехом, чтобы ЮКасса не повторяла запрос
    res.json({ success: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    // Все равно отвечаем успехом
    res.json({ success: true });
  }
};
