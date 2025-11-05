import { createYoga } from 'graphql-yoga';
import { createServer } from 'http';
import { typeDefs } from './schema.js';
import { resolvers } from './resolvers.js';

const PORT = process.env.PORT || 4000;

// Create GraphQL Yoga server
const yoga = createYoga({
  schema: {
    typeDefs,
    resolvers
  },
  graphiql: {
    title: 'Access Keys for Agentic AIs',
    defaultQuery: `# Welcome to the Access Keys API
#
# This GraphQL API provides secure, time-limited access keys
# for agentic AIs, with support for AWS CloudFormation.
#
# Access keys automatically expire after 1 hour.
#
# Example: Create an access key for a project

mutation CreateKey {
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

# Example: Get all active keys for a project

query GetProjectKeys {
  accessKeysForProject(projectId: "my-cloudformation-project") {
    keyId
    projectId
    description
    createdAt
    expiresAt
    isActive
    timeRemaining
  }
}

# Example: Get a specific key

query GetKey {
  accessKey(keyId: "your-key-id-here") {
    keyId
    projectId
    description
    isActive
    timeRemaining
  }
}

# Example: Revoke a key

mutation RevokeKey {
  revokeAccessKey(keyId: "your-key-id-here") {
    success
    message
    keyId
  }
}
`
  },
  cors: {
    origin: '*',
    credentials: true,
    methods: ['POST', 'GET', 'OPTIONS']
  }
});

// Create and start the HTTP server
const server = createServer(yoga);

server.listen(PORT, () => {
  console.log('');
  console.log('🚀 Access Keys API Server is running');
  console.log('');
  console.log(`   GraphQL endpoint:  http://localhost:${PORT}/graphql`);
  console.log(`   GraphiQL IDE:      http://localhost:${PORT}/graphql`);
  console.log('');
  console.log('📝 Features:');
  console.log('   • Secure access key generation');
  console.log('   • Automatic 1-hour expiration');
  console.log('   • AWS CloudFormation support');
  console.log('   • GraphQL query interface');
  console.log('');
});
