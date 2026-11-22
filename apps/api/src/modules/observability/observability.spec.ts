import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ErrorMonitoringService } from './error-monitoring.service';
import { ObservabilityService } from './observability.service';
import { ObservabilityController } from './observability.controller';
import { UserContext } from '@school-os/rbac';
import { Role } from '@school-os/shared-types';

describe('Item 15: Observability, Metrics & Alerting Suite', () => {
  let errorService: ErrorMonitoringService;
  let obsService: ObservabilityService;
  let obsController: ObservabilityController;
  let mockPrisma: any;

  const mockAdmin: UserContext = {
    userId: 'admin-1',
    schoolId: 'sch-demo-1',
    roles: [{ role: Role.SUPER_ADMIN, campusScope: 'BOTH' as any }],
  };

  beforeEach(() => {
    mockPrisma = {
      announcement: {
        count: vi.fn().mockImplementation(({ where }) => {
          if (where.status === 'PUBLISHED') return Promise.resolve(12);
          if (where.status === 'ARCHIVED') return Promise.resolve(45);
          return Promise.resolve(0);
        }),
      },
      auditLog: {
        count: vi.fn().mockResolvedValue(150),
      },
      device: {
        count: vi.fn().mockResolvedValue(30),
      },
    };

    errorService = new ErrorMonitoringService();
    obsService = new ObservabilityService(mockPrisma, errorService);
    obsController = new ObservabilityController(obsService);
  });

  describe('1. Error Monitoring & Sentry Abstraction', () => {
    it('should capture exceptions with unique error ID and maintain ring buffer', () => {
      const err = new Error('Test DB timeout');
      const eventId = errorService.captureException(err, {
        requestId: 'req-abc-123',
        schoolId: 'sch-demo-1',
        url: '/api/v1/attendance',
      });

      expect(eventId).toMatch(/^err_\d+_/);
      const stats = errorService.getErrorStats();
      expect(stats.totalErrorsRecorded).toBe(1);
      expect(stats.recentErrors.length).toBe(1);
      expect(stats.recentErrors[0].message).toBe('Test DB timeout');
      expect(stats.recentErrors[0].context?.requestId).toBe('req-abc-123');
    });
  });

  describe('2. Observability Metrics & Queue Depth', () => {
    it('should calculate system metrics including memory, queues and push status', async () => {
      const metrics = await obsService.getSystemMetrics('sch-demo-1');

      expect(metrics.timestamp).toBeDefined();
      expect(typeof metrics.uptimeSeconds).toBe('number');
      expect(metrics.memoryMb.rss).toBeGreaterThan(0);
      expect(metrics.queues.length).toBe(2);
      expect(metrics.queues[0].queueName).toBe('notifications-outbox');
      expect(metrics.queues[0].pendingCount).toBe(12);
      expect(metrics.push.totalAttempted).toBe(30);
    });

    it('should generate critical alert when exception rate spikes', async () => {
      // Simulate burst of 12 errors
      for (let i = 0; i < 12; i++) {
        errorService.captureException(new Error(`Simulated spike ${i}`));
      }

      const alerts = await obsService.getActiveAlerts('sch-demo-1');
      const spikeAlert = alerts.find((a) => a.id === 'alert-err-burst');

      expect(spikeAlert).toBeDefined();
      expect(spikeAlert?.severity).toBe('CRITICAL');
      expect(spikeAlert?.title).toContain('Elevated Exception Rate');
    });
  });

  describe('3. Observability Controller Endpoints', () => {
    it('should serve metrics, queues, push and alerts via guarded endpoints', async () => {
      const metrics = await obsController.getMetrics(mockAdmin);
      const queues = await obsController.getQueues(mockAdmin);
      const push = await obsController.getPush();
      const alerts = await obsController.getAlerts(mockAdmin);

      expect(metrics.uptimeSeconds).toBeDefined();
      expect(queues.length).toBe(2);
      expect(push.status).toBe('HEALTHY');
      expect(Array.isArray(alerts)).toBe(true);
    });
  });
});
