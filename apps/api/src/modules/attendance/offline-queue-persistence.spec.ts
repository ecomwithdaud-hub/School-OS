import { describe, it, expect, beforeEach, vi } from 'vitest';
import { OfflineAttendanceService } from '../../../../mobile/src/services/offline-attendance.service';

describe('Item 10: Real Persistent Offline Attendance Queue Verification Suite', () => {
  beforeEach(() => {
    OfflineAttendanceService.clearAll();
  });

  it('should cache class roster locally for offline roll-call operation', async () => {
    const students = [
      { studentId: 'st-01', rollNo: '01', fullName: 'Demo Student 01', gender: 'MALE' },
      { studentId: 'st-02', rollNo: '02', fullName: 'Demo Student 02', gender: 'MALE' },
    ];

    await OfflineAttendanceService.cacheRoster(
      'sec-grade-9a',
      'Grade 9-A (Science)',
      'G9',
      students
    );

    const cached = await OfflineAttendanceService.getCachedRoster('sec-grade-9a');
    expect(cached.length).toBe(2);
    expect(cached[0].fullName).toBe('Demo Student 01');
  });

  it('PROVE: mark in airplane mode, force-close app, reopen, reconnect, confirm reaches server exactly once', async () => {
    const clientEventId = 'evt-att-2026-11-22-offline-001';

    // 1. Mark attendance in Airplane Mode (Offline)
    const enqueued = await OfflineAttendanceService.enqueueAttendance({
      clientEventId,
      schoolId: 'sch-demo',
      campusId: 'camp-boys',
      sectionId: 'sec-grade-9a',
      date: '2026-11-22',
      records: [
        { studentId: 'st-01', status: 'PRESENT' },
        { studentId: 'st-02', status: 'ABSENT', remarks: 'Uninformed absence' },
      ],
    });

    expect(enqueued.clientEventId).toBe(clientEventId);
    expect(enqueued.syncStatus).toBe('PENDING');

    let pendingBefore = await OfflineAttendanceService.getPendingQueue();
    expect(pendingBefore.length).toBe(1);
    expect(pendingBefore[0].clientEventId).toBe(clientEventId);

    let classStatus = await OfflineAttendanceService.getPerClassSyncStatus('sec-grade-9a', '2026-11-22');
    expect(classStatus).toBe('PENDING');

    // Attempting sync while offline should fail gracefully
    const offlineSyncResult = await OfflineAttendanceService.syncPendingQueue('http://localhost:4000/api/v1', false);
    expect(offlineSyncResult.syncedCount).toBe(0);
    expect(offlineSyncResult.errors[0]).toContain('Offline');

    // 2. SIMULATE FORCE-CLOSING AND REOPENING APP (App Restart)
    OfflineAttendanceService.simulateAppRestart();

    // 3. Verify SQLite persistence survived app restart
    const pendingAfterRestart = await OfflineAttendanceService.getPendingQueue();
    expect(pendingAfterRestart.length).toBe(1);
    expect(pendingAfterRestart[0].clientEventId).toBe(clientEventId);
    expect(pendingAfterRestart[0].records.length).toBe(2);

    // 4. Reconnect to Network and Sync
    let serverReceivedEventIds: string[] = [];
    vi.spyOn(global, 'fetch').mockImplementation(async (url: any, init: any) => {
      const body = JSON.parse(init.body);
      serverReceivedEventIds.push(body.clientEventId);
      return {
        ok: true,
        status: 201,
        statusText: 'Created',
        json: async () => ({
          success: true,
          clientEventId: body.clientEventId,
          upsertedCount: body.records.length,
          outboxEventsGenerated: 1,
        }),
      } as any;
    });

    const onlineSyncResult = await OfflineAttendanceService.syncPendingQueue(
      'http://localhost:4000/api/v1',
      true, // Online
      'Bearer mock-jwt-token'
    );

    expect(onlineSyncResult.syncedCount).toBe(1);
    expect(onlineSyncResult.failedCount).toBe(0);
    expect(serverReceivedEventIds).toContain(clientEventId);

    // 5. Per-class sync status is now SYNCED
    const finalClassStatus = await OfflineAttendanceService.getPerClassSyncStatus('sec-grade-9a', '2026-11-22');
    expect(finalClassStatus).toBe('SYNCED');

    // 6. Queue is now empty for pending items
    const remainingPending = await OfflineAttendanceService.getPendingQueue();
    expect(remainingPending.length).toBe(0);

    // 7. Replay Immunity: If re-synced, 0 duplicate submissions sent
    const replaySyncResult = await OfflineAttendanceService.syncPendingQueue('http://localhost:4000/api/v1', true);
    expect(replaySyncResult.totalPending).toBe(0);
    expect(serverReceivedEventIds.length).toBe(1); // Server was called exactly once!
  });
});
