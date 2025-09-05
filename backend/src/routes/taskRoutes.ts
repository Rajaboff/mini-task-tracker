import { Router } from 'express';
import {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskById
} from '../controllers/taskController';
import { validateBody, validateParams } from '../middleware/validation';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema
} from '../utils/validation';
import {
  readLimiter,
  strictLimiter,
  criticalLimiter
} from '../middleware/rateLimiter';

const router = Router();

// GET /api/tasks - получить все задачи (мягкий лимит для чтения)
router.get(
  '/', 
  readLimiter,
  getAllTasks
);

// GET /api/tasks/:id - получить задачу по ID (мягкий лимит для чтения)
router.get(
  '/:id',
  readLimiter,
  validateParams(taskIdSchema),
  getTaskById
);

// POST /api/tasks - создать новую задачу (строгий лимит для создания)
router.post(
  '/',
  strictLimiter,
  validateBody(createTaskSchema),
  createTask
);

// PATCH /api/tasks/:id - обновить задачу (строгий лимит для изменения)
router.patch(
  '/:id',
  strictLimiter,
  validateParams(taskIdSchema),
  validateBody(updateTaskSchema),
  updateTask
);

// DELETE /api/tasks/:id - удалить задачу (критический лимит для удаления)
router.delete(
  '/:id',
  criticalLimiter,
  validateParams(taskIdSchema),
  deleteTask
);

export default router;
