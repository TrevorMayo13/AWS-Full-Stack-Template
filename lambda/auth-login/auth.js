const jwt = require('jsonwebtoken');

const generateTokens = (user) => {
  const jwtSecret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

  if (!jwtSecret) {
    throw new Error('JWT_SECRET not configured');
  }

  const payload = {
    userId: user.id,
    email: user.email,
  };

  const token = jwt.sign(payload, jwtSecret, { expiresIn });

  return {
    token,
    refreshToken: token, // For simplicity in local dev, using same token
  };
};

const verifyToken = (token) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET not configured');
  }

  return jwt.verify(token, jwtSecret);
};

const extractTokenFromEvent = (event) => {
  // For local development with SAM, check headers
  if (process.env.NODE_ENV === 'development') {
    const authHeader = event.headers?.['Authorization'] || event.headers?.['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.split(' ')[1];
    }
  } else {
    // For production, AWS API Gateway puts the token in requestContext.authorizer
    if (event.requestContext?.authorizer?.claims) {
      return event.requestContext.authorizer.claims.sub;
    }
  }

  return null;
};

const authenticateEvent = async (event) => {
  try {
    const token = extractTokenFromEvent(event);

    if (!token) {
      return null;
    }

    if (process.env.NODE_ENV === 'development') {
      // Local development: verify JWT token
      return verifyToken(token);
    } else {
      // Production: token is already verified by AWS Cognito
      // Extract user info from Cognito claims
      const claims = event.requestContext?.authorizer?.claims;
      if (claims) {
        return {
          userId: parseInt(claims.sub),
          email: claims.email,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
};

module.exports = {
  generateTokens,
  verifyToken,
  extractTokenFromEvent,
  authenticateEvent
};