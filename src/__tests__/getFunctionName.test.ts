import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import getFunctionName from '../getFunctionName';

const originalNodeAppInstance = process.env.NODE_APP_INSTANCE;

describe('getFunctionName(serviceName)', () => {
  beforeEach(() => {
    delete process.env.NODE_APP_INSTANCE;
  });

  afterEach(() => {
    if (originalNodeAppInstance !== undefined) {
      process.env.NODE_APP_INSTANCE = originalNodeAppInstance;
    } else {
      delete process.env.NODE_APP_INSTANCE;
    }
  });

  it('adds default stage to the base name', () => {
    expect(getFunctionName('example')).toBe('example-dev');
  });

  it('adds stage from NODE_APP_INSTANCE to the base name', () => {
    process.env.NODE_APP_INSTANCE = 'staging';

    expect(getFunctionName('example')).toBe('example-staging');
  });

  it('returns full function name without changes', () => {
    process.env.NODE_APP_INSTANCE = 'staging';

    expect(getFunctionName('example-full-name')).toBe('example-v1-dev-api');
  });

  it('throws when service is not configured', () => {
    expect(() => getFunctionName('unknown')).toThrow('services.unknown');
  });

  it('throws when function name is missing', () => {
    expect(() => getFunctionName('example-no-name'))
      .toThrow('services.example-no-name.functionName');
  });
});
