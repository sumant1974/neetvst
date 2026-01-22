/**
 * Token Validation Service
 * Handles JWT token validation and user authentication
 */

import { JWTPayload, jwtVerify, importJWK } from 'jose';

export interface TokenValidationResult {
  isValid: boolean;
  payload?: JWTPayload;
  error?: string;
}

export interface UserTokenPayload extends JWTPayload {
  email: string;
  name: string;
  rollNumber: string;
  applicationNumber: string;
  iat?: number;
  exp?: number;
}

class TokenValidationService {
  private jwkKey: any = null;

  constructor() {
    this.initializeJWK();
  }

  private async initializeJWK() {
    try {
      // Initialize JWK key for token verification
      const secret = process.env.JWT_SECRET || 'default-secret-key';
      this.jwkKey = await importJWK({ k: secret, alg: 'HS256', kty: 'oct' }, 'HS256');
    } catch (error) {
      console.error('Failed to initialize JWK key:', error);
    }
  }

  /**
   * Validate JWT token from request headers
   */
  async validateToken(token: string): Promise<TokenValidationResult> {
    try {
      if (!token) {
        return {
          isValid: false,
          error: 'No token provided'
        };
      }

      // Remove 'Bearer ' prefix if present
      const cleanToken = token.replace(/^Bearer\s+/, '');

      if (!this.jwkKey) {
        await this.initializeJWK();
      }

      const { payload } = await jwtVerify(cleanToken, this.jwkKey);

      return {
        isValid: true,
        payload: payload as UserTokenPayload
      };

    } catch (error) {
      console.error('Token validation error:', error);
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Token validation failed'
      };
    }
  }

  /**
   * Extract token from Authorization header
   */
  extractTokenFromHeader(authHeader: string | null): string | null {
    if (!authHeader) return null;
    
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }
    
    return parts[1];
  }

  /**
   * Validate request and extract user payload
   */
  async validateRequest(request: Request): Promise<TokenValidationResult> {
    const authHeader = request.headers.get('Authorization');
    const token = this.extractTokenFromHeader(authHeader);
    
    if (!token) {
      return {
        isValid: false,
        error: 'No authorization token found'
      };
    }

    return this.validateToken(token);
  }
}

// Export singleton instance
export const tokenValidation = new TokenValidationService();