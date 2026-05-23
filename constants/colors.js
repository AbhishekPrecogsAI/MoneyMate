export const COLORS = {
  primary: '#6C5CE7',
  primaryDark: '#5849C4',
  success: '#00B894',
  danger: '#FF6B6B',
  warning: '#F0A500',
  info: '#45B7D1',
  muted: '#B2BEC3',
  bg: '#F7F8FA',
  card: '#FFFFFF',
  ink: '#2D3436',
  inkLight: '#636E72',
  border: '#E5E7EB',
};

export const BUDGET_PROGRESS_COLOR = (percent) => {
  if (percent >= 0.8) return COLORS.danger;
  if (percent >= 0.6) return COLORS.warning;
  return COLORS.success;
};
