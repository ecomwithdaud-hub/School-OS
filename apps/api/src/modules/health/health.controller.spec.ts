import { describe, it, expect, vi } from 'vitest';
import { HealthController } from './health.controller';
import { ServiceUnavailableException } from '@nestjs/common';

describe('HealthController Probes Suite', () => {
  it('should return operational status and service identifier', () => {
    const controller = new HealthController();
    const result = controller.check();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('school-os-api');
    expect(result.version).toBe('1.0.0');
    expect(result.timestamp).toBeDefined();
  });

  it('should return liveness status with uptime and memory metrics', () => {
    const controller = new HealthController();
    const result = controller.checkLiveness();

    expect(result.status).toBe('ok');
    expect(result.alive).toBe(true);
    expect(typeof result.uptimeSeconds).toBe('number');
    expect(result.memoryUsageMb.rss).toBeGreaterThan(0);
  });

  it('should return readiness status when database is responsive', async () => {
    const mockPrisma = {
      $queryRaw: vi.fn().mockResolvedValue([{ 1: 1 }]),
    };
    const controller = new HealthController(mockPrisma as any);
    const result = await controller.checkReadiness();

    expect(result.status).toBe('ok');
    expect(result.ready).toBe(true);
    expect(result.database).toBe('connected');
    expect(mockPrisma.$queryRaw).toHaveBeenCalled();
  });

  it('should throw ServiceUnavailableException when database query fails on readiness probe', async () => {
    const mockPrisma = {
      $queryRaw: vi.fn().mockRejectedValue(new Error('Connection refused')),
    };
    const controller = new HealthController(mockPrisma as any);

    await expect(controller.checkReadiness()).rejects.toThrow(ServiceUnavailableException);
  });

  it('should return startup probe status', () => {
    const controller = new HealthController();
    const result = controller.checkStartup();

    expect(result.status).toBe('ok');
    expect(result.booted).toBe(true);
    expect(result.environment).toBeDefined();
  });

  it('should return NOT_VERIFIED for disaster recovery status until real physical restore has been run', () => {
    const controller = new HealthController();
    const result = controller.checkDr();

    expect(result.status).toBe('NOT_VERIFIED');
    expect(result.message).toContain('RESTORE NOT VERIFIED');
    expect(result.timestamp).toBeDefined();
  });
});
