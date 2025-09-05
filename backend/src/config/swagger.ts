import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task Tracker API',
      version: '1.0.0',
      description: 'API для мини-трекера задач',
      contact: {
        name: 'Task Tracker API Support',
        email: 'support@tasktracker.com'
      }
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production' 
          ? 'https://your-production-url.com/api' 
          : 'http://localhost:3000/api',
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
      }
    ],
    components: {
      schemas: {
        Task: {
          type: 'object',
          required: ['id', 'title', 'completed', 'createdAt', 'updatedAt'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Уникальный идентификатор задачи'
            },
            title: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              description: 'Название задачи'
            },
            completed: {
              type: 'boolean',
              description: 'Статус выполнения задачи'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Дата создания задачи'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Дата последнего обновления задачи'
            }
          },
          example: {
            id: '123e4567-e89b-12d3-a456-426614174000',
            title: 'Изучить TypeScript',
            completed: false,
            createdAt: '2024-01-15T10:30:00.000Z',
            updatedAt: '2024-01-15T10:30:00.000Z'
          }
        },
        CreateTaskRequest: {
          type: 'object',
          required: ['title'],
          properties: {
            title: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              description: 'Название задачи'
            },
            completed: {
              type: 'boolean',
              default: false,
              description: 'Статус выполнения задачи'
            }
          },
          example: {
            title: 'Изучить TypeScript',
            completed: false
          }
        },
        UpdateTaskRequest: {
          type: 'object',
          minProperties: 1,
          properties: {
            title: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              description: 'Название задачи'
            },
            completed: {
              type: 'boolean',
              description: 'Статус выполнения задачи'
            }
          },
          example: {
            completed: true
          }
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              minimum: 1,
              description: 'Текущая страница'
            },
            limit: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              description: 'Количество элементов на странице'
            },
            total: {
              type: 'integer',
              minimum: 0,
              description: 'Общее количество элементов'
            },
            totalPages: {
              type: 'integer',
              minimum: 0,
              description: 'Общее количество страниц'
            },
            hasNext: {
              type: 'boolean',
              description: 'Есть ли следующая страница'
            },
            hasPrev: {
              type: 'boolean',
              description: 'Есть ли предыдущая страница'
            }
          }
        },
        TaskResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Статус выполнения запроса'
            },
            data: {
              oneOf: [
                { $ref: '#/components/schemas/Task' },
                {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Task' }
                }
              ]
            },
            message: {
              type: 'string',
              description: 'Сообщение о результате операции'
            }
          }
        },
        PaginatedTaskResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Статус выполнения запроса'
            },
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Task' }
            },
            meta: {
              $ref: '#/components/schemas/PaginationMeta'
            },
            message: {
              type: 'string',
              description: 'Сообщение о результате операции'
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              description: 'Описание ошибки'
            },
            details: {
              type: 'string',
              description: 'Подробности ошибки'
            }
          }
        },
        HealthResponse: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              example: 'OK'
            },
            timestamp: {
              type: 'string',
              format: 'date-time'
            },
            service: {
              type: 'string',
              example: 'Task Tracker API'
            }
          }
        }
      },
      parameters: {
        PageParam: {
          name: 'page',
          in: 'query',
          description: 'Номер страницы',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1
          }
        },
        LimitParam: {
          name: 'limit',
          in: 'query',
          description: 'Количество элементов на странице',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
          }
        },
        StatusParam: {
          name: 'status',
          in: 'query',
          description: 'Фильтр по статусу задач',
          required: false,
          schema: {
            type: 'string',
            enum: ['all', 'completed', 'pending'],
            default: 'all'
          }
        },
        SearchParam: {
          name: 'search',
          in: 'query',
          description: 'Поиск по названию задачи',
          required: false,
          schema: {
            type: 'string',
            maxLength: 255
          }
        },
        TaskIdParam: {
          name: 'id',
          in: 'path',
          description: 'Уникальный идентификатор задачи',
          required: true,
          schema: {
            type: 'string',
            format: 'uuid'
          }
        }
      },
      responses: {
        BadRequest: {
          description: 'Некорректный запрос',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        NotFound: {
          description: 'Ресурс не найден',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        TooManyRequests: {
          description: 'Слишком много запросов',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        InternalServerError: {
          description: 'Внутренняя ошибка сервера',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // Пути к файлам с JSDoc комментариями
};

export const specs = swaggerJsdoc(options);
