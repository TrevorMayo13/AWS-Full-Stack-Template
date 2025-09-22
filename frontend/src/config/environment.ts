// Environment configuration for multi-account deployment strategy
export interface EnvironmentConfig {
  apiUrl: string;
  cognitoUserPoolId: string;
  cognitoUserPoolClientId: string;
  cognitoRegion: string;
  environment: 'development' | 'staging' | 'production' | 'branch';
  enableAnalytics: boolean;
  enableDebugLogs: boolean;
  features: {
    newFeatureFlag: boolean;
    // Add more feature flags as needed
  };
}

// Get environment variables with fallbacks
const getEnvVar = (name: string, fallback: string = ''): string => {
  return import.meta.env[name] || fallback;
};

// Determine environment based on hostname or environment variables
const determineEnvironment = (): EnvironmentConfig['environment'] => {
  const hostname = window.location.hostname;
  const envVar = getEnvVar('VITE_ENVIRONMENT');

  if (envVar) {
    return envVar as EnvironmentConfig['environment'];
  }

  // Auto-detect based on hostname patterns
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    return 'development';
  }

  if (hostname.includes('staging.')) {
    return 'staging';
  }

  if (hostname.includes('.dev.')) {
    return 'branch';
  }

  return 'production';
};

const environment = determineEnvironment();

// Environment-specific configurations
const configs: Record<EnvironmentConfig['environment'], Omit<EnvironmentConfig, 'environment'>> = {
  development: {
    apiUrl: getEnvVar('VITE_API_URL', 'http://localhost:3001/api'),
    cognitoUserPoolId: getEnvVar('VITE_COGNITO_USER_POOL_ID', 'us-east-1_dev123'),
    cognitoUserPoolClientId: getEnvVar('VITE_COGNITO_USER_POOL_CLIENT_ID', 'dev123client'),
    cognitoRegion: getEnvVar('VITE_COGNITO_REGION', 'us-east-1'),
    enableAnalytics: false,
    enableDebugLogs: true,
    features: {
      newFeatureFlag: true, // Enable all features in dev
    },
  },

  staging: {
    apiUrl: getEnvVar('VITE_API_URL', 'https://api.staging.fullstack-app.com'),
    cognitoUserPoolId: getEnvVar('VITE_COGNITO_USER_POOL_ID', 'us-east-1_staging123'),
    cognitoUserPoolClientId: getEnvVar('VITE_COGNITO_USER_POOL_CLIENT_ID', 'staging123client'),
    cognitoRegion: getEnvVar('VITE_COGNITO_REGION', 'us-east-1'),
    enableAnalytics: true,
    enableDebugLogs: true,
    features: {
      newFeatureFlag: true, // Test features in staging
    },
  },

  production: {
    apiUrl: getEnvVar('VITE_API_URL', 'https://api.fullstack-app.com'),
    cognitoUserPoolId: getEnvVar('VITE_COGNITO_USER_POOL_ID', 'us-east-1_prod123'),
    cognitoUserPoolClientId: getEnvVar('VITE_COGNITO_USER_POOL_CLIENT_ID', 'prod123client'),
    cognitoRegion: getEnvVar('VITE_COGNITO_REGION', 'us-east-1'),
    enableAnalytics: true,
    enableDebugLogs: false,
    features: {
      newFeatureFlag: false, // Conservative feature rollout in production
    },
  },

  branch: {
    apiUrl: getEnvVar('VITE_API_URL', 'https://api.dev.fullstack-app.com'),
    cognitoUserPoolId: getEnvVar('VITE_COGNITO_USER_POOL_ID', 'us-east-1_dev123'),
    cognitoUserPoolClientId: getEnvVar('VITE_COGNITO_USER_POOL_CLIENT_ID', 'dev123client'),
    cognitoRegion: getEnvVar('VITE_COGNITO_REGION', 'us-east-1'),
    enableAnalytics: false,
    enableDebugLogs: true,
    features: {
      newFeatureFlag: true, // Enable features for branch testing
    },
  },
};

// Export the current environment configuration
export const config: EnvironmentConfig = {
  ...configs[environment],
  environment,
};

// Helper functions for feature flags
export const isFeatureEnabled = (feature: keyof EnvironmentConfig['features']): boolean => {
  return config.features[feature];
};

// Helper function to check if we're in a development environment
export const isDevelopment = (): boolean => {
  return config.environment === 'development' || config.environment === 'branch';
};

// Helper function to check if we're in production
export const isProduction = (): boolean => {
  return config.environment === 'production';
};

// Debug logging helper
export const debugLog = (...args: any[]): void => {
  if (config.enableDebugLogs) {
    console.log('[DEBUG]', ...args);
  }
};

// Environment info for debugging
if (config.enableDebugLogs) {
  console.log('Environment Configuration:', {
    environment: config.environment,
    hostname: window.location.hostname,
    apiUrl: config.apiUrl,
    features: config.features,
  });
}