import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

/**
 * Общий rate limiter для всех API эндпоинтов
 * Лимит: 100 запросов за 15 минут на IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // Максимум 100 запросов за окно
  message: {
    success: false,
    error: 'Слишком много запросов с этого IP. Попробуйте позже.',
    retryAfter: '15 минут'
  },
  standardHeaders: true, // Возвращать rate limit info в заголовках `RateLimit-*`
  legacyHeaders: false, // Отключить заголовки `X-RateLimit-*`
  handler: (req: Request, res: Response) => {
    console.log(`Rate limit exceeded for IP: ${req.ip} at ${new Date().toISOString()}`);
    res.status(429).json({
      success: false,
      error: 'Слишком много запросов с этого IP. Попробуйте позже.',
      retryAfter: '15 минут',
      limit: 100,
      windowMs: 15 * 60 * 1000
    });
  }
});

/**
 * Строгий rate limiter для операций создания/изменения/удаления
 * Лимит: 20 запросов за 15 минут на IP
 */
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 20, // Максимум 20 запросов за окно
  message: {
    success: false,
    error: 'Слишком много операций изменения данных. Попробуйте позже.',
    retryAfter: '15 минут'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    console.log(`Strict rate limit exceeded for IP: ${req.ip} at ${new Date().toISOString()}`);
    res.status(429).json({
      success: false,
      error: 'Слишком много операций изменения данных. Попробуйте позже.',
      retryAfter: '15 минут',
      limit: 20,
      windowMs: 15 * 60 * 1000
    });
  }
});

/**
 * Мягкий rate limiter для операций чтения
 * Лимит: 200 запросов за 15 минут на IP
 */
export const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 200, // Максимум 200 запросов за окно
  message: {
    success: false,
    error: 'Слишком много запросов на чтение. Попробуйте позже.',
    retryAfter: '15 минут'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    console.log(`Read rate limit exceeded for IP: ${req.ip} at ${new Date().toISOString()}`);
    res.status(429).json({
      success: false,
      error: 'Слишком много запросов на чтение. Попробуйте позже.',
      retryAfter: '15 минут',
      limit: 200,
      windowMs: 15 * 60 * 1000
    });
  }
});

/**
 * Очень строгий rate limiter для критических операций
 * Лимит: 5 запросов за минуту на IP
 */
export const criticalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 минута
  max: 5, // Максимум 5 запросов за минуту
  message: {
    success: false,
    error: 'Слишком много критических операций. Попробуйте позже.',
    retryAfter: '1 минута'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    console.log(`Critical rate limit exceeded for IP: ${req.ip} at ${new Date().toISOString()}`);
    res.status(429).json({
      success: false,
      error: 'Слишком много критических операций. Попробуйте позже.',
      retryAfter: '1 минута',
      limit: 5,
      windowMs: 1 * 60 * 1000
    });
  }
});
