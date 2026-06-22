import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Zap, Star } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { userService } from '@/services/userService';
import { API_URL } from '@/lib/apiUrl';
import axios from 'axios';

function canUpgradeTo(
  planId: string,
  status: 'FREE' | 'PREMIUM' | 'PRO' | undefined
): boolean {
  if (planId === 'FREE') return false;
  if (!status || status === 'FREE') return planId === 'PREMIUM' || planId === 'PRO';
  if (status === 'PREMIUM') return planId === 'PRO';
  return false;
}

export default function Subscription() {
  const navigate = useNavigate();
  const { user, isAuthenticated, token, updateUser } = useAuthStore();
  const { theme } = useThemeStore();
  const [selectedPlan, setSelectedPlan] = useState<'PREMIUM' | 'PRO' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !token) return;
    userService.getProfile(token).then((response) => {
      if (response.success && response.data) {
        updateUser(response.data);
      }
    }).catch(() => {});
  }, [isAuthenticated, token, updateUser]);

  const plans = [
    {
      id: 'FREE',
      name: 'Бесплатная',
      price: 0,
      period: 'навсегда',
      icon: Star,
      color: 'green',
      features: [
        'Доступ ко всем базовым инструментам',
        'История расчетов (последние 10)',
        'До 5 избранных инструментов',
        'Реклама на сайте',
        'Базовая поддержка',
      ],
      limitations: [
        'Ограниченная история',
        'Ограниченное избранное',
        'Показ рекламы',
      ],
      current: user?.subscriptionStatus === 'FREE',
    },
    {
      id: 'PREMIUM',
      name: 'Premium',
      price: 299,
      period: 'в месяц',
      icon: Zap,
      color: 'blue',
      features: [
        'Все функции бесплатной версии',
        'Без рекламы',
        'История расчетов (последние 100)',
        'До 50 избранных инструментов',
        'Экспорт результатов в PDF',
        'Приоритетная поддержка',
        'Темы оформления',
      ],
      limitations: [],
      current: user?.subscriptionStatus === 'PREMIUM',
      popular: true,
    },
    {
      id: 'PRO',
      name: 'Pro',
      price: 599,
      period: 'в месяц',
      icon: Crown,
      color: 'yellow',
      features: [
        'Все функции Premium',
        'Неограниченная история расчетов',
        'Неограниченное количество избранного',
        'Расширенная аналитика использования',
        'API доступ для интеграций',
        'Персональный менеджер',
        'Ранний доступ к новым функциям',
        'Приоритет в обработке запросов',
      ],
      limitations: [],
      current: user?.subscriptionStatus === 'PRO',
    },
  ];

  const handleSubscribe = async (planId: string, price: number) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (planId === 'FREE') {
      return;
    }

    setSelectedPlan(planId as 'PREMIUM' | 'PRO');
    setLoading(true);
    setError('');

    try {
      // Получаем токен из store
      const authState = useAuthStore.getState();
      const token = authState.token;
      
      if (!token) {
        setError('Необходимо авторизоваться');
        navigate('/login');
        return;
      }
      
      const response = await axios.post(
        `${API_URL}/api/payment/create`,
        {
          amount: price,
          description: `Подписка ${planId} на 1 месяц`,
          subscriptionType: planId,
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        const { confirmationUrl } = response.data.data;
        
        // Открываем страницу оплаты (tempPaymentId уже в returnUrl)
        window.location.href = confirmationUrl;
      } else {
        setError(response.data.message || 'Ошибка создания платежа');
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.response?.data?.message || 'Ошибка создания платежа. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen py-12 px-4 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Выберите свой план
          </h1>
          <p className={`text-xl max-w-2xl mx-auto ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Получите больше возможностей с Premium или Pro подпиской
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className={`max-w-2xl mx-auto mb-8 px-4 py-3 rounded-lg border ${
            theme === 'dark'
              ? 'bg-red-900/20 border-red-800 text-red-300'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            {error}
          </div>
        )}

        {/* Plans */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isPopular = plan.popular;
            const isPro = plan.id === 'PRO';
            const isFree = plan.id === 'FREE';
            const upgradeable = canUpgradeTo(plan.id, user?.subscriptionStatus);
            const isDisabled = loading || plan.current || !upgradeable;
            
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl shadow-lg overflow-hidden transition-all duration-300 ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                } ${isPopular ? 'ring-2 ring-indigo-600 scale-105' : 'hover:scale-105'} ${isPro ? 'ring-2 ring-yellow-500' : ''} ${isFree ? 'ring-2 ring-green-500' : ''}`}
              >
                {isPopular && (
                  <div className="absolute top-0 right-0 bg-indigo-600 text-white px-4 py-1 text-sm font-medium rounded-bl-lg z-10">
                    Популярный
                  </div>
                )}

                {plan.current && (
                  <div className="absolute top-0 left-0 bg-green-600 text-white px-4 py-1 text-sm font-medium rounded-br-lg z-10">
                    Текущий план
                  </div>
                )}

                <div className="p-8">
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                    plan.color === 'green'
                      ? theme === 'dark' ? 'bg-green-900/30' : 'bg-green-100'
                      : plan.color === 'blue'
                      ? theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
                      : plan.color === 'yellow'
                      ? theme === 'dark' ? 'bg-yellow-900/30' : 'bg-yellow-100'
                      : theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                  }`}>
                    <Icon className={`w-8 h-8 ${
                      plan.color === 'green' ? 'text-green-600' :
                      plan.color === 'blue' ? 'text-blue-600' :
                      plan.color === 'yellow' ? 'text-yellow-600' : 'text-gray-600'
                    }`} />
                  </div>

                  {/* Name */}
                  <h3 className={`text-2xl font-bold mb-2 ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {plan.name}
                  </h3>

                  {/* Price */}
                  <div className="mb-6">
                    <span className={`text-4xl font-bold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {plan.price === 0 ? 'Бесплатно' : `₽${plan.price}`}
                    </span>
                    {plan.price > 0 && (
                      <span className={`ml-2 ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {plan.period}
                      </span>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <Check className={`w-5 h-5 mr-2 flex-shrink-0 mt-0.5 ${
                          theme === 'dark' ? 'text-green-400' : 'text-green-500'
                        }`} />
                        <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Button */}
                  <button
                    onClick={() => handleSubscribe(plan.id, plan.price)}
                    disabled={isDisabled}
                    className={`w-full py-3 px-6 rounded-xl font-medium transition-all duration-200 ${
                      loading
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-gray-500 cursor-wait'
                          : 'bg-gray-100 text-gray-400 cursor-wait'
                        : plan.current
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : !upgradeable
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : plan.id === 'FREE'
                        ? theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        : plan.popular
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl'
                        : isPro
                        ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white hover:from-yellow-600 hover:to-yellow-700 shadow-lg hover:shadow-xl'
                        : theme === 'dark'
                        ? 'bg-gray-700 text-white hover:bg-gray-600'
                        : 'bg-gray-900 text-white hover:bg-gray-800'
                    }`}
                  >
                    {loading && selectedPlan === plan.id
                      ? 'Создание платежа...'
                      : plan.current
                      ? 'Текущий план'
                      : !upgradeable
                      ? user?.subscriptionStatus === 'PRO'
                        ? 'Максимальный план'
                        : 'Недоступно'
                      : user?.subscriptionStatus === 'PREMIUM' && plan.id === 'PRO'
                      ? 'Улучшить до Pro'
                      : plan.id === 'FREE'
                      ? 'Бесплатно'
                      : 'Оплатить подписку'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className={`text-3xl font-bold mb-8 text-center ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Часто задаваемые вопросы
          </h2>

          <div className="space-y-6">
            <div className={`rounded-xl p-6 shadow ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className={`text-lg font-semibold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Как оплатить подписку?
              </h3>
              <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                Оплата производится через ЮКассу. Принимаются банковские карты, электронные кошельки и другие способы оплаты.
              </p>
            </div>

            <div className={`rounded-xl p-6 shadow ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className={`text-lg font-semibold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Можно ли отменить подписку?
              </h3>
              <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                Да, вы можете отменить подписку в любой момент. Доступ к Premium функциям сохранится до конца оплаченного периода.
              </p>
            </div>

            <div className={`rounded-xl p-6 shadow ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className={`text-lg font-semibold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Можно ли перейти с Premium на Pro?
              </h3>
              <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
                Да, вы можете улучшить свой план в любой момент. Разница в стоимости будет пересчитана пропорционально.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        {!isAuthenticated && (
          <div className="mt-12 text-center">
            <p className={`mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Нужно войти в аккаунт для оформления подписки
            </p>
            <button
              onClick={() => navigate('/login')}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              Войти в аккаунт
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
