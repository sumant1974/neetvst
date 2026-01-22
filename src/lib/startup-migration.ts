/**
 * Startup Migration Service
 * Automatically runs Redis key migration on application startup
 */

import { migrateRedisKeys, checkMigrationNeeded } from './redis-migration';

let migrationPromise: Promise<void> | null = null;
let migrationCompleted = false;

/**
 * Run migration on startup if needed
 * This function is idempotent and safe to call multiple times
 */
export async function runStartupMigration(): Promise<void> {
  // If migration is already running, wait for it
  if (migrationPromise) {
    return migrationPromise;
  }

  // If migration already completed, return immediately
  if (migrationCompleted) {
    return;
  }

  // Start migration
  migrationPromise = performMigration();
  
  try {
    await migrationPromise;
    migrationCompleted = true;
  } catch (error) {
    // Reset promise so it can be retried
    migrationPromise = null;
    throw error;
  }
}

async function performMigration(): Promise<void> {
  try {
    console.log('🔍 Checking if Redis key migration is needed...');
    
    const status = await checkMigrationNeeded();
    
    if (!status.needed) {
      console.log('✅ No Redis key migration needed');
      return;
    }

    console.log(`🔄 Starting automatic Redis key migration for ${status.legacyKeyCount} keys...`);
    
    const result = await migrateRedisKeys({
      dryRun: false,
      batchSize: 50, // Smaller batch size for startup
      deleteOldKeys: true,
      logProgress: false // Reduce logging during startup
    });

    if (result.success) {
      console.log(`✅ Redis key migration completed: ${result.migratedKeys}/${result.totalProcessed} keys migrated`);
      
      if (result.failedKeys.length > 0) {
        console.warn(`⚠️  ${result.failedKeys.length} keys failed to migrate - check logs for details`);
      }
    } else {
      console.error('❌ Redis key migration failed');
      console.error('Errors:', result.errors);
      
      // Don't throw error to prevent app startup failure
      // Log the error and continue
    }

  } catch (error) {
    console.error('❌ Startup migration failed:', error);
    
    // Don't throw error to prevent app startup failure
    // The migration can be run manually if needed
  }
}

/**
 * Get migration status without running migration
 */
export async function getMigrationStatus(): Promise<{
  completed: boolean;
  running: boolean;
  needed: boolean;
  legacyKeyCount: number;
}> {
  try {
    const status = await checkMigrationNeeded();
    
    return {
      completed: migrationCompleted,
      running: migrationPromise !== null && !migrationCompleted,
      needed: status.needed,
      legacyKeyCount: status.legacyKeyCount
    };
  } catch (error) {
    console.error('Error checking migration status:', error);
    return {
      completed: false,
      running: false,
      needed: false,
      legacyKeyCount: 0
    };
  }
}