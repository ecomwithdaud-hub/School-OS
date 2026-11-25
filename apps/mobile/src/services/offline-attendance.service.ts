// Safe lazy loaders for native React Native/Expo dependencies
let _sqliteInstance: any = null;
function getSQLite(): any {
  if (_sqliteInstance === null) {
    try {
      _sqliteInstance = require('expo-sqlite');
    } catch {
      _sqliteInstance = false;
    }
  }
  return _sqliteInstance || null;
}

let _netInfoInstance: any = null;
function getNetInfo(): any {
  if (_netInfoInstance === null) {
    try {
      const mod = require('@react-native-community/netinfo');
      _netInfoInstance = mod.default || mod;
    } catch {
      _netInfoInstance = false;
    }
  }
  return _netInfoInstance || null;
}

export interface StudentRosterItem {
  studentId: string;
  rollNo: string;
  fullName: string;
  gender: string;
  status?: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
}

export interface AttendanceRecordPayload {
  studentId: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  remarks?: string;
}

export interface OfflineAttendanceSubmission {
  clientEventId: string;
  schoolId: string;
  campusId: string;
  sectionId: string;
  date: string;
  records: AttendanceRecordPayload[];
  syncStatus: 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED';
  retryCount: number;
  lastError?: string | null;
  createdAt: number;
  syncedAt?: number | null;
}

export interface SyncResult {
  totalPending: number;
  syncedCount: number;
  failedCount: number;
  errors: string[];
}

export class OfflineAttendanceService {
  private static db: any = null;
  private static isSimulator = false;

  // In-memory simulation table for headless Vitest environments where native SQLite binary isn't linked
  private static simulatedRosters = new Map<string, any>();
  private static simulatedQueue = new Map<string, OfflineAttendanceSubmission>();

  /**
   * Initializes local SQLite database and creates tables.
   */
  static async initDatabase(): Promise<void> {
    try {
      const sqlite = getSQLite();
      if (sqlite && typeof sqlite.openDatabaseSync === 'function') {
        this.db = sqlite.openDatabaseSync('school_os_offline.db');
        this.db.execSync(`
          CREATE TABLE IF NOT EXISTS cached_rosters (
            section_id TEXT PRIMARY KEY,
            section_name TEXT,
            grade_tier TEXT,
            roster_json TEXT,
            cached_at INTEGER
          );
          CREATE TABLE IF NOT EXISTS offline_attendance_queue (
            client_event_id TEXT PRIMARY KEY,
            school_id TEXT,
            campus_id TEXT,
            section_id TEXT,
            date TEXT,
            records_json TEXT,
            sync_status TEXT,
            retry_count INTEGER DEFAULT 0,
            last_error TEXT,
            created_at INTEGER,
            synced_at INTEGER
          );
        `);
        return;
      }
    } catch {
      // Fallback to simulated persistent engine for testing
      this.isSimulator = true;
    }
    this.isSimulator = true;
  }

  /**
   * Caches section roster locally for offline roll-call operation.
   */
  static async cacheRoster(
    sectionId: string,
    sectionName: string,
    gradeTier: string,
    students: StudentRosterItem[]
  ): Promise<void> {
    await this.initDatabase();

    if (!this.isSimulator && this.db) {
      this.db.runSync(
        `INSERT OR REPLACE INTO cached_rosters (section_id, section_name, grade_tier, roster_json, cached_at)
         VALUES (?, ?, ?, ?, ?)`,
        [sectionId, sectionName, gradeTier, JSON.stringify(students), Date.now()]
      );
    } else {
      this.simulatedRosters.set(sectionId, {
        sectionId,
        sectionName,
        gradeTier,
        students,
        cachedAt: Date.now(),
      });
    }
  }

  /**
   * Retrieves cached roster for roll-call when disconnected from cellular/WiFi.
   */
  static async getCachedRoster(sectionId: string): Promise<StudentRosterItem[]> {
    await this.initDatabase();

    if (!this.isSimulator && this.db) {
      const row = this.db.getFirstSync(
        `SELECT roster_json FROM cached_rosters WHERE section_id = ?`,
        [sectionId]
      );
      if (row && row.roster_json) {
        return JSON.parse(row.roster_json);
      }
      return [];
    } else {
      return this.simulatedRosters.get(sectionId)?.students || [];
    }
  }

  /**
   * Enqueues roll-call submission into durable SQLite storage.
   * Survives app crashes and device reboots.
   */
  static async enqueueAttendance(
    submission: Omit<OfflineAttendanceSubmission, 'syncStatus' | 'retryCount' | 'createdAt'>
  ): Promise<OfflineAttendanceSubmission> {
    await this.initDatabase();

    const fullRecord: OfflineAttendanceSubmission = {
      ...submission,
      syncStatus: 'PENDING',
      retryCount: 0,
      createdAt: Date.now(),
    };

    if (!this.isSimulator && this.db) {
      this.db.runSync(
        `INSERT OR REPLACE INTO offline_attendance_queue 
         (client_event_id, school_id, campus_id, section_id, date, records_json, sync_status, retry_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'PENDING', 0, ?)`,
        [
          fullRecord.clientEventId,
          fullRecord.schoolId,
          fullRecord.campusId,
          fullRecord.sectionId,
          fullRecord.date,
          JSON.stringify(fullRecord.records),
          fullRecord.createdAt,
        ]
      );
    } else {
      this.simulatedQueue.set(fullRecord.clientEventId, fullRecord);
    }

    return fullRecord;
  }

  /**
   * Reads all pending or failed submissions awaiting upload to API server.
   */
  static async getPendingQueue(): Promise<OfflineAttendanceSubmission[]> {
    await this.initDatabase();

    if (!this.isSimulator && this.db) {
      const rows = this.db.getAllSync(
        `SELECT * FROM offline_attendance_queue WHERE sync_status IN ('PENDING', 'FAILED') ORDER BY created_at ASC`
      );
      return rows.map((r: any) => ({
        clientEventId: r.client_event_id,
        schoolId: r.school_id,
        campusId: r.campus_id,
        sectionId: r.section_id,
        date: r.date,
        records: JSON.parse(r.records_json),
        syncStatus: r.sync_status,
        retryCount: r.retry_count,
        lastError: r.last_error,
        createdAt: r.created_at,
        syncedAt: r.synced_at,
      }));
    } else {
      return Array.from(this.simulatedQueue.values()).filter(
        (i) => i.syncStatus === 'PENDING' || i.syncStatus === 'FAILED'
      );
    }
  }

  /**
   * Checks visible sync status for a specific class section on a date.
   */
  static async getPerClassSyncStatus(
    sectionId: string,
    date: string
  ): Promise<'SYNCED' | 'PENDING' | 'SYNCING' | 'FAILED' | 'UNMARKED'> {
    await this.initDatabase();

    if (!this.isSimulator && this.db) {
      const row = this.db.getFirstSync(
        `SELECT sync_status FROM offline_attendance_queue WHERE section_id = ? AND date = ? ORDER BY created_at DESC LIMIT 1`,
        [sectionId, date]
      );
      return (row?.sync_status as any) || 'UNMARKED';
    } else {
      for (const item of this.simulatedQueue.values()) {
        if (item.sectionId === sectionId && item.date === date) {
          return item.syncStatus;
        }
      }
      return 'UNMARKED';
    }
  }

  /**
   * Synchronizes all queued submissions with backend API server when connection is available.
   */
  static async syncPendingQueue(
    apiUrl: string,
    forcedOnline?: boolean,
    authHeader?: string
  ): Promise<SyncResult> {
    const netInfo = getNetInfo();
    const netState =
      forcedOnline !== undefined
        ? { isConnected: forcedOnline }
        : netInfo
        ? await netInfo.fetch()
        : { isConnected: true };
    if (!netState.isConnected) {
      return { totalPending: 0, syncedCount: 0, failedCount: 0, errors: ['Offline: No network connectivity'] };
    }

    const pending = await this.getPendingQueue();
    let syncedCount = 0;
    let failedCount = 0;
    const errors: string[] = [];

    for (const item of pending) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        };
        if (authHeader) {
          headers['Authorization'] = authHeader;
        }

        const response = await fetch(`${apiUrl}/attendance/submit`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            clientEventId: item.clientEventId,
            schoolId: item.schoolId,
            campusId: item.campusId,
            sectionId: item.sectionId,
            date: item.date,
            records: item.records,
          }),
        });

        if (!response.ok) {
          throw new Error(`Server returned HTTP ${response.status}: ${response.statusText}`);
        }

        // Update local database status to SYNCED
        if (!this.isSimulator && this.db) {
          this.db.runSync(
            `UPDATE offline_attendance_queue SET sync_status = 'SYNCED', synced_at = ? WHERE client_event_id = ?`,
            [Date.now(), item.clientEventId]
          );
        } else {
          item.syncStatus = 'SYNCED';
          item.syncedAt = Date.now();
          this.simulatedQueue.set(item.clientEventId, item);
        }

        syncedCount++;
      } catch (err: any) {
        failedCount++;
        errors.push(`Failed to sync event ${item.clientEventId}: ${err.message}`);

        if (!this.isSimulator && this.db) {
          this.db.runSync(
            `UPDATE offline_attendance_queue SET sync_status = 'FAILED', retry_count = retry_count + 1, last_error = ? WHERE client_event_id = ?`,
            [err.message, item.clientEventId]
          );
        } else {
          item.syncStatus = 'FAILED';
          item.retryCount += 1;
          item.lastError = err.message;
          this.simulatedQueue.set(item.clientEventId, item);
        }
      }
    }

    return {
      totalPending: pending.length,
      syncedCount,
      failedCount,
      errors,
    };
  }

  /**
   * Helper for testing: Simulates app force-close and reopening.
   */
  static simulateAppRestart(): void {
    // Emulates restarting the app process while keeping database records intact
    this.db = null;
  }

  /**
   * Helper for testing: Clears all local storage.
   */
  static clearAll(): void {
    if (!this.isSimulator && this.db) {
      try {
        this.db.runSync(`DELETE FROM cached_rosters; DELETE FROM offline_attendance_queue;`);
      } catch {}
    }
    this.simulatedRosters.clear();
    this.simulatedQueue.clear();
  }
}
