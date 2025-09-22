import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import Joi from 'joi';
import { createUser, getUserByEmail } from '../shared/models';
import { generateTokens } from '../shared/auth';
import {
  successResponse,
  validationErrorResponse,
  internalErrorResponse
} from '../shared/response';

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
});

export const main = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    if (!event.body) {
      return validationErrorResponse('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { error, value } = registerSchema.validate(body);

    if (error) {
      return validationErrorResponse(error.details[0].message);
    }

    const { email, password, firstName, lastName } = value;

    // Check if user already exists
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return {
        statusCode: 409,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': process.env.FRONTEND_URL || 'http://localhost:5173',
          'Access-Control-Allow-Credentials': 'true',
        },
        body: JSON.stringify({
          success: false,
          error: 'User with this email already exists'
        }),
      };
    }

    // Create user
    const user = await createUser({ email, password, firstName, lastName });

    // Generate token
    const { token } = generateTokens(user);

    return {
      statusCode: 201,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': process.env.FRONTEND_URL || 'http://localhost:5173',
        'Access-Control-Allow-Credentials': 'true',
      },
      body: JSON.stringify({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
          },
          token
        },
        message: 'User registered successfully'
      }),
    };
  } catch (error) {
    console.error('Registration error:', error);
    return internalErrorResponse('Registration failed');
  }
};