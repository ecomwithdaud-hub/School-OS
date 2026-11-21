import { describe, it, expect } from 'vitest';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('should return operational status and service identifier', () => {
    const controller = new HealthController();
    const result = controller.check();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('school-os-api');
    expect(result.version).toBe('1.0.0');
    expect(result.timestamp).toBeDefined();
  });

  it('should return NOT_VERIFIED for disaster recovery status until real physical restore has been run', () => {
    const controller = new HealthController();
    const result = controller.checkDr();

    expect(result.status).toBe('NOT_VERIFIED');
    expect(result.message).toContain('RESTORE NOT VERIFIED');
    expect(result.timestamp).toBeDefined();
  });
});
