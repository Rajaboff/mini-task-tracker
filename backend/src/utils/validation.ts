import Joi from 'joi';

export const createTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.empty': 'Название задачи не может быть пустым',
      'string.min': 'Название задачи должно содержать минимум 1 символ',
      'string.max': 'Название задачи не может превышать 255 символов',
      'any.required': 'Название задачи обязательно'
    }),
  completed: Joi.boolean()
    .optional()
    .default(false)
});

export const updateTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(255)
    .optional()
    .messages({
      'string.empty': 'Название задачи не может быть пустым',
      'string.min': 'Название задачи должно содержать минимум 1 символ',
      'string.max': 'Название задачи не может превышать 255 символов'
    }),
  completed: Joi.boolean()
    .optional()
}).min(1).messages({
  'object.min': 'Необходимо указать хотя бы одно поле для обновления'
});

export const taskIdSchema = Joi.object({
  id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Некорректный формат ID задачи',
      'any.required': 'ID задачи обязателен'
    })
});

// Схема валидации параметров пагинации
export const paginationQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .default(1)
    .messages({
      'number.base': 'Номер страницы должен быть числом',
      'number.integer': 'Номер страницы должен быть целым числом',
      'number.min': 'Номер страницы должен быть больше 0'
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional()
    .default(10)
    .messages({
      'number.base': 'Лимит должен быть числом',
      'number.integer': 'Лимит должен быть целым числом',
      'number.min': 'Лимит должен быть больше 0',
      'number.max': 'Лимит не может превышать 100'
    }),
  status: Joi.string()
    .valid('all', 'completed', 'pending')
    .optional()
    .default('all')
    .messages({
      'any.only': 'Статус должен быть одним из: all, completed, pending'
    }),
  search: Joi.string()
    .optional()
    .allow('')
    .max(255)
    .messages({
      'string.max': 'Поисковый запрос не может превышать 255 символов'
    })
});
