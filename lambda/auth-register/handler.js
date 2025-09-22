const AWS = require('aws-sdk');
const Joi = require('joi');
const {
  successResponse,
  validationErrorResponse,
  internalErrorResponse
} = require('./response');

const cognito = new AWS.CognitoIdentityServiceProvider({ region: process.env.AWS_REGION || 'us-east-1' });

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
});

exports.main = async (event) => {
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

    // Register user with Cognito
    const params = {
      ClientId: process.env.USER_POOL_CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [
        {
          Name: 'email',
          Value: email
        },
        {
          Name: 'given_name',
          Value: firstName
        },
        {
          Name: 'family_name',
          Value: lastName
        }
      ]
    };

    const result = await cognito.signUp(params).promise();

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
          userSub: result.UserSub,
          email: email,
          firstName: firstName,
          lastName: lastName,
        },
        message: 'User registered successfully. Please check your email to verify your account.'
      }),
    };
  } catch (error) {
    console.error('Registration error:', error);

    // Handle Cognito-specific errors
    if (error.code === 'UsernameExistsException') {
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

    return internalErrorResponse('Registration failed');
  }
};