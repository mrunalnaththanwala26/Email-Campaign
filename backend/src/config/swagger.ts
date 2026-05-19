import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './index';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Email Marketing SaaS API',
      version: '1.0.0',
      description: 'REST API for campaign and contact management',
    },
    servers: [{ url: `${config.apiPrefix}`, description: 'API v1' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/**/*.routes.ts', './dist/**/*.routes.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
