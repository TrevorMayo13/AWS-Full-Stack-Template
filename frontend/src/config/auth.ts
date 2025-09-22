// Authentication configuration based on environment
interface AuthConfig {
  useCognito: boolean;
  cognitoConfig: {
    userPoolId: string;
    userPoolClientId: string;
    region: string;
  };
  apiUrl: string;
}

const authConfig: AuthConfig = {
  useCognito: import.meta.env.VITE_USE_COGNITO === 'true',
  cognitoConfig: {
    userPoolId: import.meta.env.VITE_USER_POOL_ID || '',
    userPoolClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID || '',
    region: import.meta.env.VITE_AWS_REGION || 'us-east-1',
  },
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3001',
};

// Validate required config based on auth method
if (authConfig.useCognito) {
  if (!authConfig.cognitoConfig.userPoolId || !authConfig.cognitoConfig.userPoolClientId) {
    console.warn('Cognito configuration incomplete. Required: VITE_USER_POOL_ID, VITE_USER_POOL_CLIENT_ID');
  }
}

export { authConfig };
export type { AuthConfig };