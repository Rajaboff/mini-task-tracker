# 📝 Мини-Трекер Задач

## 🚀 Особенности

- **CRUD операции**: Создание, чтение, обновление и удаление задач
- **Пагинация и фильтрация**: Полная поддержка пагинации, поиска по названию и фильтрации по статусу
- **API Документация**: Swagger/OpenAPI 3.0 с интерактивным интерфейсом
- **Интерактивная таблица**: PrimeNG DataTable с чекбоксами и кнопками действий
- **Модальные окна**: Удобное добавление новых задач
- **Rate Limiting**: Защита от злоупотреблений и DDoS атак
- **Валидация**: Серверная и клиентская валидация данных
- **Responsive дизайн**: Адаптивность для всех устройств
- **Real-time updates**: Реактивное обновление интерфейса
- **TypeScript**: Строгая типизация на клиенте и сервере

## 🛠 Технологии

### Бэкенд
- **Node.js** + **Express** + **TypeScript**
- **PostgreSQL** + **Prisma ORM**
- **Joi** для валидации запросов
- **CORS** и профессиональная обработка ошибок
- **UUID** для идентификаторов

### Фронтенд
- **Angular 17** с standalone компонентами
- **PrimeNG 17** для UI компонентов
- **Reactive Forms** для обработки форм
- **RxJS** для реактивности
- **SCSS** для стилизации

## 📋 Требования

- **Node.js** 18+ 
- **PostgreSQL** 12+
- **npm** 8+

## 🚀 Быстрый старт

### 🎯 Мгновенный запуск (рекомендуется)
```bash
# Склонируйте репозиторий
git clone <repository-url>
cd test-task-app

# Запустите одной командой
./quick-start.sh
```

### 🐳 Полный Docker запуск  
```bash
# Запуск всего проекта в контейнерах
./start-docker.sh
```

### 🛠 Интерактивная установка
```bash
# Выберите способ запуска
./start-development.sh
```

### Ручная установка

1. **Установка зависимостей**
```bash
# Корневые зависимости
npm install

# Бэкенд
cd backend && npm install && cd ..

# Фронтенд  
cd frontend && npm install && cd ..
```

2. **Настройка базы данных**
```bash
# Создайте базу PostgreSQL (см. backend/setup-database.md)
sudo -u postgres createdb task_tracker_db

# Настройте переменные окружения
cd backend
cp env.example .env
# Отредактируйте .env с вашими параметрами БД

# Выполните миграции
npx prisma generate
npx prisma migrate dev --name init
```

3. **Запуск приложения**
```bash
# Из корневой директории
npm run dev
```

## 🎮 Способы запуска

| Метод | Описание | Команда | Время запуска |
|-------|----------|---------|---------------|
| **Мгновенный** | PostgreSQL в Docker + локальная разработка | `./quick-start.sh` | ~30 сек |
| **Docker полный** | Все сервисы в контейнерах | `./start-docker.sh` | ~2-3 мин |
| **Локальная разработка** | Все локально (требует PostgreSQL) | `npm run dev` | ~10 сек |
| **Интерактивный** | Выбор способа запуска | `./start-development.sh` | Варьируется |

## 🌐 Доступ к приложению

- **Фронтенд**: [http://localhost:4200](http://localhost:4200)
- **Бэкенд API**: [http://localhost:3000/api/tasks](http://localhost:3000/api/tasks)
- **API Документация (Swagger)**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- **Health Check**: [http://localhost:3000/health](http://localhost:3000/health)
- **Prisma Studio**: `npm run db:studio` → [http://localhost:5555](http://localhost:5555)

## 📚 API Документация

> 🚀 **Интерактивная документация доступна**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

### Основные Endpoints

| Метод | URL | Описание | Body |
|-------|-----|----------|------|
| `GET` | `/api/tasks` | Получить задачи с пагинацией | - |
| `GET` | `/api/tasks/:id` | Получить задачу по ID | - |
| `POST` | `/api/tasks` | Создать задачу | `{title: string, completed?: boolean}` |
| `PATCH` | `/api/tasks/:id` | Обновить задачу | `{title?: string, completed?: boolean}` |
| `DELETE` | `/api/tasks/:id` | Удалить задачу | - |

### Параметры пагинации для GET /api/tasks

| Параметр | Тип | Описание | По умолчанию |
|----------|-----|----------|--------------|
| `page` | number | Номер страницы (≥1) | 1 |
| `limit` | number | Элементов на странице (1-100) | 10 |
| `status` | string | Фильтр: `all`, `completed`, `pending` | `all` |
| `search` | string | Поиск по названию задачи | - |

### Примеры запросов

```bash
# Получить все задачи (первая страница, 10 элементов)
curl http://localhost:3000/api/tasks

# Получить вторую страницу с 5 элементами
curl "http://localhost:3000/api/tasks?page=2&limit=5"

# Получить только выполненные задачи
curl "http://localhost:3000/api/tasks?status=completed"

# Поиск задач по названию
curl "http://localhost:3000/api/tasks?search=TypeScript"

# Комбинированный запрос
curl "http://localhost:3000/api/tasks?page=1&limit=10&status=pending&search=изучить"

# Получить задачу по ID
curl http://localhost:3000/api/tasks/[task-id]

# Создать новую задачу
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Новая задача", "completed": false}'

# Обновить статус задачи
curl -X PATCH http://localhost:3000/api/tasks/[task-id] \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Удалить задачу
curl -X DELETE http://localhost:3000/api/tasks/[task-id]
```

## 🧪 Полезные команды

```bash
# Разработка
npm run dev                    # Запуск в режиме разработки
npm run backend:dev           # Только бэкенд
npm run frontend:dev          # Только фронтенд

# Сборка
npm run backend:build         # Сборка бэкенда
npm run frontend:build        # Сборка фронтенда

# База данных
npm run db:generate           # Генерация Prisma Client
npm run db:migrate            # Применение миграций
npm run db:studio             # Открыть Prisma Studio
npm run db:reset              # Сброс БД (осторожно!)

# Настройка
npm run setup                 # Установка всех зависимостей
npm run setup:backend         # Только бэкенд
npm run setup:frontend        # Только фронтенд
```

## 📂 Структура проекта

```
test-task-app/
├── backend/                  # Node.js API сервер
│   ├── src/
│   │   ├── controllers/      # Контроллеры API
│   │   ├── middleware/       # Middleware (валидация, ошибки)
│   │   ├── models/           # Модели данных
│   │   ├── routes/           # Определения маршрутов
│   │   ├── types/            # TypeScript типы
│   │   ├── utils/            # Утилиты и валидация
│   │   └── index.ts          # Точка входа
│   ├── prisma/               # Схема БД и миграции
│   └── package.json
├── frontend/                 # Angular приложение
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/   # Angular компоненты
│   │   │   ├── models/       # TypeScript интерфейсы
│   │   │   ├── services/     # HTTP сервисы
│   │   │   └── app.component.*
│   │   └── styles.scss       # Глобальные стили
│   └── package.json
└── package.json              # Корневые скрипты
```

## 🎯 Функциональность

### Таблица задач
- **Колонки**: ID (сокращенный), Название, Статус, Чекбокс выполнения, Дата создания, Действия
- **Пагинация**: 10/25/50 записей на страницу
- **Сортировка**: По дате создания (новые сверху)
- **Фильтрация**: Возможность расширения

### Интерактивность
- **Чекбокс**: Мгновенное изменение статуса задачи
- **Кнопка удаления**: С подтверждением через диалог
- **Модальное окно**: Для создания новых задач
- **Toast уведомления**: Обратная связь по действиям

### Валидация
- **Название задачи**: 1-255 символов, обязательное поле
- **Параметры запроса**: Валидация UUID для ID задач
- **Обработка ошибок**: Информативные сообщения на русском

## 💡 Архитектурные решения

- **Standalone компоненты Angular**: Современный подход без NgModules
- **Reactive Forms**: Для типобезопасности и валидации
- **Prisma ORM**: Типобезопасная работа с БД
- **HTTP Interceptors**: Готов для добавления аутентификации
- **Error Boundaries**: Глобальная обработка ошибок
- **Service Layer**: Разделение бизнес-логики и представления

## 🔧 Настройка для продакшена

1. **Переменные окружения**:
   - `NODE_ENV=production`
   - `DATABASE_URL` с продакшен БД
   - Настройка CORS для продакшен доменов

2. **Сборка**:
   ```bash
   npm run backend:build
   npm run frontend:build
   ```

3. **Миграции**:
   ```bash
   npx prisma migrate deploy
   ```

## 👨‍💻 Разработка

Проект создан с учетом лучших практик:

- **Clean Code**: Читаемый и поддерживаемый код
- **TypeScript**: Строгая типизация
- **Error Handling**: Профессиональная обработка ошибок
- **Responsive Design**: Адаптивность
- **Security**: CORS, Rate Limiting, валидация входных данных
- **Performance**: Оптимизированные запросы и рендеринг

## 📄 Лицензия

MIT License - свободное использование для обучения и коммерческих целей.
