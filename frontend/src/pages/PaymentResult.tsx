import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useThemeStore } from '@/stores/useThemeStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { userService } from '@/services/userService';
import { API_URL } from '@/lib/apiUrl';
import axios from 'axios';

const MAX_POLL_ATTEMPTS = 20;
const POLL_INTERVAL_MS = 3000;

export default function PaymentResult() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { theme } = useThemeStore();
  const { updateUser } = useAuthStore();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const attemptsRef = useRef(0);

  useEffect(() => {
    const tempPaymentId = searchParams.get('tempPaymentId');
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (!tempPaymentId) {
      setStatus('error');
      setMessage('ID платежа не найден');
      return;
    }

    const checkPayment = async () => {
      if (cancelled) return;

      try {
        const response = await axios.get(
          `${API_URL}/api/payment/temp/${tempPaymentId}`
        );

        if (cancelled) return;

        if (response.data.success) {
          const payment = response.data.data;

          if (payment.paid && payment.status === 'succeeded') {
            setStatus('success');
            setMessage('Оплата прошла успешно! Подписка активирована.');

            const token = useAuthStore.getState().token;
            if (token) {
              const profile = await userService.getProfile(token);
              if (profile.success && profile.data) {
                updateUser(profile.data);
              } else {
                const subscriptionType = payment.metadata?.subscriptionType || 'PREMIUM';
                updateUser({ subscriptionStatus: subscriptionType });
              }
            }
          } else if (payment.status === 'canceled') {
            setStatus('error');
            setMessage('Платеж был отменен');
          } else {
            attemptsRef.current += 1;
            if (attemptsRef.current >= MAX_POLL_ATTEMPTS) {
              setStatus('error');
              setMessage('Превышено время ожидания подтверждения платежа');
              return;
            }
            setStatus('loading');
            setMessage('Ожидание подтверждения платежа...');
            timeoutId = setTimeout(checkPayment, POLL_INTERVAL_MS);
          }
        } else {
          setStatus('error');
          setMessage('Не удалось проверить статус платежа');
        }
      } catch (error) {
        if (cancelled) return;
        console.error('Payment check error:', error);
        setStatus('error');
        setMessage('Ошибка при проверке платежа');
      }
    };

    attemptsRef.current = 0;
    checkPayment();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [searchParams, updateUser]);

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className={`max-w-md w-full rounded-3xl shadow-2xl p-8 text-center ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        {status === 'loading' && (
          <>
            <div className="w-20 h-20 mx-auto mb-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            </div>
            <h1 className={`text-2xl font-bold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Проверка платежа...
            </h1>
            <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
              {message || 'Пожалуйста, подождите'}
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-20 h-20 mx-auto mb-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className={`text-2xl font-bold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Оплата успешна!
            </h1>
            <p className={`mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              {message}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/profile')}
                className="w-full bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700 transition-all hover:shadow-lg"
              >
                Перейти в профиль
              </button>
              <button
                onClick={() => navigate('/')}
                className={`w-full py-3 rounded-2xl font-medium transition-all ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                На главную
              </button>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-20 h-20 mx-auto mb-6 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <h1 className={`text-2xl font-bold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Ошибка оплаты
            </h1>
            <p className={`mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              {message}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/subscription')}
                className="w-full bg-blue-600 text-white py-3 rounded-2xl font-medium hover:bg-blue-700 transition-all hover:shadow-lg"
              >
                Попробовать снова
              </button>
              <button
                onClick={() => navigate('/')}
                className={`w-full py-3 rounded-2xl font-medium transition-all ${
                  theme === 'dark'
                    ? 'bg-gray-700 text-white hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                На главную
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
