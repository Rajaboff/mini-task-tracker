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
