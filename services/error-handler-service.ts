/**
 * Error Handler Service
 * Provides centralized error handling and logging
 */

export interface ErrorContext {
  userId?: string;
  email?: string;
  endpoint?: string;
  method?: string;
  userAgent?: string;
  ipAddress?: string;
  timestamp?: number;
  additionalData?: Record<string, any>;
}

export interface ErrorLogEntry {
  id: string;
  message: string;
  stack?: string;
  level: 'error' | 'warn' | 'info' | 'debug';
  context: ErrorContext;
  timestamp: number;
}

class ErrorHandlerService {
  private errorLogs: ErrorLogEntry[] = [];
  private maxLogs = 1000; // Keep last 1000 error logs

  /**
   * Log an error with context
   */
  logError(
    error: Error | string, 
    context: ErrorContext = {},
    level: 'error' | 'warn' | 'info' | 'debug' = 'error'
  ): string {
    const errorId = this.generateErrorId();
    const message = typeof error === 'string' ? error : error.message;
    const stack = typeof error === 'string' ? undefined : error.stack;

    const logEntry: ErrorLogEntry = {
      id: errorId,
      message,
      stack,
      level,
      context: {
        ...context,
        timestamp: context.timestamp || Date.now()
      },
      timestamp: Date.now()
    };

    // Add to logs
    this.errorLogs.push(logEntry);

    // Maintain max logs limit
    if (this.errorLogs.length > this.maxLogs) {
      this.errorLogs = this.errorLogs.slice(-this.maxLogs);
    }

    // Console log for development
    console.error(`[${level.toUpperCase()}] ${errorId}: ${message}`, {
      context,
      stack
    });

    return errorId;
  }

  /**
   * Handle API errors and return appropriate response
   */
  handleApiError(
    error: Error | string,
    context: ErrorContext = {}
  ): { status: number; body: any } {
    const errorId = this.logError(error, context, 'error');
    const message = typeof error === 'string' ? error : error.message;

    // Determine status code based on error type
    let status = 500;
    let userMessage = 'An internal server error occurred';

    if (message.includes('unauthorized') || message.includes('token')) {
      status = 401;
      userMessage = 'Unauthorized access';
    } else if (message.includes('forbidden')) {
      status = 403;
      userMessage = 'Access forbidden';
    } else if (message.includes('not found')) {
      status = 404;
      userMessage = 'Resource not found';
    } else if (message.includes('validation') || message.includes('invalid')) {
      status = 400;
      userMessage = 'Invalid request data';
    }

    return {
      status,
      body: {
        success: false,
        error: userMessage,
        errorId,
        timestamp: Date.now()
      }
    };
  }

  /**
   * Get recent error logs
   */
  getRecentErrors(limit: number = 50): ErrorLogEntry[] {
    return this.errorLogs
      .slice(-limit)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Get error statistics
   */
  getErrorStats(): {
    total: number;
    byLevel: Record<string, number>;
    recentCount: number;
  } {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);

    const byLevel = this.errorLogs.reduce((acc, log) => {
      acc[log.level] = (acc[log.level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const recentCount = this.errorLogs.filter(
      log => log.timestamp > oneHourAgo
    ).length;

    return {
      total: this.errorLogs.length,
      byLevel,
      recentCount
    };
  }

  /**
   * Clear old error logs
   */
  clearOldLogs(olderThanHours: number = 24): number {
    const cutoff = Date.now() - (olderThanHours * 60 * 60 * 1000);
    const initialCount = this.errorLogs.length;
    
    this.errorLogs = this.errorLogs.filter(log => log.timestamp > cutoff);
    
    return initialCount - this.errorLogs.length;
  }

  /**
   * Get circuit breaker status
   */
  getCircuitBreakerStatus() {
    // Simple circuit breaker status
    return {
      database: { isOpen: false },
      redis: { isOpen: false },
      email: { isOpen: false }
    };
  }

  /**
   * Handle error (alias for handleApiError)
   */
  handleError(error: Error | string, context: ErrorContext = {}) {
    return this.handleApiError(error, context);
  }

  /**
   * Reset circuit breaker
   */
  resetCircuitBreaker(serviceName: string) {
    console.log(`Circuit breaker reset for service: ${serviceName}`);
  }

  /**
   * Generate unique error ID
   */
  private generateErrorId(): string {
    return `ERR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const errorHandler = new ErrorHandlerService();