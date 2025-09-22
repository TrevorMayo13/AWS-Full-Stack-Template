import { APIGatewayProxyResult } from 'aws-lambda';

export interface ApiResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

export const createResponse = (
  statusCode: number,
  body: ApiResponse,
  headers: Record<string, string> = {}
): APIGatewayProxyResult => {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': process.env.FRONTEND_URL || 'http://localhost:5173',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
      ...headers,
    },
    body: JSON.stringify(body),
  };
};

export const successResponse = (data?: any, message?: string): APIGatewayProxyResult => {
  return createResponse(200, {
    success: true,
    data,
    message,
  });
};

export const errorResponse = (statusCode: number, error: string): APIGatewayProxyResult => {
  return createResponse(statusCode, {
    success: false,
    error,
  });
};

export const validationErrorResponse = (error: string): APIGatewayProxyResult => {
  return errorResponse(400, error);
};

export const unauthorizedResponse = (error: string = 'Unauthorized'): APIGatewayProxyResult => {
  return errorResponse(401, error);
};

export const notFoundResponse = (error: string = 'Not found'): APIGatewayProxyResult => {
  return errorResponse(404, error);
};

export const internalErrorResponse = (error: string = 'Internal server error'): APIGatewayProxyResult => {
  return errorResponse(500, error);
};