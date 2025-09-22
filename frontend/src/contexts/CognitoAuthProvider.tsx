import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { Amplify } from 'aws-amplify';
import { signUp, signIn, signOut, getCurrentUser, fetchAuthSession, confirmSignUp, resendSignUpCode } from 'aws-amplify/auth';
import type { AuthContextType, LoginCredentials, RegisterData, User } from '../types/index';
import { authConfig } from '../config/auth';

// Configure Amplify
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: authConfig.cognitoConfig.userPoolId,
      userPoolClientId: authConfig.cognitoConfig.userPoolClientId,
    },
  },
}, {
  ssr: false,
});

const CognitoAuthContext = createContext<AuthContextType | undefined>(undefined);

interface CognitoAuthProviderProps {
  children: ReactNode;
}

export const CognitoAuthProvider: React.FC<CognitoAuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingConfirmation, setPendingConfirmation] = useState<string | null>(null);

  const isAuthenticated = !!user && !!token;

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      setIsLoading(true);
      const currentUser = await getCurrentUser();
      const session = await fetchAuthSession();

      if (currentUser && session.tokens?.accessToken) {
        const userData: User = {
          id: currentUser.userId,
          email: currentUser.signInDetails?.loginId || '',
          firstName: currentUser.signInDetails?.loginId?.split('@')[0] || 'User',
          lastName: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setUser(userData);
        setToken(session.tokens.accessToken.toString());
      }
    } catch (error) {
      console.log('No authenticated user found');
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      const signInResult = await signIn({
        username: credentials.email,
        password: credentials.password,
      });

      if (signInResult.isSignedIn) {
        await checkAuthState();
      } else {
        throw new Error('Sign in not complete');
      }
    } catch (error: any) {
      console.error('Cognito login error:', error);
      throw new Error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    try {
      setIsLoading(true);

      // Sign up with Cognito
      const signUpResult = await signUp({
        username: data.email,
        password: data.password,
        options: {
          userAttributes: {
            email: data.email,
            given_name: data.firstName,
            family_name: data.lastName,
          },
        },
      });

      if (signUpResult.isSignUpComplete) {
        // Auto sign in after successful registration
        await login({ email: data.email, password: data.password });
      } else {
        // Set pending confirmation state
        setPendingConfirmation(data.email);
        console.log('Registration successful, confirmation required');
      }
    } catch (error: any) {
      console.error('Cognito registration error:', error);
      throw new Error(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const confirmSignUpHandler = async (email: string, code: string) => {
    try {
      setIsLoading(true);

      await confirmSignUp({
        username: email,
        confirmationCode: code,
      });

      // Clear pending confirmation
      setPendingConfirmation(null);

      console.log('Email confirmed successfully');
    } catch (error: any) {
      console.error('Confirmation error:', error);
      throw new Error(error.message || 'Confirmation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const resendConfirmationCodeHandler = async (email: string) => {
    try {
      await resendSignUpCode({
        username: email,
      });
      console.log('Confirmation code resent');
    } catch (error: any) {
      console.error('Resend code error:', error);
      throw new Error(error.message || 'Failed to resend code');
    }
  };

  const logout = async () => {
    try {
      await signOut();
      setUser(null);
      setToken(null);
    } catch (error) {
      console.error('Logout error:', error);
      // Force local logout even if Cognito logout fails
      setUser(null);
      setToken(null);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    pendingConfirmation,
    login,
    register,
    confirmSignUp: confirmSignUpHandler,
    resendConfirmationCode: resendConfirmationCodeHandler,
    logout,
  };

  return (
    <CognitoAuthContext.Provider value={value}>
      {children}
    </CognitoAuthContext.Provider>
  );
};

export const useCognitoAuth = (): AuthContextType => {
  const context = useContext(CognitoAuthContext);
  if (context === undefined) {
    throw new Error('useCognitoAuth must be used within a CognitoAuthProvider');
  }
  return context;
};