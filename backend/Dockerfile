# Многоэтапная сборка для оптимизации размера образа
FROM node:18-alpine AS builder

# Установка зависимостей для нативных модулей
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Копируем файлы зависимостей
COPY package*.json ./
COPY prisma ./prisma/

# Устанавливаем все зависимости (включая dev для сборки)
RUN npm ci --legacy-peer-deps

# Генерируем Prisma Client
RUN npx prisma generate

# Копируем исходный код
COPY . .

# Компилируем TypeScript
RUN npm run build

# Продакшн образ
FROM node:18-alpine AS production

# Создаем пользователя для безопасности
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Копируем только необходимые файлы из builder
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./

# Устанавливаем пользователя
USER nodejs

# Открываем порт
EXPOSE 3000

# Создаем скрипт запуска
COPY --chown=nodejs:nodejs docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# Запускаем приложение
ENTRYPOINT ["./docker-entrypoint.sh"]
