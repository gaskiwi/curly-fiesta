import { randomBytes } from 'crypto';
import { v4 as uuidv4 } from 'uuid';

/**
 * In-memory storage for access keys
 * In production, this should be replaced with a proper database
 */
export class AccessKeyManager {
  constructor() {
    this.keys = new Map();
    this.ONE_HOUR_MS = 60 * 60 * 1000; // 1 hour in milliseconds
    
    // Start cleanup interval to remove expired keys every 5 minutes
    this.startCleanupInterval();
  }

  /**
   * Generate a secure random access key
   */
  generateAccessKey() {
    // Generate a 32-byte random key and encode as base64
    const buffer = randomBytes(32);
    return buffer.toString('base64').replace(/[+/=]/g, (c) => {
      return { '+': '-', '/': '_', '=': '' }[c];
    });
  }

  /**
   * Create a new access key
   */
  createAccessKey(projectId, description = null, awsConfig = null) {
    const keyId = uuidv4();
    const accessKey = this.generateAccessKey();
    const now = Date.now();
    const expiresAt = now + this.ONE_HOUR_MS;

    const keyData = {
      keyId,
      accessKey,
      projectId,
      description,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
      expiresAtTimestamp: expiresAt,
      isActive: true,
      awsConfig: awsConfig || null
    };

    this.keys.set(keyId, keyData);

    console.log(`[AccessKeyManager] Created key ${keyId} for project ${projectId}, expires at ${keyData.expiresAt}`);

    return keyData;
  }

  /**
   * Get an access key by ID
   */
  getAccessKey(keyId) {
    const key = this.keys.get(keyId);
    
    if (!key) {
      return null;
    }

    // Check if expired
    if (Date.now() >= key.expiresAtTimestamp) {
      key.isActive = false;
    }

    // Don't return the actual access key after initial creation
    // (except when first created)
    const { accessKey, ...keyWithoutSecret } = key;
    
    return {
      ...keyWithoutSecret,
      timeRemaining: this.getTimeRemaining(key)
    };
  }

  /**
   * Get all access keys for a project
   */
  getAccessKeysForProject(projectId) {
    const projectKeys = [];
    
    for (const key of this.keys.values()) {
      if (key.projectId === projectId) {
        const isExpired = Date.now() >= key.expiresAtTimestamp;
        
        if (!isExpired || key.isActive) {
          const { accessKey, ...keyWithoutSecret } = key;
          projectKeys.push({
            ...keyWithoutSecret,
            isActive: !isExpired && key.isActive,
            timeRemaining: this.getTimeRemaining(key)
          });
        }
      }
    }
    
    return projectKeys;
  }

  /**
   * Get all active access keys
   */
  getAllActiveKeys() {
    const activeKeys = [];
    const now = Date.now();
    
    for (const key of this.keys.values()) {
      const isExpired = now >= key.expiresAtTimestamp;
      
      if (!isExpired && key.isActive) {
        const { accessKey, ...keyWithoutSecret } = key;
        activeKeys.push({
          ...keyWithoutSecret,
          timeRemaining: this.getTimeRemaining(key)
        });
      }
    }
    
    return activeKeys;
  }

  /**
   * Revoke an access key immediately
   */
  revokeAccessKey(keyId) {
    const key = this.keys.get(keyId);
    
    if (!key) {
      return {
        success: false,
        message: `Access key ${keyId} not found`,
        keyId
      };
    }

    key.isActive = false;
    
    console.log(`[AccessKeyManager] Revoked key ${keyId}`);
    
    return {
      success: true,
      message: `Access key ${keyId} has been revoked`,
      keyId
    };
  }

  /**
   * Get time remaining for a key in seconds
   */
  getTimeRemaining(key) {
    const now = Date.now();
    const remaining = key.expiresAtTimestamp - now;
    return Math.max(0, Math.floor(remaining / 1000));
  }

  /**
   * Clean up expired keys
   */
  cleanupExpiredKeys() {
    const now = Date.now();
    let keysRemoved = 0;
    
    for (const [keyId, key] of this.keys.entries()) {
      if (now >= key.expiresAtTimestamp) {
        this.keys.delete(keyId);
        keysRemoved++;
        console.log(`[AccessKeyManager] Cleaned up expired key ${keyId}`);
      }
    }
    
    return {
      success: true,
      message: `Removed ${keysRemoved} expired keys`,
      keysRemoved
    };
  }

  /**
   * Start automatic cleanup interval
   */
  startCleanupInterval() {
    // Run cleanup every 5 minutes
    setInterval(() => {
      const result = this.cleanupExpiredKeys();
      if (result.keysRemoved > 0) {
        console.log(`[AccessKeyManager] Automatic cleanup: ${result.message}`);
      }
    }, 5 * 60 * 1000);
  }

  /**
   * Verify an access key is valid
   */
  verifyAccessKey(keyId, accessKey) {
    const key = this.keys.get(keyId);
    
    if (!key) {
      return { valid: false, reason: 'Key not found' };
    }

    if (!key.isActive) {
      return { valid: false, reason: 'Key has been revoked' };
    }

    if (Date.now() >= key.expiresAtTimestamp) {
      return { valid: false, reason: 'Key has expired' };
    }

    if (key.accessKey !== accessKey) {
      return { valid: false, reason: 'Invalid access key' };
    }

    return { 
      valid: true, 
      projectId: key.projectId,
      awsConfig: key.awsConfig 
    };
  }
}

// Export singleton instance
export const accessKeyManager = new AccessKeyManager();
