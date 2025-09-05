import { Router } from 'express';
import {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskById
} from '../controllers/taskController';
import { validateBody, validateParams, validateQuery } from '../middleware/validation';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  paginationQuerySchema
} from '../utils/validation';
import {
  readLimiter,
  strictLimiter,
  criticalLimiter
} from '../middleware/rateLimiter';

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: API для управления задачами
 */

const router = Router();

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Получить список задач с пагинацией
 *     description: Возвращает список задач с поддержкой пагинации, фильтрации и поиска
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/StatusParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *     responses:
 *       200:
 *         description: Успешно получен список задач
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedTaskResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get(
  '/', 
  readLimiter,
  validateQuery(paginationQuerySchema),
  getAllTasks
);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Получить задачу по ID
 *     description: Возвращает конкретную задачу по её уникальному идентификатору
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/TaskIdParam'
 *     responses:
 *       200:
 *         description: Задача успешно найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get(
  '/:id',
  readLimiter,
  validateParams(taskIdSchema),
  getTaskById
);

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Создать новую задачу
 *     description: Создает новую задачу с указанным названием и статусом
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTaskRequest'
 *     responses:
 *       201:
 *         description: Задача успешно создана
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post(
  '/',
  strictLimiter,
  validateBody(createTaskSchema),
  createTask
);

/**
 * @swagger
 * /tasks/{id}:
 *   patch:
 *     summary: Обновить задачу
 *     description: Обновляет существующую задачу по её уникальному идентификатору
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/TaskIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTaskRequest'
 *     responses:
 *       200:
 *         description: Задача успешно обновлена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.patch(
  '/:id',
  strictLimiter,
  validateParams(taskIdSchema),
  validateBody(updateTaskSchema),
  updateTask
);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Удалить задачу
 *     description: Удаляет существующую задачу по её уникальному идентификатору
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/TaskIdParam'
 *     responses:
 *       200:
 *         description: Задача успешно удалена
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Задача успешно удалена"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.delete(
  '/:id',
  criticalLimiter,
  validateParams(taskIdSchema),
  deleteTask
);

export default router;
