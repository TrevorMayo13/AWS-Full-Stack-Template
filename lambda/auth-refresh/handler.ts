import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { authenticateEvent, generateTokens } from '../shared/auth';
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

    // Generate new token
    const { token } = generateTokens(user);

    return successResponse(
      { token },
      'Token refreshed successfully'
    );
  } catch (error) {
    console.error('Token refresh error:', error);
    return internalErrorResponse('Token refresh failed');
  }
};