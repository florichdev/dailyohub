import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';

export default function Privacy() {
  const { theme } = useThemeStore();

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link
          to="/"
          className={`inline-flex items-center gap-2 mb-6 ${
            theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
          На главную
        </Link>

        <div className={`rounded-2xl shadow-xl p-4 sm:p-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <h1 className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-6 break-words ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Политика конфиденциальности
          </h1>

          <div className={`space-y-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Последнее обновление: {new Date().toLocaleDateString('ru-RU')}
            </p>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                1. Общие положения
              </h2>
              <p>
                Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных 
                пользователей сервиса DailyoHub (далее — «Сервис»).
              </p>
              <p className="mt-2">
                <strong>Оператор:</strong> Самозанятый Флорич Вадим Сергеевич<br />
                <strong>ИНН:</strong> 237400684641<br />
                <strong>Адрес:</strong> г. Краснодар, Российская Федерация
              </p>
              <p className="mt-2">
                <strong>Контакт:</strong> Telegram @florichdev
              </p>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                2. Какие данные мы собираем
              </h2>
              <p>При использовании Сервиса мы можем собирать следующую информацию:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Email адрес (при регистрации)</li>
                <li>Имя пользователя</li>
                <li>Аватар (при загрузке)</li>
                <li>Данные профиля из социальных сетей (при авторизации через Google, GitHub, Telegram)</li>
                <li>История использования инструментов</li>
                <li>Избранные инструменты</li>
                <li>IP-адрес и технические данные браузера (для обеспечения безопасности)</li>
              </ul>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                3. Цели обработки данных
              </h2>
              <p>Мы используем собранные данные для:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Предоставления доступа к функциям Сервиса</li>
                <li>Идентификации пользователей</li>
                <li>Улучшения качества Сервиса</li>
                <li>Связи с пользователями по вопросам использования Сервиса</li>
                <li>Обеспечения безопасности и предотвращения мошенничества</li>
              </ul>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                4. Хранение и защита данных
              </h2>
              <p>
                Мы принимаем необходимые организационные и технические меры для защиты персональных данных 
                от несанкционированного доступа, изменения, раскрытия или уничтожения.
              </p>
              <p className="mt-2">
                Данные хранятся на защищенных серверах на территории Российской Федерации.
              </p>
              <p className="mt-2">
                Данные хранятся в течение срока, необходимого для достижения целей обработки, 
                или до момента удаления аккаунта пользователем.
              </p>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                5. Cookies и аналитика
              </h2>
              <p>
                Сервис использует cookies для обеспечения функциональности (авторизация, сохранение настроек) 
                и улучшения пользовательского опыта.
              </p>
              <p className="mt-2">
                Мы можем использовать сервисы веб-аналитики для улучшения качества Сервиса. 
                Эти сервисы собирают обезличенные данные о посещениях и использовании сайта.
              </p>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                6. Передача данных третьим лицам
              </h2>
              <p>
                Мы не передаем ваши персональные данные третьим лицам, за исключением случаев:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Получения вашего явного согласия</li>
                <li>Требования законодательства РФ</li>
                <li>Использования сервисов OAuth (Google, GitHub, Telegram) для авторизации</li>
              </ul>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                7. Права пользователей
              </h2>
              <p>Вы имеете право:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Получать информацию о ваших персональных данных</li>
                <li>Требовать исправления неточных данных</li>
                <li>Требовать удаления ваших данных</li>
                <li>Отозвать согласие на обработку данных</li>
                <li>Получить копию ваших данных</li>
              </ul>
              <p className="mt-2">
                Для реализации этих прав обращайтесь в Telegram: @florichdev
              </p>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                8. Изменения в политике
              </h2>
              <p>
                Мы оставляем за собой право вносить изменения в настоящую Политику конфиденциальности. 
                Актуальная версия всегда доступна на данной странице.
              </p>
            </section>

            <section>
              <h2 className={`text-2xl font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                9. Контакты
              </h2>
              <p>
                По вопросам, связанным с обработкой персональных данных, обращайтесь:
              </p>
              <p className="mt-2">
                Telegram: @florichdev
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
