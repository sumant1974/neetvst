import { Redis, Cluster } from 'ioredis'

/**
 * Enhanced Redis Configuration with Connection Pooling and Error Recovery
 * Implements performance optimization and reliability improvements
 */

interface RedisConnectionConfig {
  host: string;
  port: number;
  password?: string;
  maxRetriesPerRequest: number;
  retryDelayOnFailover: number;
  enableReadyCheck: boolean;
  lazyConnect: boolean;
  keepAlive: number;
  connectTimeout: number;
  commandTimeout: number;
  family: number;
  db: number;
}

const redisConfig: RedisConnectionConfig = {
  host: process.env.REDIS_HOST || '172.16.0.3',
  port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
  enableReadyCheck: true,
  lazyConnect: true,
  keepAlive: 30000, // 30 seconds
  connectTimeout: 10000, // 10 seconds
  commandTimeout: 5000, // 5 seconds
  family: 4, // IPv4
  db: 0
};

/**
 * Connection Pool Manager for Redis
 */
class RedisConnectionPool {
  private connections: Redis[] = [];
  private readonly poolSize: number;
  private currentIndex = 0;
  private healthCheckInterval?: NodeJS.Timeout;

  constructor(poolSize = 5) {
    this.poolSize = poolSize;
    this.initializePool();
    this.startHealthCheck();
  }

  private initializePool(): void {
    for (let i = 0; i < this.poolSize; i++) {
      const connection = new Redis({
        ...redisConfig,
        retryDelayOnFailover: redisConfig.retryDelayOnFailover + (i * 50), // Stagger retries
      } as any);

      // Add error handling
      connection.on('error', (error) => {
        console.error(`Redis connection ${i} error:`, error);
      });

      connection.on('connect', () => {
        console.log(`Redis connection ${i} established`);
      });

      connection.on('ready', () => {
        console.log(`Redis connection ${i} ready`);
      });

      connection.on('close', () => {
        console.warn(`Redis connection ${i} closed`);
      });

      this.connections.push(connection);
    }
  }

  /**
   * Get next available connection using round-robin
   */
  getConnection(): Redis {
    const connection = this.connections[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.poolSize;
    return connection;
  }

  /**
   * Execute command with automatic retry and failover
   */
  async executeCommand<T>(
    command: (redis: Redis) => Promise<T>,
    maxRetries = 3
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const connection = this.getConnection();
        
        // Check if connection is ready
        if (connection.status !== 'ready') {
          await connection.connect();
        }

        return await command(connection);
      } catch (error) {
        lastError = error as Error;
        console.warn(`Redis command attempt ${attempt + 1} failed:`, error);
        
        // Wait before retry
        if (attempt < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, 100 * (attempt + 1)));
        }
      }
    }

    throw lastError || new Error('Redis command failed after all retries');
  }

  /**
   * Health check for all connections
   */
  private startHealthCheck(): void {
    this.healthCheckInterval = setInterval(async () => {
      for (let i = 0; i < this.connections.length; i++) {
        try {
          await this.connections[i].ping();
        } catch (error) {
          console.warn(`Redis connection ${i} health check failed:`, error);
          // Attempt to reconnect
          try {
            await this.connections[i].connect();
          } catch (reconnectError) {
            console.error(`Failed to reconnect Redis connection ${i}:`, reconnectError);
          }
        }
      }
    }, 30000); // Check every 30 seconds
  }

  /**
   * Gracefully close all connections
   */
  async close(): Promise<void> {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    await Promise.all(
      this.connections.map(async (connection, index) => {
        try {
          await connection.quit();
          console.log(`Redis connection ${index} closed gracefully`);
        } catch (error) {
          console.error(`Error closing Redis connection ${index}:`, error);
        }
      })
    );
  }

  /**
   * Get pool statistics
   */
  getPoolStats(): {
    totalConnections: number;
    readyConnections: number;
    connectingConnections: number;
    errorConnections: number;
  } {
    const stats = {
      totalConnections: this.connections.length,
      readyConnections: 0,
      connectingConnections: 0,
      errorConnections: 0
    };

    this.connections.forEach(connection => {
      switch (connection.status) {
        case 'ready':
          stats.readyConnections++;
          break;
        case 'connecting':
          stats.connectingConnections++;
          break;
        default:
          stats.errorConnections++;
          break;
      }
    });

    return stats;
  }
}

// Create connection pool
const redisPool = new RedisConnectionPool(
  process.env.REDIS_POOL_SIZE ? parseInt(process.env.REDIS_POOL_SIZE) : 5
);

/**
 * Enhanced Redis client with connection pooling and error recovery
 */
export const redis = {
  // Basic Redis operations with pooling
  async get(key: string): Promise<string | null> {
    return redisPool.executeCommand(async (client) => client.get(key));
  },

  async set(key: string, value: string, mode?: string, duration?: number): Promise<string | null> {
    return redisPool.executeCommand(async (client) => {
      if (mode && duration) {
        return client.set(key, value, 'EX', duration) as Promise<string | null>;
      }
      return client.set(key, value);
    });
  },

  async setex(key: string, seconds: number, value: string): Promise<string> {
    return redisPool.executeCommand(async (client) => client.setex(key, seconds, value));
  },

  async del(key: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.del(key));
  },

  async exists(key: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.exists(key));
  },

  async ttl(key: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.ttl(key));
  },

  async expire(key: string, seconds: number): Promise<number> {
    return redisPool.executeCommand(async (client) => client.expire(key, seconds));
  },

  async incr(key: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.incr(key));
  },

  async decr(key: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.decr(key));
  },

  async keys(pattern: string): Promise<string[]> {
    return redisPool.executeCommand(async (client) => client.keys(pattern));
  },

  async ping(): Promise<string> {
    return redisPool.executeCommand(async (client) => client.ping());
  },

  async flushdb(): Promise<string> {
    return redisPool.executeCommand(async (client) => client.flushdb());
  },

  // Hash operations
  async hget(key: string, field: string): Promise<string | null> {
    return redisPool.executeCommand(async (client) => client.hget(key, field));
  },

  async hset(key: string, field: string, value: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.hset(key, field, value));
  },

  async hgetall(key: string): Promise<Record<string, string>> {
    return redisPool.executeCommand(async (client) => client.hgetall(key));
  },

  async hdel(key: string, field: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.hdel(key, field));
  },

  // List operations
  async lpush(key: string, value: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.lpush(key, value));
  },

  async rpush(key: string, value: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.rpush(key, value));
  },

  async lpop(key: string): Promise<string | null> {
    return redisPool.executeCommand(async (client) => client.lpop(key));
  },

  async rpop(key: string): Promise<string | null> {
    return redisPool.executeCommand(async (client) => client.rpop(key));
  },

  async llen(key: string): Promise<number> {
    return redisPool.executeCommand(async (client) => client.llen(key));
  },

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    return redisPool.executeCommand(async (client) => client.lrange(key, start, stop));
  },

  async lset(key: string, index: number, value: string): Promise<string> {
    return redisPool.executeCommand(async (client) => client.lset(key, index, value));
  },

  // Advanced operations
  async multi(): Promise<any> {
    return redisPool.executeCommand(async (client) => client.multi());
  },

  async pipeline(): Promise<any> {
    return redisPool.executeCommand(async (client) => client.pipeline());
  },

  // Pool management
  getPoolStats() {
    return redisPool.getPoolStats();
  },

  async closePool(): Promise<void> {
    return redisPool.close();
  }
};

// Graceful shutdown handling
process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, closing Redis connections...');
  await redis.closePool();
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, closing Redis connections...');
  await redis.closePool();
});

// Run startup migration when Redis is first used
let startupMigrationRun = false;

async function ensureStartupMigration() {
  if (startupMigrationRun) return;
  startupMigrationRun = true;
  
  try {
    // Dynamic import to avoid circular dependencies
    const { runStartupMigration } = await import('./startup-migration');
    await runStartupMigration();
  } catch (error) {
    console.error('Startup migration failed:', error);
    // Don't throw - allow app to continue
  }
}

// Wrap Redis operations to ensure migration runs first
const originalGet = redis.get;
redis.get = async function(key: string) {
  await ensureStartupMigration();
  return originalGet.call(this, key);
};
