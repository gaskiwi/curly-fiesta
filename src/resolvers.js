import { accessKeyManager } from './accessKeyManager.js';

export const resolvers = {
  Query: {
    /**
     * Get a specific access key by ID
     */
    accessKey: (_, { keyId }) => {
      const key = accessKeyManager.getAccessKey(keyId);
      
      if (!key) {
        throw new Error(`Access key with ID ${keyId} not found`);
      }
      
      return key;
    },

    /**
     * Get all access keys for a specific project
     */
    accessKeysForProject: (_, { projectId }) => {
      return accessKeyManager.getAccessKeysForProject(projectId);
    },

    /**
     * Get all currently active access keys
     */
    activeAccessKeys: () => {
      return accessKeyManager.getAllActiveKeys();
    }
  },

  Mutation: {
    /**
     * Create a new access key
     */
    createAccessKey: (_, { input }) => {
      const { projectId, description, awsConfig } = input;
      
      const key = accessKeyManager.createAccessKey(
        projectId,
        description,
        awsConfig
      );
      
      // Return the full key including the access key on creation
      // This is the only time the access key will be visible
      return {
        ...key,
        timeRemaining: accessKeyManager.getTimeRemaining(key)
      };
    },

    /**
     * Revoke an access key immediately
     */
    revokeAccessKey: (_, { keyId }) => {
      return accessKeyManager.revokeAccessKey(keyId);
    },

    /**
     * Manually trigger cleanup of expired keys
     */
    cleanupExpiredKeys: () => {
      return accessKeyManager.cleanupExpiredKeys();
    }
  }
};
