import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import Joi from 'joi';
import { authenticateEvent } from '../shared/auth';
import { updateUser } from '../shared/models';
import {
  successResponse,
  validationErrorResponse,
  unauthorizedResponse,
  notFoundResponse,
  internalErrorResponse
} from '../shared/response';

const updateUserSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).optional(),
  lastName: Joi.string().min(2).max(50).optional(),
});

export const main = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    // Authenticate the request
    const authResult = await authenticateEvent(event);

    if (!authResult) {
      return unauthorizedResponse('Authentication required');
    }

    if (!event.body) {
      return validationErrorResponse('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { error, value } = updateUserSchema.validate(body);

    if (error) {
      return validationErrorResponse(error.details[0].message);
    }

    const updatedUser = await updateUser(authResult.userId, value);

    if (!updatedUser) {
      return notFoundResponse('User not found');
    }

    return successResponse({
      user: updatedUser
    }, 'Profile updated successfully');
  } catch (error) {
    console.error('Update profile error:', error);
    return internalErrorResponse('Profile update failed');
  }
};