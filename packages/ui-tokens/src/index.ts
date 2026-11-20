export const colors = {
  primary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    900: '#14532d',
  },
  campus: {
    boys: '#1e40af', // Deep blue
    girls: '#9d174d', // Deep rose
  },
  status: {
    present: '#16a34a',
    absent: '#dc2626',
    late: '#ca8a04',
    leave: '#2563eb',
  },
} as const;

export const roleBadgeColors: Record<string, { bg: string; text: string }> = {
  SUPER_ADMIN: { bg: '#fee2e2', text: '#991b1b' },
  BOARD_MEMBER: { bg: '#f3e8ff', text: '#6b21a8' },
  PRINCIPAL: { bg: '#e0e7ff', text: '#3730a3' },
  CAMPUS_ADMIN: { bg: '#e0f2fe', text: '#0369a1' },
  ACCOUNTS_OFFICER: { bg: '#fef3c7', text: '#92400e' },
  TEACHER: { bg: '#dcfce7', text: '#166534' },
  PARENT: { bg: '#f1f5f9', text: '#334155' },
  STUDENT: { bg: '#fdf4ff', text: '#86198f' },
  SUPPORT_STAFF: { bg: '#f3f4f6', text: '#4b5563' },
  GATE_GUARD: { bg: '#ffedd5', text: '#9a3412' },
};
