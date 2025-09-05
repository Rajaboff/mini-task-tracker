import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validateBody = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errorMessage = error.details
        .map(detail => detail.message)
        .join(', ');
        
      return res.status(400).json({
        success: false,
        error: 'Ошибка валидации',
        details: errorMessage
      });
    }

    req.body = value;
    next();
  };
};

export const validateParams = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false
    });

    if (error) {
      const errorMessage = error.details
        .map(detail => detail.message)
        .join(', ');
        
      return res.status(400).json({
        success: false,
        error: 'Некорректные параметры',
        details: errorMessage
      });
    }

    req.params = value;
    next();
  };
};

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      convert: true // Автоматически конвертирует строки в числа
    });

    if (error) {
      const errorMessage = error.details
        .map(detail => detail.message)
        .join(', ');
        
      return res.status(400).json({
        success: false,
        error: 'Некорректные параметры запроса',
        details: errorMessage
      });
    }

    req.query = value;
    next();
  };
};
