export const typeDefs = `
  type Query {
    """
    Get an access key by its key ID
    """
    accessKey(keyId: String!): AccessKey
    
    """
    Get all active access keys for a project
    """
    accessKeysForProject(projectId: String!): [AccessKey!]!
    
    """
    Get all active access keys
    """
    activeAccessKeys: [AccessKey!]!
  }

  type Mutation {
    """
    Create a new access key for a project
    """
    createAccessKey(input: CreateAccessKeyInput!): AccessKey!
    
    """
    Revoke an access key immediately
    """
    revokeAccessKey(keyId: String!): RevokeResponse!
    
    """
    Cleanup expired access keys
    """
    cleanupExpiredKeys: CleanupResponse!
  }

  input CreateAccessKeyInput {
    """
    Project identifier this key is for
    """
    projectId: String!
    
    """
    Description of what this key will be used for
    """
    description: String
    
    """
    AWS-specific configuration for CloudFormation
    """
    awsConfig: AWSConfigInput
  }

  input AWSConfigInput {
    """
    AWS region for CloudFormation operations
    """
    region: String
    
    """
    AWS account ID
    """
    accountId: String
    
    """
    IAM role ARN to assume
    """
    roleArn: String
    
    """
    CloudFormation stack name
    """
    stackName: String
  }

  type AccessKey {
    """
    Unique identifier for the access key
    """
    keyId: String!
    
    """
    The actual access key (only shown on creation)
    """
    accessKey: String
    
    """
    Project this key is associated with
    """
    projectId: String!
    
    """
    Description of the key's purpose
    """
    description: String
    
    """
    When the key was created
    """
    createdAt: String!
    
    """
    When the key will expire (1 hour from creation)
    """
    expiresAt: String!
    
    """
    Whether the key is still active
    """
    isActive: Boolean!
    
    """
    Time remaining until expiration in seconds
    """
    timeRemaining: Int!
    
    """
    AWS configuration for CloudFormation
    """
    awsConfig: AWSConfig
  }

  type AWSConfig {
    region: String
    accountId: String
    roleArn: String
    stackName: String
  }

  type RevokeResponse {
    success: Boolean!
    message: String!
    keyId: String!
  }

  type CleanupResponse {
    success: Boolean!
    message: String!
    keysRemoved: Int!
  }
`;
