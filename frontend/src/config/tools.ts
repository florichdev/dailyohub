import { Category } from '@/types'
import { useCatalogStore } from '@/stores/useCatalogStore'

export const CATEGORIES: Category[] = [
  {
    id: 'calculators',
    title: 'Калькуляторы',
    description: 'Математические расчеты и вычисления',
    icon: 'Calculator',
    color: 'bg-blue-500',
    tools: [
      {
        id: 'percentage',
        title: 'Калькулятор процентов',
        description: 'Быстрый расчёт процентов, скидок и наценок',
        category: 'calculators',
        icon: 'Percent',
        path: '/calculators/percentage',
        keywords: ['проценты', 'скидка', 'наценка', 'процент'],
        featured: true
      },
      {
        id: 'fractions',
        title: 'Калькулятор дробей',
        description: 'Сложение, вычитание, умножение и деление дробей',
        category: 'calculators',
        icon: 'Divide',
        path: '/calculators/fractions',
        keywords: ['дроби', 'обыкновенные', 'десятичные']
      },
      {
        id: 'average',
        title: 'Среднее значение',
        description: 'Среднее арифметическое, медиана, мода',
        category: 'calculators',
        icon: 'BarChart3',
        path: '/calculators/average',
        keywords: ['среднее', 'медиана', 'мода', 'статистика']
      },
      {
        id: 'area',
        title: 'Площадь и объем',
        description: 'Площадь и объем геометрических фигур',
        category: 'calculators',
        icon: 'Square',
        path: '/calculators/area',
        keywords: ['площадь', 'объем', 'геометрия', 'фигуры']
      },
      {
        id: 'credit',
        title: 'Кредитный калькулятор',
        description: 'Расчёт кредита с графиком платежей',
        category: 'calculators',
        icon: 'CreditCard',
        path: '/calculators/credit',
        keywords: ['кредит', 'ипотека', 'платежи', 'проценты']
      },
      {
        id: 'salary',
        title: 'Зарплатный калькулятор',
        description: 'Расчёт зарплаты с налогами',
        category: 'calculators',
        icon: 'Banknote',
        path: '/calculators/salary',
        keywords: ['зарплата', 'налоги', 'подоходный']
      },
      {
        id: 'vat',
        title: 'Калькулятор НДС',
        description: 'Выделение и начисление НДС',
        category: 'calculators',
        icon: 'Receipt',
        path: '/calculators/vat',
        keywords: ['ндс', 'налог', 'выделить', 'начислить']
      },
      {
        id: 'time-calc',
        title: 'Калькулятор времени',
        description: 'Сложение и вычитание временных интервалов',
        category: 'calculators',
        icon: 'Clock',
        path: '/calculators/time-calc',
        keywords: ['время', 'интервалы', 'часы', 'минуты']
      }
    ]
  },
  {
    id: 'converters',
    title: 'Конвертеры',
    description: 'Преобразование единиц измерения',
    icon: 'ArrowLeftRight',
    color: 'bg-green-500',
    tools: [
      {
        id: 'currency',
        title: 'Конвертер валют',
        description: 'Перевод валют по актуальным курсам',
        category: 'converters',
        icon: 'Coins',
        path: '/converters/currency',
        keywords: ['валюта', 'доллар', 'евро', 'рубль', 'курс'],
        featured: true
      },
      {
        id: 'units',
        title: 'Единицы измерения',
        description: 'Длина, вес, площадь, объем',
        category: 'converters',
        icon: 'Ruler',
        path: '/converters/units',
        keywords: ['метры', 'килограммы', 'литры', 'единицы']
      },
      {
        id: 'temperature',
        title: 'Температура',
        description: 'Цельсий, Фаренгейт, Кельвин',
        category: 'converters',
        icon: 'Thermometer',
        path: '/converters/temperature',
        keywords: ['температура', 'цельсий', 'фаренгейт', 'кельвин']
      },
      {
        id: 'speed',
        title: 'Скорость',
        description: 'км/ч, м/с, мили/ч, узлы',
        category: 'converters',
        icon: 'Gauge',
        path: '/converters/speed',
        keywords: ['скорость', 'км/ч', 'м/с', 'мили']
      },
      {
        id: 'pressure',
        title: 'Давление',
        description: 'Атмосферы, бары, паскали',
        category: 'converters',
        icon: 'Gauge',
        path: '/converters/pressure',
        keywords: ['давление', 'атмосферы', 'бары', 'паскали']
      },
      {
        id: 'time-zones',
        title: 'Часовые пояса',
        description: 'Время в разных часовых поясах мира',
        category: 'converters',
        icon: 'Globe',
        path: '/converters/time-zones',
        keywords: ['время', 'часовые пояса', 'мировое время']
      }
    ]
  },
  {
    id: 'health',
    title: 'Здоровье',
    description: 'Калькуляторы для здоровья и фитнеса',
    icon: 'Heart',
    color: 'bg-red-500',
    tools: [
      {
        id: 'bmi',
        title: 'Калькулятор ИМТ',
        description: 'Расчёт индекса массы тела',
        category: 'health',
        icon: 'Weight',
        path: '/health/bmi',
        keywords: ['имт', 'вес', 'рост', 'индекс массы тела'],
        featured: true
      },
      {
        id: 'calories',
        title: 'Калькулятор калорий',
        description: 'Расчёт суточной нормы калорий и БЖУ',
        category: 'health',
        icon: 'Apple',
        path: '/health/calories',
        keywords: ['калории', 'питание', 'диета', 'бжу']
      },
      {
        id: 'age',
        title: 'Калькулятор возраста',
        description: 'Точный расчёт возраста в годах, месяцах, днях',
        category: 'health',
        icon: 'Calendar',
        path: '/health/age',
        keywords: ['возраст', 'дата рождения', 'годы', 'дни']
      },
      {
        id: 'pulse',
        title: 'Норма пульса',
        description: 'Нормальный пульс по возрасту',
        category: 'health',
        icon: 'Activity',
        path: '/health/pulse',
        keywords: ['пульс', 'сердцебиение', 'норма', 'возраст']
      },
      {
        id: 'sleep',
        title: 'Калькулятор сна',
        description: 'Расчёт оптимального времени сна',
        category: 'health',
        icon: 'Moon',
        path: '/health/sleep',
        keywords: ['сон', 'время сна', 'циклы сна']
      },
      {
        id: 'water',
        title: 'Норма воды',
        description: 'Суточная норма потребления воды',
        category: 'health',
        icon: 'Droplets',
        path: '/health/water',
        keywords: ['вода', 'питьевой режим', 'норма воды']
      }
    ]
  },
  {
    id: 'time',
    title: 'Время',
    description: 'Таймеры и планировщики',
    icon: 'Clock',
    color: 'bg-purple-500',
    tools: [
      {
        id: 'timer',
        title: 'Онлайн таймер',
        description: 'Удобный таймер с настройкой времени',
        category: 'time',
        icon: 'Timer',
        path: '/time/timer',
        keywords: ['таймер', 'время', 'отсчёт']
      },
      {
        id: 'pomodoro',
        title: 'Pomodoro таймер',
        description: 'Техника Pomodoro для продуктивности',
        category: 'time',
        icon: 'Clock',
        path: '/time/pomodoro',
        keywords: ['помодоро', 'продуктивность', 'фокус'],
        featured: true
      },
      {
        id: 'stopwatch',
        title: 'Секундомер',
        description: 'Секундомер с промежуточным временем',
        category: 'time',
        icon: 'Clock',
        path: '/time/stopwatch',
        keywords: ['секундомер', 'время', 'промежуточное время']
      },
      {
        id: 'countdown',
        title: 'Обратный отсчёт',
        description: 'Таймер обратного отсчёта до события',
        category: 'time',
        icon: 'CalendarClock',
        path: '/time/countdown',
        keywords: ['обратный отсчёт', 'событие', 'дата']
      },
      {
        id: 'planner',
        title: 'Планировщик задач',
        description: 'Простой планировщик ежедневных задач',
        category: 'time',
        icon: 'CheckSquare',
        path: '/time/planner',
        keywords: ['планировщик', 'задачи', 'дела', 'список']
      },
      {
        id: 'reminders',
        title: 'Напоминания',
        description: 'Напоминания с уведомлениями браузера',
        category: 'time',
        icon: 'Bell',
        path: '/time/reminders',
        keywords: ['напоминания', 'уведомления', 'будильник']
      }
    ]
  },
  {
    id: 'education',
    title: 'Образование',
    description: 'Справочники и обучающие материалы',
    icon: 'GraduationCap',
    color: 'bg-indigo-500',
    tools: [
      {
        id: 'periodic-table',
        title: 'Таблица Менделеева',
        description: 'Периодическая таблица химических элементов',
        category: 'education',
        icon: 'Atom',
        path: '/education/periodic-table',
        keywords: ['химия', 'элементы', 'менделеев', 'таблица'],
        featured: true
      },
      {
        id: 'multiplication-table',
        title: 'Таблица умножения',
        description: 'Интерактивная таблица умножения с тренажёром',
        category: 'education',
        icon: 'X',
        path: '/education/multiplication-table',
        keywords: ['умножение', 'таблица', 'математика', 'тренажёр']
      },
      {
        id: 'chemistry-formulas',
        title: 'Химические формулы',
        description: 'Справочник основных химических формул',
        category: 'education',
        icon: 'FlaskConical',
        path: '/education/chemistry-formulas',
        keywords: ['химия', 'формулы', 'реакции', 'соединения']
      },
      {
        id: 'math-formulas',
        title: 'Математические формулы',
        description: 'Формулы по алгебре и геометрии',
        category: 'education',
        icon: 'Calculator',
        path: '/education/math-formulas',
        keywords: ['математика', 'формулы', 'алгебра', 'геометрия']
      },
      {
        id: 'physics-formulas',
        title: 'Физические формулы',
        description: 'Формулы по механике и термодинамике',
        category: 'education',
        icon: 'Zap',
        path: '/education/physics-formulas',
        keywords: ['физика', 'формулы', 'механика', 'термодинамика']
      }
    ]
  },
  {
    id: 'programming',
    title: 'Программирование',
    description: 'Справочники для разработчиков',
    icon: 'Code',
    color: 'bg-gray-700',
    tools: [
      {
        id: 'html-tags',
        title: 'HTML теги',
        description: 'Справочник HTML тегов с примерами',
        category: 'programming',
        icon: 'FileCode',
        path: '/programming/html-tags',
        keywords: ['html', 'теги', 'разметка', 'веб']
      },
      {
        id: 'css-properties',
        title: 'CSS свойства',
        description: 'Справочник CSS свойств и значений',
        category: 'programming',
        icon: 'Palette',
        path: '/programming/css-properties',
        keywords: ['css', 'стили', 'свойства', 'дизайн']
      },
      {
        id: 'js-methods',
        title: 'JavaScript методы',
        description: 'Справочник методов JavaScript',
        category: 'programming',
        icon: 'Braces',
        path: '/programming/js-methods',
        keywords: ['javascript', 'методы', 'функции', 'js']
      },
      {
        id: 'python-methods',
        title: 'Python методы',
        description: 'Справочник методов Python',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/python-methods',
        keywords: ['python', 'методы', 'функции', 'py']
      },
      {
        id: 'java-methods',
        title: 'Java методы',
        description: 'Справочник методов Java',
        category: 'programming',
        icon: 'Coffee',
        path: '/programming/java-methods',
        keywords: ['java', 'методы', 'функции']
      },
      {
        id: 'cpp-methods',
        title: 'C++ методы',
        description: 'Справочник методов C++',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/cpp-methods',
        keywords: ['c++', 'cpp', 'методы', 'функции']
      },
      {
        id: 'csharp-methods',
        title: 'C# методы',
        description: 'Справочник методов C#',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/csharp-methods',
        keywords: ['c#', 'csharp', 'методы', 'функции']
      },
      {
        id: 'php-methods',
        title: 'PHP методы',
        description: 'Справочник методов PHP',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/php-methods',
        keywords: ['php', 'методы', 'функции']
      },
      {
        id: 'ruby-methods',
        title: 'Ruby методы',
        description: 'Справочник методов Ruby',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/ruby-methods',
        keywords: ['ruby', 'методы', 'функции']
      },
      {
        id: 'go-methods',
        title: 'Go методы',
        description: 'Справочник методов Go',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/go-methods',
        keywords: ['go', 'golang', 'методы', 'функции']
      },
      {
        id: 'rust-methods',
        title: 'Rust методы',
        description: 'Справочник методов Rust',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/rust-methods',
        keywords: ['rust', 'методы', 'функции']
      },
      {
        id: 'typescript-methods',
        title: 'TypeScript методы',
        description: 'Справочник методов TypeScript',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/typescript-methods',
        keywords: ['typescript', 'ts', 'методы', 'функции']
      },
      {
        id: 'kotlin-methods',
        title: 'Kotlin методы',
        description: 'Справочник методов Kotlin',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/kotlin-methods',
        keywords: ['kotlin', 'методы', 'функции']
      },
      {
        id: 'swift-methods',
        title: 'Swift методы',
        description: 'Справочник методов Swift',
        category: 'programming',
        icon: 'Code2',
        path: '/programming/swift-methods',
        keywords: ['swift', 'методы', 'функции']
      }
    ]
  },
  {
    id: 'text',
    title: 'Тексты',
    description: 'Работа с текстом и генераторы',
    icon: 'Type',
    color: 'bg-orange-500',
    tools: [
      {
        id: 'character-counter',
        title: 'Подсчёт символов',
        description: 'Подсчёт символов, слов и строк в тексте',
        category: 'text',
        icon: 'Hash',
        path: '/text/character-counter',
        keywords: ['символы', 'подсчёт', 'текст', 'слова']
      },
      {
        id: 'word-counter',
        title: 'Подсчёт слов',
        description: 'Подсчёт слов и предложений в тексте',
        category: 'text',
        icon: 'FileText',
        path: '/text/word-counter',
        keywords: ['слова', 'предложения', 'текст', 'подсчёт']
      },
      {
        id: 'text-formatter',
        title: 'Форматирование текста',
        description: 'Изменение регистра и стиля текста',
        category: 'text',
        icon: 'AlignLeft',
        path: '/text/text-formatter',
        keywords: ['форматирование', 'регистр', 'стиль', 'текст']
      },
      {
        id: 'text-cleaner',
        title: 'Очистка текста',
        description: 'Удаление лишних символов и пробелов',
        category: 'text',
        icon: 'Eraser',
        path: '/text/text-cleaner',
        keywords: ['очистка', 'пробелы', 'символы', 'текст']
      },
      {
        id: 'nickname-generator',
        title: 'Генератор никнеймов',
        description: 'Создание уникальных никнеймов и псевдонимов',
        category: 'text',
        icon: 'User',
        path: '/text/nickname-generator',
        keywords: ['никнейм', 'генератор', 'псевдоним', 'имя'],
        featured: true
      },
      {
        id: 'password-generator',
        title: 'Генератор паролей',
        description: 'Создание надёжных паролей',
        category: 'text',
        icon: 'Key',
        path: '/text/password-generator',
        keywords: ['пароль', 'генератор', 'безопасность', 'надёжный']
      }
    ]
  },
  {
    id: 'internet',
    title: 'Интернет',
    description: 'Тесты и проверки интернет-соединения',
    icon: 'Wifi',
    color: 'bg-cyan-500',
    tools: [
      {
        id: 'speed-test',
        title: 'Тест скорости',
        description: 'Проверка скорости интернет-соединения',
        category: 'internet',
        icon: 'Gauge',
        path: '/internet/speed-test',
        keywords: ['скорость', 'интернет', 'тест', 'соединение'],
        featured: true
      },
      {
        id: 'ping-test',
        title: 'Пинг тест',
        description: 'Проверка пинга до различных серверов',
        category: 'internet',
        icon: 'Radio',
        path: '/internet/ping-test',
        keywords: ['пинг', 'задержка', 'сервер', 'соединение']
      },
      {
        id: 'ip-info',
        title: 'Информация об IP',
        description: 'Данные о вашем IP адресе и местоположении',
        category: 'internet',
        icon: 'MapPin',
        path: '/internet/ip-info',
        keywords: ['ip', 'адрес', 'местоположение', 'провайдер']
      },
      {
        id: 'browser-info',
        title: 'Данные браузера',
        description: 'Информация о браузере и системе',
        category: 'internet',
        icon: 'Monitor',
        path: '/internet/browser-info',
        keywords: ['браузер', 'система', 'информация', 'устройство']
      },
      {
        id: 'microphone-test',
        title: 'Тест микрофона',
        description: 'Проверка работы микрофона с визуализацией',
        category: 'internet',
        icon: 'Mic',
        path: '/internet/microphone-test',
        keywords: ['микрофон', 'тест', 'звук', 'запись']
      },
      {
        id: 'camera-test',
        title: 'Тест камеры',
        description: 'Проверка работы веб-камеры',
        category: 'internet',
        icon: 'Camera',
        path: '/internet/camera-test',
        keywords: ['камера', 'веб-камера', 'тест', 'видео']
      }
    ]
  },
  {
    id: 'tests',
    title: 'Тесты',
    description: 'Проверки и тесты способностей',
    icon: 'Target',
    color: 'bg-pink-500',
    tools: [
      {
        id: 'typing-speed',
        title: 'Скорость печати',
        description: 'Тест скорости и точности печати',
        category: 'tests',
        icon: 'Keyboard',
        path: '/tests/typing-speed',
        keywords: ['печать', 'скорость', 'клавиатура', 'тест'],
        featured: true
      },
      {
        id: 'reaction-test',
        title: 'Тест реакции',
        description: 'Проверка скорости реакции',
        category: 'tests',
        icon: 'Zap',
        path: '/tests/reaction-test',
        keywords: ['реакция', 'скорость', 'рефлексы', 'тест']
      },
      {
        id: 'hearing-test',
        title: 'Тест слуха',
        description: 'Проверка частотного диапазона слуха',
        category: 'tests',
        icon: 'Ear',
        path: '/tests/hearing-test',
        keywords: ['слух', 'частоты', 'аудио', 'тест']
      }
    ]
  },
  {
    id: 'files',
    title: 'Файлы',
    description: 'Работа с файлами и данными',
    icon: 'FolderOpen',
    color: 'bg-yellow-500',
    tools: [
      {
        id: 'file-size-converter',
        title: 'Конвертер размеров',
        description: 'Перевод байтов, КБ, МБ, ГБ',
        category: 'files',
        icon: 'HardDrive',
        path: '/files/file-size-converter',
        keywords: ['размер', 'файлы', 'байты', 'конвертер']
      },
      {
        id: 'file-weight-calculator',
        title: 'Вес файлов',
        description: 'Расчёт общего размера файлов',
        category: 'files',
        icon: 'Scale',
        path: '/files/file-weight-calculator',
        keywords: ['вес', 'размер', 'файлы', 'калькулятор']
      },
      {
        id: 'image-size-checker',
        title: 'Размер изображений',
        description: 'Проверка размеров и веса изображений',
        category: 'files',
        icon: 'Image',
        path: '/files/image-size-checker',
        keywords: ['изображения', 'размер', 'фото', 'картинки']
      }
    ]
  },
  {
    id: 'reference',
    title: 'Справочники',
    description: 'Полезная справочная информация',
    icon: 'BookOpen',
    color: 'bg-emerald-500',
    tools: [
      {
        id: 'region-codes',
        title: 'Коды регионов РФ',
        description: 'Справочник кодов регионов России',
        category: 'reference',
        icon: 'MapPin',
        path: '/reference/region-codes',
        keywords: ['регионы', 'коды', 'россия', 'справочник']
      },
      {
        id: 'clothing-sizes',
        title: 'Размеры одежды',
        description: 'Таблицы размеров одежды и обуви',
        category: 'reference',
        icon: 'Shirt',
        path: '/reference/clothing-sizes',
        keywords: ['размеры', 'одежда', 'обувь', 'таблица']
      },
      {
        id: 'time-zones-ref',
        title: 'Часовые пояса',
        description: 'Справочник мировых часовых поясов',
        category: 'reference',
        icon: 'Globe',
        path: '/reference/time-zones',
        keywords: ['время', 'пояса', 'мир', 'справочник']
      }
    ]
  }
]

export const getAllTools = () => useCatalogStore.getState().getAllTools()

export const getFeaturedTools = () => useCatalogStore.getState().getFeaturedTools()

export const getToolsByCategory = (categoryId: string) => {
  const category = useCatalogStore.getState().getCategoryById(categoryId)
  return category?.tools || []
}

export const findTool = (toolId: string) => useCatalogStore.getState().findTool(toolId)