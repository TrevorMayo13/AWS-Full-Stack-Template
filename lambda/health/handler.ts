import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { testConnection } from '../shared/database';
import { successResponse, internalErrorResponse } from '../shared/response';

export const main = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const dbConnected = await testConnection();

    const healthInfo = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      database: dbConnected ? 'connected' : 'disconnected'
    };

    if (dbConnected) {
      return successResponse(healthInfo, 'Health check passed');
    } else {
      return {
        statusCode: 503,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': process.env.FRONTEND_URL || 'http://localhost:5173',
          'Access-Control-Allow-Credentials': 'true',
        },
        body: JSON.stringify({
          success: false,
          error: 'Database connection failed',
          data: healthInfo
        }),
      };
    }
  } catch (error) {
    console.error('Health check error:', error);
    return internalErrorResponse('Health check failed');
  }
};