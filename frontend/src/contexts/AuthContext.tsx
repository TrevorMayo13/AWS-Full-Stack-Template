import React, { createContext, type ReactNode } from 'react';
import { CognitoAuthProvider } from './CognitoAuthProvider';
import { CustomAuthProvider } from './CustomAuthProvider';
import { authConfig } from '../config/auth';

// Export the useAuth hook
export { useAuth } from '../hooks/useAuth';

interface AuthProviderProps {
  children: ReactNode;
}

// Create a unified context that wraps both providers
const UnifiedAuthContext = createContext<{ useCognito: boolean }>({ useCognito: false });

// Unified Auth Provider that switches based on environment
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  console.log(`🔐 Using ${authConfig.useCognito ? 'Cognito' : 'Custom JWT'} authentication`);

  const Provider = authConfig.useCognito ? CognitoAuthProvider : CustomAuthProvider;

  return (
    <UnifiedAuthContext.Provider value={{ useCognito: authConfig.useCognito }}>
      <Provider>{children}</Provider>
    </UnifiedAuthContext.Provider>
  );
};