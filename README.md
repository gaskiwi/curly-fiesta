# curly-fiesta

Access Keys for Agentic AIs with GraphQL and AWS CloudFormation support

## Overview

This project provides a secure, GraphQL-based API for managing temporary access keys for agentic AI systems. Access keys automatically expire after 1 hour and can be used to securely authenticate AI agents for tasks like AWS CloudFormation deployments.

## Features

- 🔐 **Secure Access Keys**: Cryptographically secure, randomly generated access keys
- ⏱️ **Auto-Expiration**: All keys automatically expire after 1 hour
- 🔍 **GraphQL API**: Modern, flexible query interface for AI agents
- ☁️ **AWS Integration**: Built-in support for CloudFormation configuration
- 🧹 **Auto-Cleanup**: Expired keys are automatically removed
- 🚀 **Easy to Use**: Simple API for creating, querying, and revoking keys

## Installation

```bash
npm install
```

## Usage

### Start the Server

```bash
npm start
```

The GraphQL API will be available at `http://localhost:4000/graphql`

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Run Tests

```bash
npm test
```

## GraphQL API

### Queries

#### Get an Access Key

```graphql
query {
  accessKey(keyId: "your-key-id") {
    keyId
    projectId
    description
    isActive
    timeRemaining
    createdAt
    expiresAt
  }
}
```

#### Get All Keys for a Project

```graphql
query {
  accessKeysForProject(projectId: "my-project") {
    keyId
    projectId
    description
    isActive
    timeRemaining
    awsConfig {
      region
      accountId
      roleArn
      stackName
    }
  }
}
```

#### Get All Active Keys

```graphql
query {
  activeAccessKeys {
    keyId
    projectId
    description
    isActive
    timeRemaining
  }
}
```

### Mutations

#### Create an Access Key

```graphql
mutation {
  createAccessKey(input: {
    projectId: "my-cloudformation-project"
    description: "CloudFormation deployment key"
    awsConfig: {
      region: "us-east-1"
      accountId: "123456789012"
      roleArn: "arn:aws:iam::123456789012:role/CloudFormationRole"
      stackName: "my-infrastructure-stack"
    }
  }) {
    keyId
    accessKey
    projectId
    description
    createdAt
    expiresAt
    isActive
    timeRemaining
    awsConfig {
      region
      accountId
      roleArn
      stackName
    }
  }
}
```

**Note**: The `accessKey` field is only returned when creating a key. Store it securely as it won't be retrievable later.

#### Revoke an Access Key

```graphql
mutation {
  revokeAccessKey(keyId: "your-key-id") {
    success
    message
    keyId
  }
}
```

#### Cleanup Expired Keys

```graphql
mutation {
  cleanupExpiredKeys {
    success
    message
    keysRemoved
  }
}
```

## Architecture

### Components

- **GraphQL Server** (`src/index.js`): Express-based server with GraphQL Yoga
- **Schema** (`src/schema.js`): GraphQL type definitions
- **Resolvers** (`src/resolvers.js`): GraphQL query and mutation handlers
- **Access Key Manager** (`src/accessKeyManager.js`): Core logic for key generation, storage, and expiration

### Key Features

#### 1. Secure Key Generation

Access keys are generated using Node.js's `crypto.randomBytes()` with 32 bytes of entropy, providing 256 bits of randomness.

#### 2. Automatic Expiration

All keys expire exactly 1 hour after creation. The system tracks expiration timestamps and marks keys as inactive when expired.

#### 3. AWS CloudFormation Support

Each access key can store AWS-specific configuration:
- Region
- Account ID
- IAM Role ARN
- CloudFormation Stack Name

This allows AI agents to retrieve all necessary information for AWS operations in a single query.

#### 4. Automatic Cleanup

The system automatically removes expired keys every 5 minutes to prevent memory buildup.

## Use Cases

### AI-Powered CloudFormation Deployment

1. AI agent requests an access key for a CloudFormation project
2. System generates a secure key with AWS configuration
3. AI agent uses the key to authenticate CloudFormation operations
4. Key automatically expires after 1 hour for security

### Example Flow

```javascript
// 1. Create a key
const createResponse = await fetch('http://localhost:4000/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: `
      mutation {
        createAccessKey(input: {
          projectId: "prod-infrastructure"
          description: "Deploy production stack"
          awsConfig: {
            region: "us-east-1"
            accountId: "123456789012"
            roleArn: "arn:aws:iam::123456789012:role/CFRole"
            stackName: "prod-stack"
          }
        }) {
          keyId
          accessKey
          expiresAt
          awsConfig { region roleArn stackName }
        }
      }
    `
  })
});

// 2. AI agent uses the key for operations...

// 3. Key automatically expires after 1 hour
```

## Security Considerations

- **Key Storage**: Currently uses in-memory storage. For production, implement database storage with encryption at rest
- **Access Key Visibility**: Access keys are only shown once at creation time
- **Automatic Expiration**: 1-hour expiration limits the window of potential misuse
- **Revocation**: Keys can be manually revoked before expiration
- **Transport Security**: Use HTTPS in production

## Environment Variables

- `PORT`: Server port (default: 4000)

## Future Enhancements

- [ ] Persistent database storage (PostgreSQL/MongoDB)
- [ ] Authentication and authorization
- [ ] Rate limiting
- [ ] Audit logging
- [ ] Configurable expiration times
- [ ] Key rotation mechanisms
- [ ] Integration with AWS STS for temporary credentials

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
