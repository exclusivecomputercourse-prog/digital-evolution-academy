const SCHOOL_NAME_ALIASES: Record<string, string> = {
  'SMA N 1 KABANDUNGAN': 'SMAN 1 KABANDUNGAN',
  'SMA NEGERI 1 KABANDUNGAN': 'SMAN 1 KABANDUNGAN',
  'SMAN 1 KABANDUNGAN': 'SMAN 1 KABANDUNGAN',
  'MTS SYARIKAT ISLAM 2': 'MTS SI 2 KALAPANUNGGAL',
  'MTS SI 2': 'MTS SI 2 KALAPANUNGGAL',
  'MTS SI 2 KALANUNGGAL': 'MTS SI 2 KALAPANUNGGAL',
  'MTS SI 2 KALAPANUNGGAL': 'MTS SI 2 KALAPANUNGGAL',
  'UNIVERSITAS PADJAJARN': 'UNIVERSITAS PADJADJARAN',
  'UNIVERSITAS PADJADJARAN': 'UNIVERSITAS PADJADJARAN',
};

export function normalizeSchoolOrigin(raw?: string): string {
  const collapsed = (raw ?? '').trim().replace(/\s+/g, ' ');
  if (!collapsed) return '';
  const upper = collapsed.toUpperCase();
  return SCHOOL_NAME_ALIASES[upper] ?? collapsed;
}
