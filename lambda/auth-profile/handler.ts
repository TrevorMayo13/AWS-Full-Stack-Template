import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { authenticateEvent } from '../shared/auth';
import { getUserById } from '../shared/models';
import {
  successResponse,
  unauthorizedResponse,
  internalErrorResponse
} from '../shared/response';

export const main = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    // Authenticate the request
    const authResult = await authenticateEvent(event);

    if (!authResult) {
      return unauthorizedResponse('Authentication required');
    }

    // Get user details
    const user = await getUserById(authResult.userId);

    if (!user) {
      return unauthorizedResponse('User not found');
    }

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    return internalErrorResponse('Failed to get profile');
  }
};