/**
 * Redis Key Migration Utilities for NEET Portal
 * Handles migration from JEE MAIN key patterns to NEET key patterns
 */

import { redis } from './redis';
import { convertLegacyKey, isLegacyKey } from './redis-keys';

export interface MigrationResult {
  success: boolean;
  migratedKeys: number;
  failedKeys: string[];
  errors: string[];
  totalProcessed: number;
}

export interface MigrationOptions {
  dryRun?: boolean;
  batchSize?: number;
  deleteOldKeys?: boolean;
  logProgress?: boolean;
}

/**
 * Migrate all legacy JEE MAIN Redis keys to NEET patterns
 */
export async function migrateRedisKeys(options: MigrationOptions = {}): Promise<MigrationResult> {
  const {
    dryRun = false,
    batchSize = 100,
    deleteOldKeys = true,
    logProgress = true
  } = options;

  const result: MigrationResult = {
    success: true,
    migratedKeys: 0,
    failedKeys: [],
    errors: [],
    totalProcessed: 0
  };

  try {
    if (logProgress) {
      console.log('🔄 Starting Redis key migration from JEE MAIN to NEET patterns...');
      if (dryRun) {
        console.log('📋 Running in DRY RUN mode - no changes will be made');
      }
    }

    // Find all legacy keys
    const legacyPatterns = [
      'jeemain:*',
      'registration:jeemain:*'
    ];

    const allLegacyKeys: string[] = [];
    
    for (const pattern of legacyPatterns) {
      const keys = await redis.keys(pattern);
      allLegacyKeys.push(...keys);
    }

    result.totalProcessed = allLegacyKeys.length;

    if (logProgress) {
      console.log(`📊 Found ${allLegacyKeys.length} legacy keys to migrate`);
    }

    if (allLegacyKeys.length === 0) {
      if (logProgress) {
        console.log('✅ No legacy keys found - migration complete');
      }
      return result;
    }

    // Process keys in batches
    for (let i = 0; i < allLegacyKeys.length; i += batchSize) {
      const batch = allLegacyKeys.slice(i, i + batchSize);
      
      if (logProgress) {
        console.log(`🔄 Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(allLegacyKeys.length / batchSize)} (${batch.length} keys)`);
      }

      await processBatch(batch, result, { dryRun, deleteOldKeys, logProgress });
    }

    if (logProgress) {
      console.log(`✅ Migration complete: ${result.migratedKeys}/${result.totalProcessed} keys migrated`);
      if (result.failedKeys.length > 0) {
        console.log(`⚠️  ${result.failedKeys.length} keys failed to migrate`);
      }
    }

  } catch (error) {
    result.success = false;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(`Migration failed: ${errorMessage}`);
    
    if (logProgress) {
      console.error('❌ Migration failed:', error);
    }
  }

  return result;
}

/**
 * Process a batch of keys for migration
 */
async function processBatch(
  keys: string[], 
  result: MigrationResult, 
  options: { dryRun: boolean; deleteOldKeys: boolean; logProgress: boolean }
): Promise<void> {
  const { dryRun, deleteOldKeys, logProgress } = options;

  for (const oldKey of keys) {
    try {
      // Validate it's actually a legacy key
      if (!isLegacyKey(oldKey)) {
        if (logProgress) {
          console.warn(`⚠️  Skipping non-legacy key: ${oldKey}`);
        }
        continue;
      }

      // Get the value
      const value = await redis.get(oldKey);
      if (value === null) {
        if (logProgress) {
          console.warn(`⚠️  Key not found or expired: ${oldKey}`);
        }
        continue;
      }

      // Convert to new key pattern
      const newKey = convertLegacyKey(oldKey);
      
      if (oldKey === newKey) {
        if (logProgress) {
          console.warn(`⚠️  Key conversion failed: ${oldKey} -> ${newKey}`);
        }
        result.failedKeys.push(oldKey);
        continue;
      }

      if (dryRun) {
        if (logProgress) {
          console.log(`📋 DRY RUN: Would migrate ${oldKey} -> ${newKey}`);
        }
        result.migratedKeys++;
        continue;
      }

      // Check if new key already exists
      const existingValue = await redis.get(newKey);
      if (existingValue !== null) {
        if (logProgress) {
          console.warn(`⚠️  New key already exists, skipping: ${newKey}`);
        }
        result.failedKeys.push(oldKey);
        continue;
      }

      // Get TTL from old key
      const ttl = await redis.ttl(oldKey);
      
      // Set new key with same value and TTL
      if (ttl > 0) {
        await redis.setex(newKey, ttl, value);
      } else {
        await redis.set(newKey, value);
      }

      // Delete old key if requested
      if (deleteOldKeys) {
        await redis.del(oldKey);
      }

      result.migratedKeys++;
      
      if (logProgress) {
        console.log(`✅ Migrated: ${oldKey} -> ${newKey}`);
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      result.failedKeys.push(oldKey);
      result.errors.push(`Failed to migrate ${oldKey}: ${errorMessage}`);
      
      if (logProgress) {
        console.error(`❌ Failed to migrate ${oldKey}:`, error);
      }
    }
  }
}

/**
 * Check if migration is needed by looking for legacy keys
 */
export async function checkMigrationNeeded(): Promise<{
  needed: boolean;
  legacyKeyCount: number;
  legacyKeys: string[];
}> {
  try {
    const legacyPatterns = [
      'jeemain:*',
      'registration:jeemain:*'
    ];

    const allLegacyKeys: string[] = [];
    
    for (const pattern of legacyPatterns) {
      const keys = await redis.keys(pattern);
      allLegacyKeys.push(...keys);
    }

    return {
      needed: allLegacyKeys.length > 0,
      legacyKeyCount: allLegacyKeys.length,
      legacyKeys: allLegacyKeys
    };
  } catch (error) {
    console.error('Error checking migration status:', error);
    return {
      needed: false,
      legacyKeyCount: 0,
      legacyKeys: []
    };
  }
}

/**
 * Rollback migration by converting NEET keys back to JEE MAIN patterns
 * WARNING: This should only be used in emergency situations
 */
export async function rollbackMigration(options: MigrationOptions = {}): Promise<MigrationResult> {
  const {
    dryRun = false,
    batchSize = 100,
    deleteOldKeys = true,
    logProgress = true
  } = options;

  const result: MigrationResult = {
    success: true,
    migratedKeys: 0,
    failedKeys: [],
    errors: [],
    totalProcessed: 0
  };

  try {
    if (logProgress) {
      console.log('🔄 Starting Redis key rollback from NEET to JEE MAIN patterns...');
      console.warn('⚠️  WARNING: This will rollback the migration - use with caution!');
      if (dryRun) {
        console.log('📋 Running in DRY RUN mode - no changes will be made');
      }
    }

    // Find all NEET keys
    const neetPatterns = [
      'neet:*',
      'registration:neet:*'
    ];

    const allNeetKeys: string[] = [];
    
    for (const pattern of neetPatterns) {
      const keys = await redis.keys(pattern);
      allNeetKeys.push(...keys);
    }

    result.totalProcessed = allNeetKeys.length;

    if (logProgress) {
      console.log(`📊 Found ${allNeetKeys.length} NEET keys to rollback`);
    }

    // Process rollback (convert NEET keys back to JEE MAIN)
    for (const neetKey of allNeetKeys) {
      try {
        const value = await redis.get(neetKey);
        if (value === null) continue;

        // Convert NEET key back to JEE MAIN pattern
        let legacyKey = neetKey;
        if (neetKey.startsWith('neet:')) {
          legacyKey = neetKey.replace('neet:', 'jeemain:');
        } else if (neetKey.startsWith('registration:neet:')) {
          legacyKey = neetKey.replace('registration:neet:', 'registration:jeemain:');
        }

        if (dryRun) {
          if (logProgress) {
            console.log(`📋 DRY RUN: Would rollback ${neetKey} -> ${legacyKey}`);
          }
          result.migratedKeys++;
          continue;
        }

        // Set legacy key
        const ttl = await redis.ttl(neetKey);
        if (ttl > 0) {
          await redis.setex(legacyKey, ttl, value);
        } else {
          await redis.set(legacyKey, value);
        }

        // Delete NEET key if requested
        if (deleteOldKeys) {
          await redis.del(neetKey);
        }

        result.migratedKeys++;
        
        if (logProgress) {
          console.log(`✅ Rolled back: ${neetKey} -> ${legacyKey}`);
        }

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        result.failedKeys.push(neetKey);
        result.errors.push(`Failed to rollback ${neetKey}: ${errorMessage}`);
        
        if (logProgress) {
          console.error(`❌ Failed to rollback ${neetKey}:`, error);
        }
      }
    }

    if (logProgress) {
      console.log(`✅ Rollback complete: ${result.migratedKeys}/${result.totalProcessed} keys rolled back`);
    }

  } catch (error) {
    result.success = false;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(`Rollback failed: ${errorMessage}`);
    
    if (logProgress) {
      console.error('❌ Rollback failed:', error);
    }
  }

  return result;
}