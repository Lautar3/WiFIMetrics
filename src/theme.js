/**
 * Sistema de diseño y paletas Claro / Oscuro con identidad propia para WiFiMetrics.
 * - Modo Claro (por defecto): fondo #F8F9FA, tarjetas #FFFFFF, carbón #18181B, azul eléctrico #3837FF.
 * - Modo Oscuro (grafito neutro, sin tinte azulado): fondo #0F0F11, tarjetas #18181B, acento #5B5AFF.
 */

export const LIGHT_THEME = {
  mode: 'light',
  isDark: false,

  bg: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceElevated: '#F4F4F5',
  surfaceHighlight: '#E4E4E7',
  border: '#E4E4E7',
  borderSubtle: '#EFEFF1',

  textPrimary: '#18181B',
  textSecondary: '#52525B',
  textMuted: '#71717A',

  // Identidad Azul Eléctrico
  accent: '#3837FF',
  accentSolid: '#3837FF',
  accentSoft: 'rgba(56, 55, 255, 0.10)',
  accentBorder: 'rgba(56, 55, 255, 0.32)',

  // Tarjetas principales de resultado
  resultPrimaryBg: '#3837FF',
  resultPrimaryBorder: '#2928E0',
  resultPrimarySub: '#E0E0FF',
  resultCyanBg: '#0284C7',
  resultCyanBorder: '#0369A1',
  resultCyanSub: '#E0F2FE',
  resultNeutralBg: '#F4F4F5',
  resultNeutralBorder: '#E4E4E7',

  // Semántica RF
  success: '#16A34A',
  successText: '#15803D',
  successSoft: 'rgba(22, 163, 74, 0.11)',
  successBorder: 'rgba(22, 163, 74, 0.38)',

  gain: '#16A34A',
  gainText: '#15803D',
  gainSoft: 'rgba(22, 163, 74, 0.12)',

  danger: '#DC2626',
  dangerText: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.10)',
  dangerBorder: 'rgba(220, 38, 38, 0.38)',

  loss: '#DC2626',
  lossText: '#B91C1C',
  lossSoft: 'rgba(220, 38, 38, 0.10)',

  warning: '#D97706',
  warningText: '#B45309',
  warningSoft: 'rgba(217, 119, 6, 0.12)',

  // Bloques de fórmulas, conversor y barras
  equationBg: '#F4F4F6',
  equationText: '#2A29DF',
  didacticBg: 'rgba(56, 55, 255, 0.05)',
  converterBannerBg: '#EEF2FF',
  converterBannerBorder: 'rgba(56, 55, 255, 0.25)',
  converterBannerLabel: '#4338CA',
  converterBannerValue: '#18181B',
  barInactive: '#E4E4E7',
  backdrop: 'rgba(9, 9, 11, 0.50)',

  // Gráficos SVG
  svgBg: '#FAFAFB',
  svgGrid: '#E4E4E7',
  svgAxis: '#A1A1AA',
  svgConnector: '#A1A1AA',
  svgBarLabel: '#18181B',
  svgPointStroke: '#FFFFFF',
  curve24Ghz: '#16A34A',
  curve5Ghz: '#3837FF',
  thresholdRed: '#DC2626',
  thresholdLabel: '#B91C1C',
  waterfallBase: '#3837FF',
};

export const DARK_THEME = {
  mode: 'dark',
  isDark: true,

  bg: '#0F0F11',
  surface: '#18181B',
  surfaceElevated: '#222226',
  surfaceHighlight: '#2C2C31',
  border: '#27272A',
  borderSubtle: '#202024',

  textPrimary: '#F4F4F5',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',

  // Identidad Azul Eléctrico sobre Grafito
  accent: '#5B5AFF',
  accentSolid: '#3837FF',
  accentSoft: 'rgba(91, 90, 255, 0.16)',
  accentBorder: 'rgba(91, 90, 255, 0.45)',

  // Tarjetas principales de resultado
  resultPrimaryBg: '#3837FF',
  resultPrimaryBorder: '#5B5AFF',
  resultPrimarySub: '#E0E0FF',
  resultCyanBg: '#0284C7',
  resultCyanBorder: '#38BDF8',
  resultCyanSub: '#E0F2FE',
  resultNeutralBg: '#202024',
  resultNeutralBorder: '#2E2E34',

  // Semántica RF
  success: '#22C55E',
  successText: '#4ADE80',
  successSoft: 'rgba(34, 197, 94, 0.15)',
  successBorder: 'rgba(34, 197, 94, 0.45)',

  gain: '#22C55E',
  gainText: '#4ADE80',
  gainSoft: 'rgba(34, 197, 94, 0.16)',

  danger: '#EF4444',
  dangerText: '#F87171',
  dangerSoft: 'rgba(239, 68, 68, 0.16)',
  dangerBorder: 'rgba(239, 68, 68, 0.48)',

  loss: '#EF4444',
  lossText: '#FB7185',
  lossSoft: 'rgba(239, 68, 68, 0.16)',

  warning: '#FACC15',
  warningText: '#FACC15',
  warningSoft: 'rgba(250, 204, 21, 0.15)',

  // Bloques de fórmulas, conversor y barras
  equationBg: '#0F0F11',
  equationText: '#9B9AFF',
  didacticBg: 'rgba(91, 90, 255, 0.09)',
  converterBannerBg: 'rgba(91, 90, 255, 0.13)',
  converterBannerBorder: 'rgba(91, 90, 255, 0.38)',
  converterBannerLabel: '#C7D2FE',
  converterBannerValue: '#FFFFFF',
  barInactive: '#27272A',
  backdrop: 'rgba(0, 0, 0, 0.74)',

  // Gráficos SVG
  svgBg: '#121215',
  svgGrid: '#27272A',
  svgAxis: '#52525B',
  svgConnector: '#52525B',
  svgBarLabel: '#E4E4E7',
  svgPointStroke: '#0F0F11',
  curve24Ghz: '#22C55E',
  curve5Ghz: '#5B5AFF',
  thresholdRed: '#EF4444',
  thresholdLabel: '#FCA5A5',
  waterfallBase: '#4F4EFF',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

/**
 * Ajusta colores semánticos devueltos por rfCalculations (pensados para fondo oscuro)
 * para garantizar contraste óptimo en Modo Claro sin tocar rfCalculations.js.
 */
export function adaptSemanticColor(hexColor, isDark) {
  if (isDark) return hexColor;
  switch (hexColor) {
    case '#4ADE80':
      return '#15803D';
    case '#FACC15':
      return '#B45309';
    case '#FB923C':
      return '#C2410C';
    case '#EF4444':
      return '#DC2626';
    default:
      return hexColor;
  }
}
