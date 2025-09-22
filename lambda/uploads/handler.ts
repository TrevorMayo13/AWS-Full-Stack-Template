import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { authenticateEvent } from '../shared/auth';
import {
  successResponse,
  validationErrorResponse,
  unauthorizedResponse,
  internalErrorResponse
} from '../shared/response';

// For local development, we'll store files as base64 encoded strings
// In production, this would upload to S3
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

    // For simplicity in local development, expect base64 encoded file data
    const body = JSON.parse(event.body);

    if (!body.file || !body.filename || !body.mimeType) {
      return validationErrorResponse('File data, filename, and mimeType are required');
    }

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(body.mimeType)) {
      return validationErrorResponse('Invalid file type. Only images and documents are allowed.');
    }

    // Calculate file size from base64 data
    const fileSize = Math.round((body.file.length * 3) / 4);

    // Check file size limit (10MB)
    if (fileSize > 10 * 1024 * 1024) {
      return validationErrorResponse('File size exceeds 10MB limit');
    }

    const fileId = uuidv4();
    const now = new Date();

    // In local development, we'll just return the file metadata
    // In production, this would upload to S3 and store metadata in database
    const fileData = {
      id: fileId,
      userId: authResult.userId,
      filename: `${fileId}_${body.filename}`,
      originalName: body.filename,
      mimeType: body.mimeType,
      size: fileSize,
      url: process.env.NODE_ENV === 'development'
        ? `http://localhost:3001/uploads/${fileId}_${body.filename}`
        : `https://your-s3-bucket.s3.amazonaws.com/${fileId}_${body.filename}`,
      createdAt: now
    };

    // TODO: In production, implement actual S3 upload and database storage
    console.log('File uploaded:', fileData);

    return successResponse({
      file: fileData
    }, 'File uploaded successfully');
  } catch (error) {
    console.error('Upload error:', error);
    return internalErrorResponse('Upload failed');
  }
};