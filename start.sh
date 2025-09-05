#!/bin/bash

# Быстрый запуск мини-трекера задач

echo "🚀 Быстрый запуск мини-трекера задач"
echo ""

# Остановка всех Docker контейнеров
echo "🧹 Остановка предыдущих контейнеров..."
docker-compose down 2>/dev/null

# Остановка существующего контейнера (если есть)
docker stop task_tracker_db_simple 2>/dev/null || true
docker rm task_tracker_db_simple 2>/dev/null || true

# Запуск только PostgreSQL в фоне
echo "🗄️  Запуск PostgreSQL..."
docker run -d \
  --name task_tracker_db_simple \
  -e POSTGRES_DB=task_tracker_db \
  -e POSTGRES_USER=task_user \
  -e POSTGRES_PASSWORD=task_password \
  -p 5434:5432 \
  postgres:15

echo "⏳ Ожидание готовности PostgreSQL..."
for i in {1..30}; do
  if docker exec task_tracker_db_simple pg_isready -U task_user 2>/dev/null; then
    echo "✅ PostgreSQL готов!"
    break
  fi
  echo "   Попытка $i/30..."
  sleep 2
done

# Обновление .env для подключения к Docker PostgreSQL
echo "⚙️  Настройка переменных окружения..."
cd backend

# Удаляем старый .env и создаем новый
rm -f .env
cat > .env << 'EOF'
DATABASE_URL="postgresql://task_user:task_password@localhost:5434/task_tracker_db"
PORT=3000
NODE_ENV=development
EOF

echo "✅ .env файл создан"

# Проверка и установка зависимостей бэкенда
if [ ! -d "node_modules" ]; then
    echo "📦 Установка зависимостей бэкенда..."
    npm install
else
    echo "🔧 Проверка недостающих зависимостей бэкенда..."
    # Список критически важных зависимостей
    REQUIRED_DEPS=("express-rate-limit" "@prisma/client" "express" "joi" "cors" "swagger-jsdoc" "swagger-ui-express")
    MISSING_DEPS=()
    
    for dep in "${REQUIRED_DEPS[@]}"; do
        if ! npm list "$dep" &>/dev/null; then
            MISSING_DEPS+=("$dep")
        fi
    done
    
    if [ ${#MISSING_DEPS[@]} -gt 0 ]; then
        echo "📦 Установка недостающих зависимостей: ${MISSING_DEPS[*]}"
        npm install "${MISSING_DEPS[@]}"
    else
        echo "✅ Все зависимости бэкенда актуальны"
    fi
fi

# Применение миграций
echo "🗄️  Применение миграций..."
npx prisma generate
npx prisma migrate dev --name init 2>/dev/null || npx prisma db push

# Запуск бэкенда
echo "🔧 Запуск бэкенда..."
npm run dev &
BACKEND_PID=$!

cd ../frontend

# Проверка и установка зависимостей фронтенда
if [ ! -d "node_modules" ]; then
    echo "📦 Установка зависимостей фронтенда..."
    npm install
fi

# Проверка и установка Angular DevKit (если отсутствует)
echo "🔧 Проверка Angular зависимостей..."
if ! npm list @angular-devkit/build-angular &>/dev/null; then
    echo "📦 Установка @angular-devkit/build-angular..."
    npm install @angular-devkit/build-angular --save-dev
fi

# Проверка Angular CLI
if ! npx ng version &>/dev/null; then
    echo "🔧 Установка дополнительных Angular зависимостей..."
    npm install @angular/cli --save-dev
fi

# Запуск фронтенда
echo "🎨 Запуск фронтенда..."
npx ng serve --port 4200 &
FRONTEND_PID=$!

echo ""
echo "🎉 Приложение запущено!"
echo ""
echo "📊 Доступные сервисы:"
echo "   🌐 Фронтенд:     http://localhost:4200"
echo "   🔌 Backend API:  http://localhost:3000"
echo "   🗄️  База данных: localhost:5434"
echo ""
echo "🧪 Тестирование:"
echo "   curl http://localhost:3000/health"
echo ""
echo "🛑 Для остановки нажмите Ctrl+C"

# Обработчик сигнала для корректной остановки
trap "echo '🛑 Остановка сервисов...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; docker stop task_tracker_db_simple 2>/dev/null; docker rm task_tracker_db_simple 2>/dev/null; exit" INT

# Ожидание завершения процессов
wait
