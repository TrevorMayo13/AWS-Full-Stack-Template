const createResponse = (
  statusCode,
  body,
  headers = {}
) => {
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

const successResponse = (data, message) => {
  return createResponse(200, {
    success: true,
    data,
    message,
  });
};

const errorResponse = (statusCode, error) => {
  return createResponse(statusCode, {
    success: false,
    error,
  });
};

const validationErrorResponse = (error) => {
  return errorResponse(400, error);
};

const unauthorizedResponse = (error = 'Unauthorized') => {
  return errorResponse(401, error);
};

const notFoundResponse = (error = 'Not found') => {
  return errorResponse(404, error);
};

const internalErrorResponse = (error = 'Internal server error') => {
  return errorResponse(500, error);
};

module.exports = {
  createResponse,
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  notFoundResponse,
  internalErrorResponse
};