/**
 * Graceful Degradation Service
 * Provides fallback mechanisms when services are unavailable
 */

export interface ServiceStatus {
  name: string;
  isAvailable: boolean;
  lastChecked: number;
  errorCount: number;
  lastError?: string;
}

export interface FallbackOptions {
  useCache?: boolean;
  cacheTimeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

class GracefulDegradationService {
  private services: Map<string, ServiceStatus> = new Map();
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();
  private readonly maxErrorCount = 5;
  private readonly checkInterval = 30000; // 30 seconds

  constructor() {
    // Initialize known services
    this.registerService('redis');
    this.registerService('database');
    this.registerService('email');
    this.registerService('pdf');
  }

  /**
   * Register a service for monitoring
   */
  registerService(serviceName: string): void {
    this.services.set(serviceName, {
      name: serviceName,
      isAvailable: true,
      lastChecked: Date.now(),
      errorCount: 0
    });
  }

  /**
   * Mark service as failed
   */
  markServiceFailed(serviceName: string, error: string): void {
    const service = this.services.get(serviceName);
    if (service) {
      service.errorCount++;
      service.lastError = error;
      service.lastChecked = Date.now();
      
      if (service.errorCount >= this.maxErrorCount) {
        service.isAvailable = false;
      }
      
      this.services.set(serviceName, service);
    }
  }

  /**
   * Mark service as recovered
   */
  markServiceRecovered(serviceName: string): void {
    const service = this.services.get(serviceName);
    if (service) {
      service.isAvailable = true;
      service.errorCount = 0;
      service.lastError = undefined;
      service.lastChecked = Date.now();
      this.services.set(serviceName, service);
    }
  }

  /**
   * Check if service is available
   */
  isServiceAvailable(serviceName: string): boolean {
    const service = this.services.get(serviceName);
    return service ? service.isAvailable : false;
  }

  /**
   * Execute operation with fallback
   */
  async executeWithFallback<T>(
    serviceName: string,
    operation: () => Promise<T>,
    fallback: () => Promise<T> | T,
    options: FallbackOptions = {}
  ): Promise<T> {
    const {
      useCache = true,
      cacheTimeout = 300000, // 5 minutes
      retryAttempts = 3,
      retryDelay = 1000
    } = options;

    // Check if service is available
    if (!this.isServiceAvailable(serviceName)) {
      console.warn(`Service ${serviceName} is unavailable, using fallback`);
      return await fallback();
    }

    // Try the main operation with retries
    for (let attempt = 1; attempt <= retryAttempts; attempt++) {
      try {
        const result = await operation();
        
        // Mark service as recovered if it was failing
        this.markServiceRecovered(serviceName);
        
        // Cache successful result if enabled
        if (useCache) {
          this.cacheResult(`${serviceName}_last_success`, result, cacheTimeout);
        }
        
        return result;
        
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Service ${serviceName} attempt ${attempt} failed:`, errorMessage);
        
        this.markServiceFailed(serviceName, errorMessage);
        
        // If this is the last attempt, use fallback
        if (attempt === retryAttempts) {
          console.warn(`All attempts failed for ${serviceName}, using fallback`);
          return await fallback();
        }
        
        // Wait before retry
        if (attempt < retryAttempts) {
          await this.delay(retryDelay * attempt);
        }
      }
    }

    // This should never be reached, but just in case
    return await fallback();
  }

  /**
   * Cache result with TTL
   */
  cacheResult(key: string, data: any, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  /**
   * Get cached result if valid
   */
  getCachedResult<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    const isExpired = Date.now() - cached.timestamp > cached.ttl;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data as T;
  }

  /**
   * Get service status summary
   */
  getServiceStatus(): ServiceStatus[] {
    return Array.from(this.services.values());
  }

  /**
   * Get degradation summary
   */
  getDegradationSummary(): {
    totalServices: number;
    availableServices: number;
    degradedServices: string[];
    overallHealth: 'healthy' | 'degraded' | 'critical';
  } {
    const services = Array.from(this.services.values());
    const availableServices = services.filter(s => s.isAvailable).length;
    const degradedServices = services.filter(s => !s.isAvailable).map(s => s.name);
    
    let overallHealth: 'healthy' | 'degraded' | 'critical';
    if (availableServices === services.length) {
      overallHealth = 'healthy';
    } else if (availableServices > services.length / 2) {
      overallHealth = 'degraded';
    } else {
      overallHealth = 'critical';
    }
    
    return {
      totalServices: services.length,
      availableServices,
      degradedServices,
      overallHealth
    };
  }

  /**
   * Get degradation status
   */
  getDegradationStatus() {
    return this.getDegradationSummary();
  }

  /**
   * Clear expired cache entries
   */
  clearExpiredCache(): number {
    const now = Date.now();
    let cleared = 0;
    
    for (const [key, cached] of this.cache.entries()) {
      if (now - cached.timestamp > cached.ttl) {
        this.cache.delete(key);
        cleared++;
      }
    }
    
    return cleared;
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const gracefulDegradation = new GracefulDegradationService();