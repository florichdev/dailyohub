import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASSWORD,
  },
  connectionTimeout: 10000, // 10 секунд вместо 60
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

function useResend(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

/**
 * Send email
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  if (useResend()) {
    const { sendEmail: sendViaResend } = await import('./email-resend.service.js');
    return sendViaResend(options);
  }

  try {
    console.log(`[EMAIL] Sending email to ${options.to} via SMTP...`);

    const info = await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    
    console.log(`[EMAIL] Email sent successfully to ${options.to}`);
    console.log(`[EMAIL] Message ID: ${info.messageId}`);
  } catch (error) {
    console.error('[EMAIL] Failed to send email to', options.to);
    console.error('[EMAIL] Error:', error instanceof Error ? error.message : error);
    throw new Error('EMAIL_SEND_FAILED');
  }
}

/**
 * Send email verification code
 */
export async function sendEmailVerification(
  email: string,
  username: string,
  code: string
): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6; 
          color: #0f172a;
          background-color: #f8fafc;
          padding: 20px;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        .header { 
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white; 
          padding: 40px 30px;
          text-align: center;
        }
        .header h1 {
          font-size: 28px;
          font-weight: 600;
          margin: 0;
        }
        .content { 
          padding: 40px 30px;
          background: white;
        }
        .content p {
          margin-bottom: 16px;
          color: #334155;
          font-size: 15px;
        }
        .code-container {
          background: #eff6ff;
          border: 2px solid #3b82f6;
          border-radius: 12px;
          padding: 30px;
          margin: 30px 0;
          text-align: center;
        }
        .code { 
          font-size: 36px; 
          font-weight: 700;
          letter-spacing: 12px;
          color: #3b82f6;
          font-family: 'Courier New', monospace;
        }
        .info-box {
          background: #f8fafc;
          border-left: 4px solid #3b82f6;
          padding: 16px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .info-box p {
          margin: 0;
          font-size: 14px;
          color: #475569;
        }
        .footer { 
          text-align: center; 
          padding: 30px;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .footer p {
          font-size: 13px;
          color: #64748b;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Добро пожаловать в DailyoHub</h1>
        </div>
        <div class="content">
          <p>Привет, <strong>${username}</strong>!</p>
          <p>Спасибо за регистрацию в DailyoHub. Для завершения регистрации введите код подтверждения:</p>
          <div class="code-container">
            <div class="code">${code}</div>
          </div>
          <div class="info-box">
            <p><strong>Важно:</strong> Код действителен 15 минут. Если вы не регистрировались на нашем сайте, просто проигнорируйте это письмо.</p>
          </div>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} DailyoHub. Все права защищены.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  await sendEmail({
    to: email,
    subject: 'Подтверждение email - DailyoHub',
    html,
    text: `Привет, ${username}! Ваш код подтверждения: ${code}. Код действителен 15 минут.`,
  });
}

/**
 * Send password reset code
 */
export async function sendPasswordResetEmail(
  email: string,
  username: string,
  code: string
): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6; 
          color: #0f172a;
          background-color: #f8fafc;
          padding: 20px;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        .header { 
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white; 
          padding: 40px 30px;
          text-align: center;
        }
        .header h1 {
          font-size: 28px;
          font-weight: 600;
          margin: 0;
        }
        .content { 
          padding: 40px 30px;
          background: white;
        }
        .content p {
          margin-bottom: 16px;
          color: #334155;
          font-size: 15px;
        }
        .code-container {
          background: #eff6ff;
          border: 2px solid #3b82f6;
          border-radius: 12px;
          padding: 30px;
          margin: 30px 0;
          text-align: center;
        }
        .code { 
          font-size: 36px; 
          font-weight: 700;
          letter-spacing: 12px;
          color: #3b82f6;
          font-family: 'Courier New', monospace;
        }
        .warning-box {
          background: #fef3c7;
          border-left: 4px solid #f59e0b;
          padding: 16px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .warning-box p {
          margin: 0;
          font-size: 14px;
          color: #92400e;
        }
        .footer { 
          text-align: center; 
          padding: 30px;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .footer p {
          font-size: 13px;
          color: #64748b;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Сброс пароля</h1>
        </div>
        <div class="content">
          <p>Привет, <strong>${username}</strong>!</p>
          <p>Мы получили запрос на сброс пароля для вашего аккаунта. Используйте код ниже для продолжения:</p>
          <div class="code-container">
            <div class="code">${code}</div>
          </div>
          <div class="warning-box">
            <p><strong>Важно:</strong> Код действителен 15 минут. Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо - ваш аккаунт в безопасности.</p>
          </div>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} DailyoHub. Все права защищены.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  await sendEmail({
    to: email,
    subject: 'Сброс пароля - DailyoHub',
    html,
    text: `Привет, ${username}! Ваш код для сброса пароля: ${code}. Код действителен 15 минут.`,
  });
}

/**
 * Send password changed confirmation
 */
export async function sendPasswordChangedEmail(
  email: string,
  username: string
): Promise<void> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6; 
          color: #0f172a;
          background-color: #f8fafc;
          padding: 20px;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        .header { 
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white; 
          padding: 40px 30px;
          text-align: center;
        }
        .header h1 {
          font-size: 28px;
          font-weight: 600;
          margin: 0;
        }
        .content { 
          padding: 40px 30px;
          background: white;
        }
        .content p {
          margin-bottom: 16px;
          color: #334155;
          font-size: 15px;
        }
        .success-icon {
          text-align: center;
          margin: 30px 0;
        }
        .success-icon svg {
          width: 64px;
          height: 64px;
        }
        .info-box {
          background: #dbeafe;
          border-left: 4px solid #3b82f6;
          padding: 16px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .info-box p {
          margin: 0;
          font-size: 14px;
          color: #1e40af;
        }
        .security-note {
          background: #f8fafc;
          padding: 16px;
          margin: 20px 0;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }
        .security-note p {
          margin: 0;
          font-size: 14px;
          color: #475569;
        }
        .footer { 
          text-align: center; 
          padding: 30px;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .footer p {
          font-size: 13px;
          color: #64748b;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Пароль успешно изменен</h1>
        </div>
        <div class="content">
          <p>Привет, <strong>${username}</strong>!</p>
          <p>Ваш пароль был успешно изменен.</p>
          <div class="info-box">
            <p><strong>Детали изменения:</strong> Пароль был изменен ${new Date().toLocaleString('ru-RU')}. Все активные сеансы были завершены для обеспечения безопасности вашего аккаунта.</p>
          </div>
          <div class="security-note">
            <p><strong>Это были не вы?</strong> Если вы не меняли пароль, немедленно свяжитесь с нашей службой поддержки для защиты вашего аккаунта.</p>
          </div>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} DailyoHub. Все права защищены.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  await sendEmail({
    to: email,
    subject: 'Пароль изменен - DailyoHub',
    html,
    text: `Привет, ${username}! Ваш пароль был успешно изменен ${new Date().toLocaleString('ru-RU')}.`,
  });
}
