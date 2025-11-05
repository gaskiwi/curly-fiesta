import { test } from 'node:test';
import assert from 'node:assert';
import { AccessKeyManager } from '../accessKeyManager.js';

// Create a test instance without the cleanup interval
class TestAccessKeyManager extends AccessKeyManager {
  startCleanupInterval() {
    // Don't start interval in tests
  }
}

test('AccessKeyManager - Create access key', () => {
  const manager = new TestAccessKeyManager();
  
  const key = manager.createAccessKey('test-project', 'Test key');
  
  assert.ok(key.keyId, 'Key should have an ID');
  assert.ok(key.accessKey, 'Key should have an access key');
  assert.strictEqual(key.projectId, 'test-project');
  assert.strictEqual(key.description, 'Test key');
  assert.ok(key.isActive, 'Key should be active');
  assert.ok(key.timeRemaining === undefined, 'Time remaining should not be in raw key');
});

test('AccessKeyManager - Get access key', () => {
  const manager = new TestAccessKeyManager();
  
  const createdKey = manager.createAccessKey('test-project', 'Test key');
  const retrievedKey = manager.getAccessKey(createdKey.keyId);
  
  assert.ok(retrievedKey, 'Key should be retrievable');
  assert.strictEqual(retrievedKey.keyId, createdKey.keyId);
  assert.strictEqual(retrievedKey.accessKey, undefined, 'Access key should not be returned after creation');
  assert.ok(retrievedKey.timeRemaining > 0, 'Should have time remaining');
});

test('AccessKeyManager - Get keys for project', () => {
  const manager = new TestAccessKeyManager();
  
  manager.createAccessKey('project-1', 'Key 1');
  manager.createAccessKey('project-1', 'Key 2');
  manager.createAccessKey('project-2', 'Key 3');
  
  const project1Keys = manager.getAccessKeysForProject('project-1');
  
  assert.strictEqual(project1Keys.length, 2, 'Should have 2 keys for project-1');
  assert.ok(project1Keys.every(k => k.projectId === 'project-1'), 'All keys should be for project-1');
});

test('AccessKeyManager - Revoke access key', () => {
  const manager = new TestAccessKeyManager();
  
  const key = manager.createAccessKey('test-project', 'Test key');
  const result = manager.revokeAccessKey(key.keyId);
  
  assert.ok(result.success, 'Revoke should succeed');
  
  const retrievedKey = manager.getAccessKey(key.keyId);
  assert.strictEqual(retrievedKey.isActive, false, 'Key should be inactive');
});

test('AccessKeyManager - AWS config', () => {
  const manager = new TestAccessKeyManager();
  
  const awsConfig = {
    region: 'us-east-1',
    accountId: '123456789012',
    roleArn: 'arn:aws:iam::123456789012:role/TestRole',
    stackName: 'test-stack'
  };
  
  const key = manager.createAccessKey('cf-project', 'CloudFormation key', awsConfig);
  
  assert.deepStrictEqual(key.awsConfig, awsConfig, 'AWS config should be stored');
  
  const verification = manager.verifyAccessKey(key.keyId, key.accessKey);
  assert.ok(verification.valid, 'Key should be valid');
  assert.deepStrictEqual(verification.awsConfig, awsConfig, 'AWS config should be in verification');
});

test('AccessKeyManager - Verify access key', () => {
  const manager = new TestAccessKeyManager();
  
  const key = manager.createAccessKey('test-project', 'Test key');
  
  const validCheck = manager.verifyAccessKey(key.keyId, key.accessKey);
  assert.ok(validCheck.valid, 'Valid key should verify');
  assert.strictEqual(validCheck.projectId, 'test-project');
  
  const invalidCheck = manager.verifyAccessKey(key.keyId, 'wrong-key');
  assert.strictEqual(invalidCheck.valid, false, 'Invalid key should not verify');
  assert.ok(invalidCheck.reason, 'Should have a reason for failure');
});

test('AccessKeyManager - Get all active keys', () => {
  const manager = new TestAccessKeyManager();
  
  manager.createAccessKey('project-1', 'Key 1');
  manager.createAccessKey('project-2', 'Key 2');
  const key3 = manager.createAccessKey('project-3', 'Key 3');
  
  manager.revokeAccessKey(key3.keyId);
  
  const activeKeys = manager.getAllActiveKeys();
  
  assert.strictEqual(activeKeys.length, 2, 'Should have 2 active keys');
  assert.ok(activeKeys.every(k => k.isActive), 'All returned keys should be active');
});

console.log('✅ All AccessKeyManager tests passed!');
