// AWS Amplify configuration for multi-environment setup
import { Amplify } from 'aws-amplify';
import { config } from './environment';

// Configure AWS Amplify based on current environment
const awsConfig = {
  Auth: {
    Cognito: {
      userPoolId: config.cognitoUserPoolId,
      userPoolClientId: config.cognitoUserPoolClientId,
      loginWith: {
        email: true,
        username: false,
      },
      signUpVerificationMethod: 'code',
      userAttributes: {
        email: {
          required: true,
        },
      },
      allowGuestAccess: true,
      passwordFormat: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireNumbers: true,
        requireSpecialCharacters: true,
      },
    },
  },
  API: {
    REST: {
      [config.environment]: {
        endpoint: config.apiUrl,
        region: config.cognitoRegion,
      },
    },
  },
  Storage: {
    S3: {
      region: config.cognitoRegion,
      // S3 bucket configuration will be set dynamically
    },
  },
};

// Initialize Amplify
Amplify.configure(awsConfig);

export { awsConfig };