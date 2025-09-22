const AWS = require('aws-sdk');
const Joi = require('joi');
const {
  successResponse,
  validationErrorResponse,
  unauthorizedResponse,
  internalErrorResponse
} = require('./response');

const cognito = new AWS.CognitoIdentityServiceProvider({ region: process.env.AWS_REGION || 'us-east-1' });

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

exports.main = async (event) => {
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

    // Authenticate with Cognito
    const params = {
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: process.env.USER_POOL_CLIENT_ID,
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password
      }
    };

    const result = await cognito.initiateAuth(params).promise();

    return successResponse({
      accessToken: result.AuthenticationResult.AccessToken,
      idToken: result.AuthenticationResult.IdToken,
      refreshToken: result.AuthenticationResult.RefreshToken,
      expiresIn: result.AuthenticationResult.ExpiresIn
    }, 'Login successful');
  } catch (error) {
    console.error('Login error:', error);

    // Handle Cognito-specific errors
    if (error.code === 'NotAuthorizedException' || error.code === 'UserNotFoundException') {
      return unauthorizedResponse('Invalid email or password');
    }

    return internalErrorResponse('Login failed');
  }
};