import { describe, it, expect } from 'vitest';
import { buildFileUrl } from '../src/utils/fileUrl.js';

describe('buildFileUrl', () => {
  it('returns null when no filePath provided', () => {
    const req = { protocol: 'http', headers: { host: 'localhost:3000' } };

    expect(buildFileUrl(req, null)).toBeNull();
    expect(buildFileUrl(req, undefined)).toBeNull();
    expect(buildFileUrl(req, '')).toBeNull();
  });

  it('builds a full url from protocol, host and path', () => {
    const req = { protocol: 'https', headers: { host: 'example.com' } };

    const result = buildFileUrl(req, '/uploads/1/image.png');

    expect(result).toBe('https://example.com/uploads/1/image.png');
  });
});
