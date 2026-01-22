#!/usr/bin/env tsx
/**
 * Redis Key Migration Script
 * Migrates JEE MAIN Redis keys to NEET patterns
 * 
 * Usage:
 *   npm run migrate-redis-keys [options]
 *   
 * Options:
 *   --dry-run          Run without making changes
 *   --keep-old-keys    Don't delete old keys after migration
 *   --batch-size=N     Process N keys at a time (default: 100)
 *   --check-only       Only check if migration is needed
 *   --rollback         Rollback migration (NEET -> JEE MAIN)
 */

import { migrateRedisKeys, checkMigrationNeeded, rollbackMigration } from '../src/lib/redis-migration';

interface CliOptions {
  dryRun: boolean;
  keepOldKeys: boolean;
  batchSize: number;
  checkOnly: boolean;
  rollback: boolean;
  help: boolean;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  
  const options: CliOptions = {
    dryRun: false,
    keepOldKeys: false,
    batchSize: 100,
    checkOnly: false,
    rollback: false,
    help: false
  };

  for (const arg of args) {
    if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--keep-old-keys') {
      options.keepOldKeys = true;
    } else if (arg.startsWith('--batch-size=')) {
      options.batchSize = parseInt(arg.split('=')[1]) || 100;
    } else if (arg === '--check-only') {
      options.checkOnly = true;
    } else if (arg === '--rollback') {
      options.rollback = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    }
  }

  return options;
}

function printHelp() {
  console.log(`
Redis Key Migration Script
Migrates JEE MAIN Redis keys to NEET patterns

Usage:
  npm run migrate-redis-keys [options]
  
Options:
  --dry-run          Run without making changes (preview mode)
  --keep-old-keys    Don't delete old keys after migration
  --batch-size=N     Process N keys at a time (default: 100)
  --check-only       Only check if migration is needed
  --rollback         Rollback migration (NEET -> JEE MAIN) - USE WITH CAUTION
  --help, -h         Show this help message

Examples:
  npm run migrate-redis-keys --check-only
  npm run migrate-redis-keys --dry-run
  npm run migrate-redis-keys --batch-size=50
  npm run migrate-redis-keys --keep-old-keys
`);
}

async function main() {
  const options = parseArgs();

  if (options.help) {
    printHelp();
    process.exit(0);
  }

  console.log('🚀 Redis Key Migration Script');
  console.log('================================');

  try {
    // Check migration status first
    if (options.checkOnly) {
      console.log('🔍 Checking migration status...');
      const status = await checkMigrationNeeded();
      
      if (status.needed) {
        console.log(`📊 Migration needed: ${status.legacyKeyCount} legacy keys found`);
        console.log('Legacy keys:');
        status.legacyKeys.forEach(key => console.log(`  - ${key}`));
      } else {
        console.log('✅ No migration needed - no legacy keys found');
      }
      
      process.exit(0);
    }

    // Run migration or rollback
    if (options.rollback) {
      console.log('⚠️  WARNING: Running rollback migration (NEET -> JEE MAIN)');
      console.log('This will convert NEET keys back to JEE MAIN patterns');
      
      // Add confirmation prompt in production
      if (process.env.NODE_ENV === 'production') {
        console.log('❌ Rollback is disabled in production for safety');
        process.exit(1);
      }
      
      const result = await rollbackMigration({
        dryRun: options.dryRun,
        batchSize: options.batchSize,
        deleteOldKeys: !options.keepOldKeys,
        logProgress: true
      });

      console.log('\n📊 Rollback Results:');
      console.log(`  Success: ${result.success}`);
      console.log(`  Keys processed: ${result.totalProcessed}`);
      console.log(`  Keys rolled back: ${result.migratedKeys}`);
      console.log(`  Failed keys: ${result.failedKeys.length}`);
      
      if (result.errors.length > 0) {
        console.log('\n❌ Errors:');
        result.errors.forEach(error => console.log(`  - ${error}`));
      }
      
      process.exit(result.success ? 0 : 1);
      
    } else {
      // Normal migration
      const result = await migrateRedisKeys({
        dryRun: options.dryRun,
        batchSize: options.batchSize,
        deleteOldKeys: !options.keepOldKeys,
        logProgress: true
      });

      console.log('\n📊 Migration Results:');
      console.log(`  Success: ${result.success}`);
      console.log(`  Keys processed: ${result.totalProcessed}`);
      console.log(`  Keys migrated: ${result.migratedKeys}`);
      console.log(`  Failed keys: ${result.failedKeys.length}`);
      
      if (result.failedKeys.length > 0) {
        console.log('\n⚠️  Failed keys:');
        result.failedKeys.forEach(key => console.log(`  - ${key}`));
      }
      
      if (result.errors.length > 0) {
        console.log('\n❌ Errors:');
        result.errors.forEach(error => console.log(`  - ${error}`));
      }
      
      process.exit(result.success ? 0 : 1);
    }

  } catch (error) {
    console.error('❌ Script failed:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Migration interrupted by user');
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Migration terminated');
  process.exit(1);
});

// Run the script
main().catch(error => {
  console.error('❌ Unhandled error:', error);
  process.exit(1);
});