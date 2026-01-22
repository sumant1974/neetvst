/**
 * Tests for Redis key utilities
 */

import { 
  redisKeys, 
  legacyKeys, 
  convertLegacyKey, 
  isValidNeetKey, 
  isLegacyKey,
  getLegacyKeyPatterns 
} from '../src/lib/redis-keys';

describe('Redis Key Utilities', () => {
  describe('redisKeys', () => {
    test('should generate correct NEET user data key', () => {
      const email = 'test@example.com';
      const key = redisKeys.userData(email);
      expect(key).toBe('neet:test@example.com');
    });

    test('should generate correct NEET registration lookup key', () => {
      const email = 'test@example.com';
      const key = redisKeys.registrationLookup(email);
      expect(key).toBe('registration:neet:email:test@example.com');
    });

    test('should generate correct NEET registration data key', () => {
      const timestamp = 1234567890;
      const random = 0.5;
      const key = redisKeys.registrationData(timestamp, random);
      expect(key).toBe('registration:neet:email:1234567890:0.5');
    });
  });

  describe('convertLegacyKey', () => {
    test('should convert jeemain user key to neet', () => {
      const legacyKey = 'jeemain:test@example.com';
      const neetKey = convertLegacyKey(legacyKey);
      expect(neetKey).toBe('neet:test@example.com');
    });

    test('should convert registration jeemain key to neet', () => {
      const legacyKey = 'registration:jeemain:email:test@example.com';
      const neetKey = convertLegacyKey(legacyKey);
      expect(neetKey).toBe('registration:neet:email:test@example.com');
    });

    test('should return unchanged key for unknown patterns', () => {
      const unknownKey = 'unknown:key:pattern';
      const result = convertLegacyKey(unknownKey);
      expect(result).toBe(unknownKey);
    });
  });

  describe('isValidNeetKey', () => {
    test('should return true for valid NEET keys', () => {
      expect(isValidNeetKey('neet:test@example.com')).toBe(true);
      expect(isValidNeetKey('registration:neet:email:test@example.com')).toBe(true);
    });

    test('should return false for legacy keys', () => {
      expect(isValidNeetKey('jeemain:test@example.com')).toBe(false);
      expect(isValidNeetKey('registration:jeemain:email:test@example.com')).toBe(false);
    });

    test('should return false for unknown keys', () => {
      expect(isValidNeetKey('unknown:key')).toBe(false);
    });
  });

  describe('isLegacyKey', () => {
    test('should return true for legacy keys', () => {
      expect(isLegacyKey('jeemain:test@example.com')).toBe(true);
      expect(isLegacyKey('registration:jeemain:email:test@example.com')).toBe(true);
    });

    test('should return false for NEET keys', () => {
      expect(isLegacyKey('neet:test@example.com')).toBe(false);
      expect(isLegacyKey('registration:neet:email:test@example.com')).toBe(false);
    });

    test('should return false for unknown keys', () => {
      expect(isLegacyKey('unknown:key')).toBe(false);
    });
  });

  describe('getLegacyKeyPatterns', () => {
    test('should return all possible legacy patterns for identifier', () => {
      const identifier = 'test@example.com';
      const patterns = getLegacyKeyPatterns(identifier);
      
      expect(patterns).toContain('jeemain:test@example.com');
      expect(patterns).toContain('jeemain:session:test@example.com');
      expect(patterns).toContain('registration:jeemain:email:test@example.com');
      expect(patterns.length).toBeGreaterThan(0);
    });
  });
});