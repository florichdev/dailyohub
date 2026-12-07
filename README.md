# 🛠️ DailyoHub

**Веб-платформа с каталогом онлайн-инструментов: калькуляторы, конвертеры, таймеры и справочники**

[![React](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=white&style=flat-square)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg?logo=vite&logoColor=white&style=flat-square)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-4-000000.svg?logo=express&logoColor=white&style=flat-square)](https://expressjs.com)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748.svg?logo=prisma&logoColor=white&style=flat-square)](https://www.prisma.io)
[![License](https://img.shields.io/badge/License-MIT-18181B?style=flat-square)](LICENSE)

> **English Summary:** Diploma fullstack web platform featuring an online tools catalog (calculators, converters, timers, references) built with React, Express, Prisma, and SQLite.

## ✨ Основные возможности

### 🔧 Онлайн-инструменты
- **Калькуляторы** — проценты, кредит, налоги и другие вычисления
- **Конвертеры** — валюты, температуры, единицы измерения
- **Здоровье** — ИМТ, возраст, базовые справочные расчёты
- **Текст** — счётчик символов, генератор паролей
- **Интернет** — IP-информация, ping, тест скорости
- **Время** — таймер, будильник, конвертер часовых поясов

### 👤 Пользователи и аккаунты
- **Регистрация и вход** — JWT (access + refresh), bcrypt
- **Профиль** — аватар, смена пароля, настройки
- **Избранное** — сохранение часто используемых инструментов
- **История** — журнал действий пользователя

### 💎 Подписки (опционально)
- **Тарифы FREE / PREMIUM / PRO** — лимиты на функции
- **Интеграция YooKassa** — включается через `.env` (по умолчанию выключена)

### 🛡️ Админ-панель
- **Дашборд** — статистика регистраций и активности
- **Пользователи** — управление, бан, подписки
- **Каталог** — категории и инструменты
- **Логи** — аудит действий администратора

## 🚀 Быстрый старт

### Требования
- Node.js 18+
- npm 9+

### Установка

1. **Клонирование репозитория**
```bash
git clone https://github.com/florichdev/dailyohub.git
cd dailyohub
```

2. **Backend**
```bash
cd backend
cp .env.example .env
# Задайте JWT_SECRET (длинная случайная строка)

npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed

npm run dev
# API: http://localhost:5000
```

3. **Frontend** (в отдельном терминале)
```bash
cd frontend
cp .env.example .env

npm install
npm run dev
# Сайт: http://localhost:3000
```

## ⚙️ Конфигурация

### Backend (`backend/.env`)
```env
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
DATABASE_URL=file:./prisma/dev.db

JWT_SECRET=change-me-use-long-random-string
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
```

Опционально: SMTP / Resend (email), YooKassa (оплата), админ-панель — см. `backend/.env.example`.

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000
```

## 🗄️ База данных

По умолчанию **SQLite** — файл создаётся локально, в репозиторий не попадает.

### Демо-данные после seed

| Логин | Пароль | Роль |
|-------|--------|------|
| `admin` | `Admin123456!` | ADMIN |
| `testuser` | `Test123456!` | USER |
| `demo_*` | `Demo123456!` | USER (~50 шт.) |

Пересоздать БД с нуля:
```bash
cd backend
rm -f prisma/dev.db
npx prisma migrate deploy
npm run prisma:seed
```

## 🏗️ Архитектура проекта

```
dailyohub/
├── frontend/                 # React SPA (Vite)
│   ├── src/
│   │   ├── pages/            # Страницы инструментов
│   │   ├── components/       # UI, Layout, Admin
│   │   ├── stores/           # Zustand (auth, catalog, theme)
│   │   └── services/         # API-клиент
│   ├── public/               # Статика (иконки)
│   └── package.json
├── backend/                  # Express API
│   ├── src/
│   │   ├── routes/           # REST endpoints
│   │   ├── controllers/      # Обработчики
│   │   ├── services/         # Бизнес-логика
│   │   └── middleware/       # Auth, errors
│   ├── prisma/
│   │   ├── schema.prisma     # Модели БД
│   │   ├── migrations/       # Миграции
│   │   └── seed.ts           # Демо-данные
│   └── uploads/              # Загрузки (пусто в репо)
├── .gitignore
├── LICENSE
└── README.md
```

## 🔧 Компоненты системы

### 1. Frontend (`frontend/`)
- React Router — маршрутизация по категориям и инструментам
- Zustand — состояние авторизации, каталога, темы
- Tailwind CSS — адаптивная вёрстка, тёмная тема
- Axios — запросы к API

### 2. Backend (`backend/`)
- Express + TypeScript — REST API
- Prisma ORM — работа с SQLite
- JWT + cookies — сессии и refresh-токены
- Multer — загрузка аватаров

### 3. Админка
- Отдельные маршруты `/admin/*`
- Собственная JWT-авторизация администратора
- CRUD пользователей, категорий, инструментов

## 🛠️ Разработка

### Полезные команды

```bash
# Backend
cd backend
npm run dev              # hot-reload
npm run build && npm start
npx prisma studio        # GUI для БД

# Frontend
cd frontend
npm run dev
npm run build
npm run lint
```

### Добавление нового инструмента
1. Создайте страницу в `frontend/src/pages/<category>/`
2. Зарегистрируйте маршрут в `App.tsx`
3. Добавьте запись в `frontend/src/config/tools.ts`
4. При необходимости — категорию в seed или через админку

## 🐛 Устранение неполадок

**Порт 5000 или 3000 занят**
```bash
# Windows
netstat -ano | findstr :5000
# Смените PORT в backend/.env или порт Vite в vite.config.ts
```

**Ошибка `JWT_SECRET is not set`**
```bash
cp backend/.env.example backend/.env
# Заполните JWT_SECRET
```

**База пустая / нет пользователей**
```bash
cd backend && npm run prisma:seed
```

**CORS при запросах с фронта**
- Убедитесь, что `FRONTEND_URL` в backend `.env` = `http://localhost:3000`
- `VITE_API_URL` во frontend `.env` = `http://localhost:5000`

## 📦 Что не входит в репозиторий

| Исключено | Причина |
|-----------|---------|
| `node_modules/` | Зависимости |
| `dist/` | Сборка |
| `*.db` | Локальная БД |
| `.env` | Секреты |
| `uploads/*` | Пользовательские файлы |
| Продакшен-домены | Только localhost в конфигах |

## 📄 Лицензия

MIT License — см. [LICENSE](LICENSE).

## 👤 Автор

Telegram: [@florichdev](https://t.me/florichdev)

---

<div align="center">

**Сделано с ❤️ для сообщества GitHub**

[⭐ Буду благодарен, если поставите звезду](https://github.com/florichdev/dailyohub)

</div>
