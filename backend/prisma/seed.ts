import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Данные категорий и инструментов из конфига
const categoriesData = [
  {
    slug: 'calculators',
    title: 'Калькуляторы',
    description: 'Математические расчеты и вычисления',
    icon: 'Calculator',
    color: 'bg-blue-500',
    order: 0,
  },
  {
    slug: 'converters',
    title: 'Конвертеры',
    description: 'Преобразование единиц измерения',
    icon: 'ArrowLeftRight',
    color: 'bg-green-500',
    order: 1,
  },
  {
    slug: 'health',
    title: 'Здоровье',
    description: 'Калькуляторы для здоровья',
    icon: 'Heart',
    color: 'bg-red-500',
    order: 2,
  },
  {
    slug: 'time',
    title: 'Время',
    description: 'Таймеры и планировщики',
    icon: 'Clock',
    color: 'bg-purple-500',
    order: 3,
  },
  {
    slug: 'education',
    title: 'Образование',
    description: 'Образовательные справочники',
    icon: 'GraduationCap',
    color: 'bg-yellow-500',
    order: 4,
  },
  {
    slug: 'programming',
    title: 'Программирование',
    description: 'Инструменты для разработчиков',
    icon: 'Code',
    color: 'bg-indigo-500',
    order: 5,
  },
  {
    slug: 'text',
    title: 'Тексты',
    description: 'Работа с текстом',
    icon: 'Type',
    color: 'bg-pink-500',
    order: 6,
  },
  {
    slug: 'internet',
    title: 'Интернет',
    description: 'Тесты и проверки',
    icon: 'Wifi',
    color: 'bg-cyan-500',
    order: 7,
  },
  {
    slug: 'tests',
    title: 'Тесты',
    description: 'Различные тесты',
    icon: 'Target',
    color: 'bg-orange-500',
    order: 8,
  },
  {
    slug: 'files',
    title: 'Файлы',
    description: 'Работа с файлами',
    icon: 'FolderOpen',
    color: 'bg-teal-500',
    order: 9,
  },
  {
    slug: 'reference',
    title: 'Справочники',
    description: 'Полезные справочники',
    icon: 'BookOpen',
    color: 'bg-gray-500',
    order: 10,
  },
];

async function main() {
  console.log('[SEED] Seeding database...');

  // Create admin user with default password
  const adminPasswordHash = await bcrypt.hash('Admin123456!', 10);
  
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      slug: 'admin',
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      subscriptionStatus: 'PRO',
    },
  });

  console.log('[SEED] Admin user created:', admin.username);

  // Create test user
  const testPasswordHash = await bcrypt.hash('Test123456!', 10);
  
  const testUser = await prisma.user.upsert({
    where: { username: 'testuser' },
    update: {},
    create: {
      username: 'testuser',
      slug: 'testuser',
      email: 'test@example.com',
      passwordHash: testPasswordHash,
      role: 'USER',
      subscriptionStatus: 'FREE',
    },
  });

  console.log('[SEED] Test user created:', testUser.username);

  // Demo users for admin panel (~50)
  const demoPasswordHash = await bcrypt.hash('Demo123456!', 10);
  const firstNames = [
    'Анна', 'Дмитрий', 'Елена', 'Сергей', 'Ольга', 'Алексей', 'Мария', 'Иван',
    'Наталья', 'Павел', 'Татьяна', 'Андрей', 'Юлия', 'Михаил', 'Екатерина', 'Николай',
    'Светлана', 'Владимир', 'Ирина', 'Артём', 'Ксения', 'Роман', 'Виктория', 'Георгий',
    'Алина', 'Кирилл', 'Полина', 'Максим', 'Дарья', 'Егор', 'Вероника', 'Станислав',
    'Людмила', 'Фёдор', 'Галина', 'Борис', 'Нина', 'Григорий', 'Лариса', 'Василий',
    'Зоя', 'Константин', 'Раиса', 'Олег', 'Валентина', 'Игорь', 'Маргарита', 'Пётр',
    'Надежда', 'Ярослав',
  ];
  const lastNames = [
    'Иванова', 'Петров', 'Сидорова', 'Козлов', 'Новикова', 'Морозов', 'Волкова', 'Соколов',
    'Лебедева', 'Кузнецов', 'Попова', 'Васильев', 'Семёнова', 'Егоров', 'Павлова', 'Степанов',
    'Фёдорова', 'Николаев', 'Орлова', 'Андреев', 'Алексеева', 'Макаров', 'Захарова', 'Зайцев',
    'Борисова', 'Громов', 'Киселёва', 'Ильин', 'Гусева', 'Титов', 'Кузьмина', 'Кудрявцев',
    'Белова', 'Баранов', 'Голубева', 'Воробьёв', 'Комарова', 'Жуков', 'Сорокина', 'Беляев',
    'Романова', 'Данилов', 'Крылова', 'Фомин', 'Давыдова', 'Мельников', 'Щербакова', 'Блинов',
    'Калинина', 'Тарасов',
  ];
  const subscriptionCycle: Array<'FREE' | 'PREMIUM' | 'PRO'> = [
    'FREE', 'FREE', 'FREE', 'PREMIUM', 'FREE', 'PREMIUM', 'PRO', 'FREE', 'PREMIUM', 'FREE',
    'FREE', 'PRO', 'FREE', 'PREMIUM', 'FREE', 'FREE', 'PRO', 'PREMIUM', 'FREE', 'FREE',
    'PREMIUM', 'FREE', 'PRO', 'FREE', 'FREE', 'PREMIUM', 'FREE', 'FREE', 'PRO', 'PREMIUM',
    'FREE', 'FREE', 'PREMIUM', 'FREE', 'FREE', 'FREE', 'PRO', 'FREE', 'PREMIUM', 'FREE',
    'FREE', 'FREE', 'PRO', 'PREMIUM', 'FREE', 'FREE', 'PREMIUM', 'FREE', 'PRO', 'FREE',
  ];
  const statusCycle = [
    'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE',
    'ACTIVE', 'ACTIVE', 'BANNED', 'ACTIVE', 'ACTIVE', 'SUSPENDED', 'ACTIVE', 'ACTIVE',
    'ACTIVE', 'ACTIVE', 'ACTIVE', 'BANNED', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE',
    'ACTIVE', 'ACTIVE', 'ACTIVE', 'SUSPENDED', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE',
    'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'BANNED', 'ACTIVE',
    'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE',
    'ACTIVE', 'ACTIVE',
  ];

  const translit: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
    й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
    у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
    э: 'e', ю: 'yu', я: 'ya', ' ': '-',
  };
  const toSlug = (value: string) =>
    value.toLowerCase().split('').map((c) => translit[c] ?? c).join('')
      .replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-');

  let demoCreated = 0;
  for (let i = 0; i < 50; i++) {
    const first = firstNames[i];
    const last = lastNames[i];
    const displayName = `${first} ${last}`;
    const base = toSlug(`${first}_${last}`);
    const username = `demo_${base}`;
    const slug = `demo-${base}`;
    const email = `demo.${base}@example.com`;
    const daysAgo = 5 + i * 3;
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const lastActiveAt = new Date(Date.now() - (i % 14) * 24 * 60 * 60 * 1000);

    await prisma.user.upsert({
      where: { username },
      update: {
        displayName,
        subscriptionStatus: subscriptionCycle[i],
        status: statusCycle[i],
        emailVerified: i % 4 !== 0,
        lastActiveAt,
      },
      create: {
        username,
        slug,
        displayName,
        email,
        passwordHash: demoPasswordHash,
        role: 'USER',
        status: statusCycle[i],
        emailVerified: i % 4 !== 0,
        subscriptionStatus: subscriptionCycle[i],
        createdAt,
        lastActiveAt,
      },
    });
    demoCreated++;
  }
  console.log(`[SEED] ${demoCreated} demo users created/updated`);

  // Create categories
  console.log('[SEED] Creating categories...');
  const categoryMap = new Map();
  
  for (const catData of categoriesData) {
    const category = await prisma.category.upsert({
      where: { slug: catData.slug },
      update: catData,
      create: catData,
    });
    categoryMap.set(catData.slug, category.id);
  }
  console.log('[SEED] Categories created');

  // Create tools
  console.log('[SEED] Creating tools...');
  
  const toolsData = [
    // Калькуляторы
    { slug: 'percentage', title: 'Калькулятор процентов', description: 'Быстрый расчёт процентов, скидок и наценок', icon: 'Percent', path: '/calculators/percentage', categorySlug: 'calculators', order: 0 },
    { slug: 'fractions', title: 'Калькулятор дробей', description: 'Сложение, вычитание, умножение и деление дробей', icon: 'Divide', path: '/calculators/fractions', categorySlug: 'calculators', order: 1 },
    { slug: 'average', title: 'Среднее значение', description: 'Среднее арифметическое, медиана, мода', icon: 'BarChart3', path: '/calculators/average', categorySlug: 'calculators', order: 2 },
    { slug: 'area', title: 'Площадь и объем', description: 'Площадь и объем геометрических фигур', icon: 'Square', path: '/calculators/area', categorySlug: 'calculators', order: 3 },
    { slug: 'credit', title: 'Кредитный калькулятор', description: 'Расчёт кредита с графиком платежей', icon: 'CreditCard', path: '/calculators/credit', categorySlug: 'calculators', order: 4 },
    { slug: 'salary', title: 'Зарплатный калькулятор', description: 'Расчёт зарплаты с налогами', icon: 'Banknote', path: '/calculators/salary', categorySlug: 'calculators', order: 5 },
    { slug: 'vat', title: 'Калькулятор НДС', description: 'Выделение и начисление НДС', icon: 'Receipt', path: '/calculators/vat', categorySlug: 'calculators', order: 6 },
    { slug: 'time-calc', title: 'Калькулятор времени', description: 'Сложение и вычитание временных интервалов', icon: 'Clock', path: '/calculators/time-calc', categorySlug: 'calculators', order: 7 },
    
    // Конвертеры
    { slug: 'currency', title: 'Конвертер валют', description: 'Перевод валют по актуальным курсам', icon: 'Coins', path: '/converters/currency', categorySlug: 'converters', order: 0 },
    { slug: 'units', title: 'Единицы измерения', description: 'Длина, вес, площадь, объем', icon: 'Ruler', path: '/converters/units', categorySlug: 'converters', order: 1 },
    { slug: 'temperature', title: 'Температура', description: 'Цельсий, Фаренгейт, Кельвин', icon: 'Thermometer', path: '/converters/temperature', categorySlug: 'converters', order: 2 },
    { slug: 'speed', title: 'Скорость', description: 'км/ч, м/с, мили/ч, узлы', icon: 'Gauge', path: '/converters/speed', categorySlug: 'converters', order: 3 },
    { slug: 'pressure', title: 'Давление', description: 'Атмосферы, бары, паскали', icon: 'Gauge', path: '/converters/pressure', categorySlug: 'converters', order: 4 },
    { slug: 'time-zones', title: 'Часовые пояса', description: 'Время в разных часовых поясах мира', icon: 'Globe', path: '/converters/time-zones', categorySlug: 'converters', order: 5 },
    
    // Здоровье
    { slug: 'bmi', title: 'Калькулятор ИМТ', description: 'Расчёт индекса массы тела', icon: 'Weight', path: '/health/bmi', categorySlug: 'health', order: 0 },
    { slug: 'calories', title: 'Калькулятор калорий', description: 'Расчёт суточной нормы калорий и БЖУ', icon: 'Apple', path: '/health/calories', categorySlug: 'health', order: 1 },
    { slug: 'age', title: 'Калькулятор возраста', description: 'Точный расчёт возраста в годах, месяцах, днях', icon: 'Calendar', path: '/health/age', categorySlug: 'health', order: 2 },
    { slug: 'pulse', title: 'Норма пульса', description: 'Нормальный пульс по возрасту', icon: 'Activity', path: '/health/pulse', categorySlug: 'health', order: 3 },
    { slug: 'sleep', title: 'Калькулятор сна', description: 'Расчёт оптимального времени сна', icon: 'Moon', path: '/health/sleep', categorySlug: 'health', order: 4 },
    { slug: 'water', title: 'Норма воды', description: 'Суточная норма потребления воды', icon: 'Droplets', path: '/health/water', categorySlug: 'health', order: 5 },
    
    // Время
    { slug: 'timer', title: 'Онлайн таймер', description: 'Удобный таймер с настройкой времени', icon: 'Timer', path: '/time/timer', categorySlug: 'time', order: 0 },
    { slug: 'pomodoro', title: 'Pomodoro таймер', description: 'Техника Pomodoro для продуктивности', icon: 'Clock', path: '/time/pomodoro', categorySlug: 'time', order: 1 },
    { slug: 'stopwatch', title: 'Секундомер', description: 'Секундомер с промежуточным временем', icon: 'Clock', path: '/time/stopwatch', categorySlug: 'time', order: 2 },
    { slug: 'countdown', title: 'Обратный отсчёт', description: 'Таймер обратного отсчёта до события', icon: 'Calendar', path: '/time/countdown', categorySlug: 'time', order: 3 },
    { slug: 'planner', title: 'Планировщик задач', description: 'Простой планировщик ежедневных задач', icon: 'CheckSquare', path: '/time/planner', categorySlug: 'time', order: 4 },
    { slug: 'reminders', title: 'Напоминания', description: 'Напоминания с уведомлениями браузера', icon: 'Bell', path: '/time/reminders', categorySlug: 'time', order: 5 },
    
    // Образование
    { slug: 'periodic-table', title: 'Таблица Менделеева', description: 'Периодическая таблица химических элементов', icon: 'Atom', path: '/education/periodic-table', categorySlug: 'education', order: 0 },
    { slug: 'multiplication-table', title: 'Таблица умножения', description: 'Интерактивная таблица умножения с тренажёром', icon: 'X', path: '/education/multiplication-table', categorySlug: 'education', order: 1 },
    { slug: 'chemistry-formulas', title: 'Химические формулы', description: 'Справочник основных химических формул', icon: 'FlaskConical', path: '/education/chemistry-formulas', categorySlug: 'education', order: 2 },
    { slug: 'math-formulas', title: 'Математические формулы', description: 'Формулы по алгебре и геометрии', icon: 'Calculator', path: '/education/math-formulas', categorySlug: 'education', order: 3 },
    { slug: 'physics-formulas', title: 'Физические формулы', description: 'Формулы по механике и термодинамике', icon: 'Zap', path: '/education/physics-formulas', categorySlug: 'education', order: 4 },
    
    // Программирование
    { slug: 'html-tags', title: 'HTML теги', description: 'Справочник HTML тегов с примерами', icon: 'FileCode', path: '/programming/html-tags', categorySlug: 'programming', order: 0 },
    { slug: 'css-properties', title: 'CSS свойства', description: 'Справочник CSS свойств и значений', icon: 'Palette', path: '/programming/css-properties', categorySlug: 'programming', order: 1 },
    { slug: 'js-methods', title: 'JavaScript методы', description: 'Справочник методов JavaScript', icon: 'Braces', path: '/programming/js-methods', categorySlug: 'programming', order: 2 },
    { slug: 'python-methods', title: 'Python методы', description: 'Справочник методов Python', icon: 'Code2', path: '/programming/python-methods', categorySlug: 'programming', order: 3 },
    { slug: 'java-methods', title: 'Java методы', description: 'Справочник методов Java', icon: 'Coffee', path: '/programming/java-methods', categorySlug: 'programming', order: 4 },
    { slug: 'cpp-methods', title: 'C++ методы', description: 'Справочник методов C++', icon: 'Code2', path: '/programming/cpp-methods', categorySlug: 'programming', order: 5 },
    { slug: 'csharp-methods', title: 'C# методы', description: 'Справочник методов C#', icon: 'Code2', path: '/programming/csharp-methods', categorySlug: 'programming', order: 6 },
    { slug: 'php-methods', title: 'PHP методы', description: 'Справочник методов PHP', icon: 'Code2', path: '/programming/php-methods', categorySlug: 'programming', order: 7 },
    { slug: 'ruby-methods', title: 'Ruby методы', description: 'Справочник методов Ruby', icon: 'Code2', path: '/programming/ruby-methods', categorySlug: 'programming', order: 8 },
    { slug: 'go-methods', title: 'Go методы', description: 'Справочник методов Go', icon: 'Code2', path: '/programming/go-methods', categorySlug: 'programming', order: 9 },
    { slug: 'rust-methods', title: 'Rust методы', description: 'Справочник методов Rust', icon: 'Code2', path: '/programming/rust-methods', categorySlug: 'programming', order: 10 },
    { slug: 'typescript-methods', title: 'TypeScript методы', description: 'Справочник методов TypeScript', icon: 'Code2', path: '/programming/typescript-methods', categorySlug: 'programming', order: 11 },
    { slug: 'kotlin-methods', title: 'Kotlin методы', description: 'Справочник методов Kotlin', icon: 'Code2', path: '/programming/kotlin-methods', categorySlug: 'programming', order: 12 },
    { slug: 'swift-methods', title: 'Swift методы', description: 'Справочник методов Swift', icon: 'Code2', path: '/programming/swift-methods', categorySlug: 'programming', order: 13 },

    // Тексты
    { slug: 'character-counter', title: 'Подсчёт символов', description: 'Подсчёт символов, слов и строк в тексте', icon: 'Hash', path: '/text/character-counter', categorySlug: 'text', order: 0 },
    { slug: 'word-counter', title: 'Подсчёт слов', description: 'Подсчёт слов и предложений в тексте', icon: 'FileText', path: '/text/word-counter', categorySlug: 'text', order: 1 },
    { slug: 'text-formatter', title: 'Форматирование текста', description: 'Изменение регистра и стиля текста', icon: 'AlignLeft', path: '/text/text-formatter', categorySlug: 'text', order: 2 },
    { slug: 'text-cleaner', title: 'Очистка текста', description: 'Удаление лишних символов и пробелов', icon: 'Eraser', path: '/text/text-cleaner', categorySlug: 'text', order: 3 },
    { slug: 'nickname-generator', title: 'Генератор никнеймов', description: 'Создание уникальных никнеймов и псевдонимов', icon: 'User', path: '/text/nickname-generator', categorySlug: 'text', order: 4 },
    { slug: 'password-generator', title: 'Генератор паролей', description: 'Создание надёжных паролей', icon: 'Key', path: '/text/password-generator', categorySlug: 'text', order: 5 },
    
    // Интернет
    { slug: 'speed-test', title: 'Тест скорости', description: 'Проверка скорости интернет-соединения', icon: 'Gauge', path: '/internet/speed-test', categorySlug: 'internet', order: 0 },
    { slug: 'ping-test', title: 'Пинг тест', description: 'Проверка пинга до различных серверов', icon: 'Radio', path: '/internet/ping-test', categorySlug: 'internet', order: 1 },
    { slug: 'ip-info', title: 'Информация об IP', description: 'Данные о вашем IP адресе и местоположении', icon: 'MapPin', path: '/internet/ip-info', categorySlug: 'internet', order: 2 },
    { slug: 'browser-info', title: 'Данные браузера', description: 'Информация о браузере и системе', icon: 'Monitor', path: '/internet/browser-info', categorySlug: 'internet', order: 3 },
    { slug: 'microphone-test', title: 'Тест микрофона', description: 'Проверка работы микрофона с визуализацией', icon: 'Mic', path: '/internet/microphone-test', categorySlug: 'internet', order: 4 },
    { slug: 'camera-test', title: 'Тест камеры', description: 'Проверка работы веб-камеры', icon: 'Camera', path: '/internet/camera-test', categorySlug: 'internet', order: 5 },
    
    // Тесты
    { slug: 'typing-speed', title: 'Скорость печати', description: 'Тест скорости и точности печати', icon: 'Keyboard', path: '/tests/typing-speed', categorySlug: 'tests', order: 0 },
    { slug: 'reaction-test', title: 'Тест реакции', description: 'Проверка скорости реакции', icon: 'Zap', path: '/tests/reaction-test', categorySlug: 'tests', order: 1 },
    { slug: 'hearing-test', title: 'Тест слуха', description: 'Проверка частотного диапазона слуха', icon: 'Ear', path: '/tests/hearing-test', categorySlug: 'tests', order: 2 },
    
    // Файлы
    { slug: 'file-size-converter', title: 'Конвертер размеров', description: 'Перевод байтов, КБ, МБ, ГБ', icon: 'HardDrive', path: '/files/file-size-converter', categorySlug: 'files', order: 0 },
    { slug: 'file-weight-calculator', title: 'Вес файлов', description: 'Расчёт общего размера файлов', icon: 'Scale', path: '/files/file-weight-calculator', categorySlug: 'files', order: 1 },
    { slug: 'image-size-checker', title: 'Размер изображений', description: 'Проверка размеров и веса изображений', icon: 'Image', path: '/files/image-size-checker', categorySlug: 'files', order: 2 },
    
    // Справочники
    { slug: 'region-codes', title: 'Коды регионов РФ', description: 'Справочник кодов регионов России', icon: 'MapPin', path: '/reference/region-codes', categorySlug: 'reference', order: 0 },
    { slug: 'clothing-sizes', title: 'Размеры одежды', description: 'Таблицы размеров одежды и обуви', icon: 'Shirt', path: '/reference/clothing-sizes', categorySlug: 'reference', order: 1 },
    { slug: 'time-zones-ref', title: 'Часовые пояса', description: 'Справочник мировых часовых поясов', icon: 'Globe', path: '/reference/time-zones', categorySlug: 'reference', order: 2 },
  ];

  for (const toolData of toolsData) {
    const categoryId = categoryMap.get(toolData.categorySlug);
    if (!categoryId) continue;

    await prisma.tool.upsert({
      where: { slug: toolData.slug },
      update: {
        title: toolData.title,
        description: toolData.description,
        icon: toolData.icon,
        path: toolData.path,
        order: toolData.order,
      },
      create: {
        slug: toolData.slug,
        title: toolData.title,
        description: toolData.description,
        icon: toolData.icon,
        path: toolData.path,
        categoryId,
        order: toolData.order,
      },
    });
  }
  
  console.log(`[SEED] ${toolsData.length} tools created`);

  console.log('[SEED] Seeding completed!');
}

main()
  .catch((e) => {
    console.error('[SEED] Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
