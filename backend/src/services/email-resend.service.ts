import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send email using Resend API
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  try {
    console.log(`[EMAIL] Sending email to ${options.to} via Resend...`);
    
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'DailyoHub <onboarding@resend.dev>',
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    if (error) {
      console.error('[EMAIL] Resend API error:', error);
      throw new Error('EMAIL_SEND_FAILED');
    }

    console.log(`[EMAIL] Email sent successfully to ${options.to}`);
    console.log(`[EMAIL] Resend Message ID: ${data?.id}`);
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
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          background: #ffffff;
          border-radius: 8px;
          padding: 40px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 32px;
          font-weight: bold;
          color: #3b82f6;
          margin-bottom: 10px;
        }
        .code-box {
          background: #f3f4f6;
          border: 2px dashed #3b82f6;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
          margin: 30px 0;
        }
        .code {
          font-size: 32px;
          font-weight: bold;
          color: #1f2937;
          letter-spacing: 8px;
          font-family: 'Courier New', monospace;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 14px;
          color: #6b7280;
          text-align: center;
        }
        .button {
          display: inline-block;
          padding: 12px 24px;
          background: #3b82f6;
          color: #ffffff;
          text-decoration: none;
          border-radius: 6px;
          margin: 20px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">DailyoHub</div>
          <h1 style="color: #1f2937; margin: 0;">Подтверждение email</h1>
        </div>
        
        <p>Здравствуйте, <strong>${username}</strong>!</p>
        
        <p>Спасибо за регистрацию на DailyoHub. Для завершения регистрации введите код подтверждения:</p>
        
        <div class="code-box">
          <div class="code">${code}</div>
        </div>
        
        <p>Код действителен в течение <strong>15 минут</strong>.</p>
        
        <p>Если вы не регистрировались на DailyoHub, просто проигнорируйте это письмо.</p>
        
        <div class="footer">
          <p>С уважением,<br>Команда DailyoHub</p>
          <p style="font-size: 12px; color: #9ca3af;">
            Это автоматическое письмо, пожалуйста, не отвечайте на него.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Здравствуйте, ${username}!

Спасибо за регистрацию на DailyoHub.

Ваш код подтверждения: ${code}

Код действителен в течение 15 минут.

Если вы не регистрировались на DailyoHub, просто проигнорируйте это письмо.

С уважением,
Команда DailyoHub
  `;

  await sendEmail({
    to: email,
    subject: 'Подтверждение email - DailyoHub',
    html,
    text,
  });
}

/**
 * Send password reset email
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
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          background: #ffffff;
          border-radius: 8px;
          padding: 40px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 32px;
          font-weight: bold;
          color: #3b82f6;
          margin-bottom: 10px;
        }
        .code-box {
          background: #fef3c7;
          border: 2px dashed #f59e0b;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
          margin: 30px 0;
        }
        .code {
          font-size: 32px;
          font-weight: bold;
          color: #1f2937;
          letter-spacing: 8px;
          font-family: 'Courier New', monospace;
        }
        .warning {
          background: #fef2f2;
          border-left: 4px solid #ef4444;
          padding: 12px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 14px;
          color: #6b7280;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">DailyoHub</div>
          <h1 style="color: #1f2937; margin: 0;">Восстановление пароля</h1>
        </div>
        
        <p>Здравствуйте, <strong>${username}</strong>!</p>
        
        <p>Вы запросили восстановление пароля для вашего аккаунта на DailyoHub.</p>
        
        <p>Используйте этот код для сброса пароля:</p>
        
        <div class="code-box">
          <div class="code">${code}</div>
        </div>
        
        <p>Код действителен в течение <strong>15 минут</strong>.</p>
        
        <div class="warning">
          <strong>⚠️ Важно:</strong> Если вы не запрашивали восстановление пароля, немедленно проигнорируйте это письмо и убедитесь, что ваш аккаунт в безопасности.
        </div>
        
        <div class="footer">
          <p>С уважением,<br>Команда DailyoHub</p>
          <p style="font-size: 12px; color: #9ca3af;">
            Это автоматическое письмо, пожалуйста, не отвечайте на него.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Здравствуйте, ${username}!

Вы запросили восстановление пароля для вашего аккаунта на DailyoHub.

Ваш код для сброса пароля: ${code}

Код действителен в течение 15 минут.

⚠️ Важно: Если вы не запрашивали восстановление пароля, немедленно проигнорируйте это письмо и убедитесь, что ваш аккаунт в безопасности.

С уважением,
Команда DailyoHub
  `;

  await sendEmail({
    to: email,
    subject: 'Восстановление пароля - DailyoHub',
    html,
    text,
  });
}

export async function sendPasswordChangedEmail(
  email: string,
  username: string
): Promise<void> {
  const html = `
    <h2>Пароль изменён</h2>
    <p>Привет, <strong>${username}</strong>!</p>
    <p>Ваш пароль на DailyoHub был успешно изменён ${new Date().toLocaleString('ru-RU')}.</p>
    <p>Если это были не вы — срочно восстановите доступ к аккаунту.</p>
  `;

  await sendEmail({
    to: email,
    subject: 'Пароль изменен - DailyoHub',
    html,
    text: `Привет, ${username}! Ваш пароль был изменён.`,
  });
}
