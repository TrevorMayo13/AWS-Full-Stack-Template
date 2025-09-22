import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import Joi from 'joi';
import { getUserByEmail, verifyPassword } from '../shared/models';
import { generateTokens } from '../shared/auth';
import {
  successResponse,
  validationErrorResponse,
  unauthorizedResponse,
  internalErrorResponse
} from '../shared/response';

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const main = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    if (!event.body) {
      return validationErrorResponse('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { error, value } = loginSchema.validate(body);

    if (error) {
      return validationErrorResponse(error.details[0].message);
    }

    const { email, password } = value;

    // Get user with password
    const user = await getUserByEmail(email);
    if (!user || !user.password) {
      return unauthorizedResponse('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return unauthorizedResponse('Invalid email or password');
    }

    // Generate token
    const { token } = generateTokens(user);

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      token
    }, 'Login successful');
  } catch (error) {
    console.error('Login error:', error);
    return internalErrorResponse('Login failed');
  }
};