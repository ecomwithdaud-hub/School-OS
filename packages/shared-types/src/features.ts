export enum FeatureModule {
  // Core Staging Features (Enabled by Default)
  AUTH_AND_ROLES = 'AUTH_AND_ROLES',
  STUDENTS_AND_FAMILIES = 'STUDENTS_AND_FAMILIES',
  ATTENDANCE = 'ATTENDANCE',
  ANNOUNCEMENTS = 'ANNOUNCEMENTS',
  FEES_AND_CHALLANS = 'FEES_AND_CHALLANS',
  DASHBOARDS = 'DASHBOARDS',
  NATIVE_MESSAGING = 'NATIVE_MESSAGING', // Enabled only in restricted mode (1-to-1 within office hours)

  // Advanced / Optional Modules (Disabled by Default for Staging)
  HOSTEL = 'HOSTEL',
  ALUMNI_AND_ENDOWMENT = 'ALUMNI_AND_ENDOWMENT',
  TRANSPORT = 'TRANSPORT',
  LIBRARY = 'LIBRARY',
  FIXED_ASSETS = 'FIXED_ASSETS',
  ADMISSIONS = 'ADMISSIONS',
  PTM_SCHEDULER = 'PTM_SCHEDULER',
  PUBLIC_CMS = 'PUBLIC_CMS',
  COMPLIANCE_ENGINE = 'COMPLIANCE_ENGINE',
  BIOMETRIC_SYNC = 'BIOMETRIC_SYNC',
  OPEN_DISCUSSION_MESSAGING = 'OPEN_DISCUSSION_MESSAGING',
}

export type SchoolFeatureFlags = Record<FeatureModule | string, boolean>;

export const DEFAULT_STAGING_FEATURE_FLAGS: SchoolFeatureFlags = {
  // Core Staging Modules ENABLED
  [FeatureModule.AUTH_AND_ROLES]: true,
  [FeatureModule.STUDENTS_AND_FAMILIES]: true,
  [FeatureModule.ATTENDANCE]: true,
  [FeatureModule.ANNOUNCEMENTS]: true,
  [FeatureModule.FEES_AND_CHALLANS]: true,
  [FeatureModule.DASHBOARDS]: true,
  [FeatureModule.NATIVE_MESSAGING]: true, // In restricted mode only

  // Modules DISABLED by default for staging
  [FeatureModule.HOSTEL]: false,
  [FeatureModule.ALUMNI_AND_ENDOWMENT]: false,
  [FeatureModule.TRANSPORT]: false,
  [FeatureModule.LIBRARY]: false,
  [FeatureModule.FIXED_ASSETS]: false,
  [FeatureModule.ADMISSIONS]: false,
  [FeatureModule.PTM_SCHEDULER]: false,
  [FeatureModule.PUBLIC_CMS]: false,
  [FeatureModule.COMPLIANCE_ENGINE]: false,
  [FeatureModule.BIOMETRIC_SYNC]: false,
  [FeatureModule.OPEN_DISCUSSION_MESSAGING]: false,
};
