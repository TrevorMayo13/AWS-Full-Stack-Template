import { useCognitoAuth } from '../contexts/CognitoAuthProvider';
import { useCustomAuth } from '../contexts/CustomAuthProvider';
import { authConfig } from '../config/auth';
import type { AuthContextType } from '../types/index';

// Unified hook that returns the appropriate auth context
export const useAuth = (): AuthContextType => {
  // Use the appropriate auth hook based on configuration
  // This works because only one provider is rendered at a time
  try {
    if (authConfig.useCognito) {
      return useCognitoAuth();
    } else {
      return useCustomAuth();
    }
  } catch (error) {
    // Fallback to the other auth method if one fails
    console.warn('Auth context error, trying fallback:', error);
    if (authConfig.useCognito) {
      return useCustomAuth();
    } else {
      return useCognitoAuth();
    }
  }
};