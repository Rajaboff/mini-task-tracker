import { Request, Response, NextFunction } from 'express';
import prisma from '../models/database';
import { CreateTaskRequest, UpdateTaskRequest, PaginationQuery, PaginationMeta } from '../types/task.types';
import { createError, asyncHandler } from '../middleware/errorHandler';

export const getAllTasks = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, status, search } = req.query as unknown as PaginationQuery;
  
  // Базовые условия фильтрации
  const where: any = {};
  
  // Фильтр по статусу
  if (status === 'completed') {
    where.completed = true;
  } else if (status === 'pending') {
    where.completed = false;
  }
  
  // Поиск по названию
  if (search && search.trim()) {
    where.title = {
      contains: search.trim(),
      mode: 'insensitive'
    };
  }
  
  // Подсчет общего количества
  const total = await prisma.task.count({ where });
  
  // Получение задач с пагинацией
  const tasks = await prisma.task.findMany({
    where,
    orderBy: {
      createdAt: 'desc'
    },
    skip: (page - 1) * limit,
    take: limit
  });

  // Метаданные пагинации
  const totalPages = Math.ceil(total / limit);
  const meta: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1
  };

  res.json({
    success: true,
    data: tasks,
    meta,
    message: `Найдено ${total} задач`
  });
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const { title, completed = false }: CreateTaskRequest = req.body;

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      completed
    }
  });

  res.status(201).json({
    success: true,
    data: task,
    message: 'Задача успешно создана'
  });
});

export const updateTask = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const updateData: UpdateTaskRequest = req.body;

  // Проверяем существование задачи
  const existingTask = await prisma.task.findUnique({
    where: { id }
  });

  if (!existingTask) {
    throw createError('Задача не найдена', 404);
  }

  // Обновляем задачу
  const updatedTask = await prisma.task.update({
    where: { id },
    data: {
      ...(updateData.title && { title: updateData.title.trim() }),
      ...(typeof updateData.completed !== 'undefined' && { completed: updateData.completed })
    }
  });

  res.json({
    success: true,
    data: updatedTask,
    message: 'Задача успешно обновлена'
  });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Проверяем существование задачи
  const existingTask = await prisma.task.findUnique({
    where: { id }
  });

  if (!existingTask) {
    throw createError('Задача не найдена', 404);
  }

  // Удаляем задачу
  await prisma.task.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Задача успешно удалена'
  });
});

export const getTaskById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const task = await prisma.task.findUnique({
    where: { id }
  });

  if (!task) {
    throw createError('Задача не найдена', 404);
  }

  res.json({
    success: true,
    data: task,
    message: 'Задача найдена'
  });
});
