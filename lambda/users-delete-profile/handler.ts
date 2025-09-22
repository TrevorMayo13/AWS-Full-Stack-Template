import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { authenticateEvent } from '../shared/auth';
import { deleteUser } from '../shared/models';
import {
  successResponse,
  unauthorizedResponse,
  notFoundResponse,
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

    const deleted = await deleteUser(authResult.userId);

    if (!deleted) {
      return notFoundResponse('User not found');
    }

    return successResponse(
      null,
      'Account deleted successfully'
    );
  } catch (error) {
    console.error('Delete user error:', error);
    return internalErrorResponse('Account deletion failed');
  }
};