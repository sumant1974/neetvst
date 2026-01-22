/**
 * Redis Key Generation Utilities for NEET Portal
 * Centralized key pattern management with consistent NEET branding
 */

export interface RedisKeyPatterns {
  // User session and data keys
  userSession: (userId: string) => string;
  userData: (email: string) => string;
  
  // Registration keys
  registrationData: (timestamp: number, random: number) => string;
  registrationLookup: (email: string) => string;
  
  // Cache keys
  questionCache: (testId: string) => string;
  resultCache: (userId: string, testId: string) => string;
  
  // Temporary data keys
  tempData: (key: string) => string;
  
  // Admin keys
  adminSession: (adminId: string) => string;
}

/**
 * NEET-branded Redis key patterns
 * All keys use "neet:" prefix for consistency
 */
export const redisKeys: RedisKeyPatterns = {
  // User session and data keys
  userSession: (userId: string) => `neet:session:${userId}`,
  userData: (email: string) => `neet:${email}`,
  
  // Registration keys
  registrationData: (timestamp: number, random: number) => 
    `registration:neet:email:${timestamp}:${random}`,
  registrationLookup: (email: string) => 
    `registration:neet:email:${email}`,
  
  // Cache keys
  questionCache: (testId: string) => `neet:cache:questions:${testId}`,
  resultCache: (userId: string, testId: string) => 
    `neet:cache:results:${userId}:${testId}`,
  
  // Temporary data keys
  tempData: (key: string) => `neet:temp:${key}`,
  
  // Admin keys
  adminSession: (adminId: string) => `neet:admin:session:${adminId}`,
};

/**
 * Legacy key patterns for migration purposes
 * These represent the old JEE MAIN key patterns
 */
export const legacyKeys = {
  // User session and data keys
  userSession: (userId: string) => `jeemain:session:${userId}`,
  userData: (email: string) => `jeemain:${email}`,
  
  // Registration keys
  registrationData: (timestamp: number, random: number) => 
    `registration:jeemain:email:${timestamp}:${random}`,
  registrationLookup: (email: string) => 
    `registration:jeemain:email:${email}`,
  
  // Cache keys
  questionCache: (testId: string) => `jeemain:cache:questions:${testId}`,
  resultCache: (userId: string, testId: string) => 
    `jeemain:cache:results:${userId}:${testId}`,
  
  // Temporary data keys
  tempData: (key: string) => `jeemain:temp:${key}`,
  
  // Admin keys
  adminSession: (adminId: string) => `jeemain:admin:session:${adminId}`,
};

/**
 * Get all possible legacy key patterns for a given identifier
 * Used during migration to find all old keys that need updating
 */
export function getLegacyKeyPatterns(identifier: string): string[] {
  return [
    `jeemain:${identifier}`,
    `jeemain:session:${identifier}`,
    `registration:jeemain:email:${identifier}`,
    `jeemain:cache:questions:${identifier}`,
    `jeemain:cache:results:${identifier}`,
    `jeemain:temp:${identifier}`,
    `jeemain:admin:session:${identifier}`,
  ];
}

/**
 * Convert legacy key to new NEET key pattern
 */
export function convertLegacyKey(legacyKey: string): string {
  // Replace jeemain prefix with neet
  if (legacyKey.startsWith('jeemain:')) {
    return legacyKey.replace('jeemain:', 'neet:');
  }
  
  // Replace registration:jeemain with registration:neet
  if (legacyKey.startsWith('registration:jeemain:')) {
    return legacyKey.replace('registration:jeemain:', 'registration:neet:');
  }
  
  // If no known pattern, return as-is (shouldn't happen in normal operation)
  return legacyKey;
}

/**
 * Validate that a key follows NEET naming convention
 */
export function isValidNeetKey(key: string): boolean {
  const validPrefixes = [
    'neet:',
    'registration:neet:',
  ];
  
  return validPrefixes.some(prefix => key.startsWith(prefix));
}

/**
 * Check if a key is a legacy JEE MAIN key that needs migration
 */
export function isLegacyKey(key: string): boolean {
  const legacyPrefixes = [
    'jeemain:',
    'registration:jeemain:',
  ];
  
  return legacyPrefixes.some(prefix => key.startsWith(prefix));
}