import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Pressable,
  Modal,
  Alert,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING, adaptSemanticColor } from '../theme';
import { useTheme } from '../context/ThemeContext';
import { useLinkBudget } from '../context/LinkBudgetContext';
import {
  ACADEMIC_PRESETS,
  BANDWIDTH_PRESETS_MHZ,
  parseNumericInput,
} from '../utils/rfCalculations';
import { exportLinkBudgetPdf } from '../utils/reportGenerator';
import ViabilityBadge from '../components/ViabilityBadge';
import ResultCards from '../components/ResultCards';
import SignalBar from '../components/SignalBar';
import LinkDiagram from '../components/LinkDiagram';
import MaterialSelector from '../components/MaterialSelector';
import MathSub from '../components/MathSub';
import ThemeToggleButton from '../components/ThemeToggleButton';

function getStyles(theme, insets) {
  return StyleSheet.create({
    flex: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    screen: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    content: {
      paddingHorizontal: SPACING.lg,
      paddingTop: Math.max(insets.top, 12) + SPACING.sm,
      paddingBottom: Math.max(insets.bottom, 16) + 48,
      gap: SPACING.md,
    },
    // Barra superior fija (sticky) al hacer scroll > 180
    stickyBar: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 40,
      backgroundColor: theme.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingTop: Math.max(insets.top, 8) + 4,
      paddingBottom: 9,
      paddingHorizontal: SPACING.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      elevation: 6,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: theme.isDark ? 0.35 : 0.08,
      shadowRadius: 4,
    },
    stickyBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: RADIUS.full,
      borderWidth: 1,
    },
    stickyBadgeText: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.3,
    },
    stickyMetricsRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      gap: 6,
    },
    stickyMetricCol: {
      alignItems: 'flex-end',
      flexShrink: 1,
    },
    stickyMetricLabel: {
      fontSize: 9,
      fontWeight: '700',
      color: theme.textMuted,
      letterSpacing: 0.4,
    },
    stickyMetricVal: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.textPrimary,
      fontVariant: ['tabular-nums'],
    },
    topBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },
    brandCol: {
      flex: 1,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    brandIcon: {
      width: 30,
      height: 30,
      borderRadius: RADIUS.sm,
      backgroundColor: theme.accentSolid,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandTitle: {
      fontSize: 21,
      fontWeight: '800',
      color: theme.textPrimary,
      letterSpacing: -0.3,
    },
    offlineTag: {
      backgroundColor: theme.accentSoft,
      borderWidth: 1,
      borderColor: theme.accentBorder,
      borderRadius: RADIUS.full,
      paddingHorizontal: 7,
      paddingVertical: 2,
    },
    offlineTagText: {
      fontSize: 9,
      fontWeight: '800',
      color: theme.accent,
      letterSpacing: 0.6,
    },
    brandSubtitle: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 3,
    },
    topActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    iconBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countDot: {
      position: 'absolute',
      top: -3,
      right: -3,
      minWidth: 17,
      height: 17,
      borderRadius: 9,
      backgroundColor: theme.accentSolid,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    countDotText: {
      fontSize: 10,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    presetSection: {
      gap: 6,
    },
    presetLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.7,
      color: theme.textSecondary,
    },
    presetRow: {
      flexDirection: 'row',
      gap: 8,
    },
    presetBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      paddingVertical: 10,
      paddingHorizontal: 10,
    },
    presetBtnActive: {
      backgroundColor: theme.accentSolid,
      borderColor: theme.accent,
    },
    presetBtnText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: theme.textPrimary,
      flexShrink: 1,
      lineHeight: 15,
    },
    presetBtnTextActive: {
      color: '#FFFFFF',
    },
    sectionCard: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
      gap: SPACING.md,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flex: 1,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.textPrimary,
      flexShrink: 1,
    },
    titleWithInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexShrink: 1,
      flexWrap: 'wrap',
    },
    infoBtn: {
      padding: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    gridRow: {
      flexDirection: 'row',
      gap: SPACING.sm,
    },
    gridCol: {
      flex: 1,
    },
    fieldWrap: {
      gap: 5,
    },
    fieldLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 4,
    },
    fieldLabelLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      flexShrink: 1,
    },
    fieldLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
      flexShrink: 1,
    },
    fieldHint: {
      fontSize: 10,
      color: theme.textMuted,
      fontVariant: ['tabular-nums'],
    },
    inputBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: 8,
      minHeight: 42,
      gap: 6,
    },
    signToggle: {
      width: 26,
      height: 26,
      borderRadius: 6,
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    signToggleText: {
      color: theme.accent,
      fontSize: 13,
      fontWeight: '800',
    },
    textInput: {
      flex: 1,
      color: theme.textPrimary,
      fontSize: 14,
      fontWeight: '700',
      paddingVertical: 6,
      fontVariant: ['tabular-nums'],
    },
    unitBadge: {
      backgroundColor: theme.surfaceElevated,
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 6,
    },
    unitBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    sliderBlock: {
      gap: 2,
    },
    sliderHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 6,
    },
    sliderLabel: {
      fontSize: 11,
      color: theme.textMuted,
      flexShrink: 1,
    },
    sliderVal: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.accent,
      fontVariant: ['tabular-nums'],
    },
    chipRow: {
      flexDirection: 'row',
      gap: 8,
    },
    freqChip: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 9,
      paddingHorizontal: 6,
      borderRadius: RADIUS.md,
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    freqChipActive: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accent,
    },
    freqChipText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    freqChipTextActive: {
      color: theme.accent,
    },
    unitToggle: {
      flexDirection: 'row',
      backgroundColor: theme.bg,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: theme.border,
      overflow: 'hidden',
    },
    unitToggleBtn: {
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    unitToggleBtnActive: {
      backgroundColor: theme.accentSolid,
    },
    unitToggleText: {
      fontSize: 10,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    unitToggleTextActive: {
      color: '#FFFFFF',
    },
    fsplBanner: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: 10,
      gap: 8,
    },
    fsplBannerLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
      flexShrink: 1,
    },
    fsplBannerValue: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.lossText,
      fontVariant: ['tabular-nums'],
    },
    pireBannerValue: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.accent,
      fontVariant: ['tabular-nums'],
    },
    accordionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    accordionTextCol: {
      flex: 1,
    },
    accordionSub: {
      fontSize: 11,
      color: theme.textSecondary,
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
    stepsBody: {
      gap: 8,
      paddingTop: 4,
    },
    stepItem: {
      backgroundColor: theme.equationBg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      borderLeftWidth: 3,
      borderLeftColor: theme.accent,
      paddingHorizontal: 11,
      paddingVertical: 9,
      gap: 4,
    },
    stepTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 6,
    },
    stepTitleLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      flexShrink: 1,
    },
    stepTitle: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    stepFormula: {
      fontSize: 11.5,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    stepSubstitution: {
      fontSize: 12,
      color: theme.textPrimary,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    stepResultHighlight: {
      fontWeight: '800',
      color: theme.equationText,
    },
    noiseBody: {
      gap: SPACING.md,
      paddingTop: 4,
    },
    noiseMetricsGrid: {
      flexDirection: 'row',
      gap: SPACING.sm,
    },
    noiseMetricBox: {
      flex: 1,
      backgroundColor: theme.bg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
    },
    noiseMetricLabel: {
      fontSize: 10,
      fontWeight: '700',
      color: theme.textSecondary,
      letterSpacing: 0.5,
    },
    noiseMetricVal: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.textPrimary,
      marginTop: 4,
      fontVariant: ['tabular-nums'],
    },
    noiseMetricSub: {
      fontSize: 11,
      color: theme.textSecondary,
      marginTop: 2,
    },
    exportBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      backgroundColor: theme.accentSolid,
      borderWidth: 1,
      borderColor: theme.accent,
      borderRadius: RADIUS.lg,
      paddingVertical: 15,
      paddingHorizontal: 14,
      marginTop: 4,
    },
    exportBtnDisabled: {
      opacity: 0.5,
    },
    exportBtnText: {
      fontSize: 15,
      fontWeight: '800',
      color: '#FFFFFF',
      flexShrink: 1,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: theme.backdrop,
      justifyContent: 'center',
      padding: SPACING.lg,
    },
    modalCard: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.lg,
      gap: SPACING.sm,
    },
    helpModalCard: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.accentBorder,
      padding: SPACING.lg,
      gap: 10,
    },
    helpHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    helpIconBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.accentSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    helpTitle: {
      flex: 1,
      fontSize: 15,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    helpBodyText: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 19,
    },
    helpCloseBtn: {
      alignSelf: 'flex-end',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: RADIUS.md,
      backgroundColor: theme.accentSolid,
      marginTop: 2,
    },
    helpCloseBtnText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    modalHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    modalTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: theme.textPrimary,
      flexShrink: 1,
    },
    modalSub: {
      fontSize: 12,
      color: theme.textSecondary,
      lineHeight: 17,
    },
    modalInput: {
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      color: theme.textPrimary,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
      marginTop: 4,
    },
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 8,
    },
    modalCancelBtn: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: RADIUS.md,
      backgroundColor: theme.surfaceElevated,
    },
    modalCancelText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    modalConfirmBtn: {
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: RADIUS.md,
      backgroundColor: theme.accentSolid,
    },
    modalConfirmText: {
      fontSize: 13,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    emptyHistory: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 19,
      paddingVertical: 12,
    },
    savedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.bg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      padding: SPACING.md,
      gap: 10,
    },
    savedInfo: {
      flex: 1,
    },
    savedName: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    savedMeta: {
      fontSize: 11,
      color: theme.textSecondary,
      marginTop: 3,
    },
    savedDeleteBtn: {
      padding: 6,
    },
  });
}

const HELP_TOPICS = {
  pire: {
    renderTitle: () => 'PIRE (Potencia Isotrópica Radiada Equivalente)',
    body: 'Potencia efectiva que sale al aire desde la antena transmisora luego de restar el cable y sumar amplificador y antena.',
  },
  fspl: {
    renderTitle: () => (
      <>
        Espacio Libre (<MathSub base="L" sub="0" subSize={11} />)
      </>
    ),
    body: 'Pérdida geométrica al expandirse la onda en el espacio. Duplicar la distancia o la frecuencia suma +6 dB de pérdida.',
  },
  srx: {
    renderTitle: () => (
      <>
        Sensibilidad (<MathSub base="S" sub="RX" subSize={11} />)
      </>
    ),
    body: 'Nivel mínimo de potencia que necesita el receptor para detectar la señal. Si RSSI cae por debajo, se corta el enlace.',
  },
  bandwidth: {
    renderTitle: () => 'Ancho de Banda (B)',
    body: 'Cuanto más ancho es el canal (ej. 40 u 80 MHz), más ruido térmico ingresa: duplicar B sube el piso de ruido en +3 dB.',
  },
};

function InfoButton({ onPress, styles, theme, accessibilityLabel }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.infoBtn}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityLabel={accessibilityLabel || 'Ver explicación física'}
    >
      <Ionicons name="information-circle-outline" size={15} color={theme.accent} />
    </TouchableOpacity>
  );
}

/**
 * Input numérico controlado con etiqueta completa (sin truncar), unidad, ayuda (ⓘ) y signo (±).
 */
function NumericField({
  label,
  unit,
  value,
  onChangeText,
  allowSign = false,
  onToggleSign,
  badgeTone,
  hint,
  onHelpPress,
  styles,
  theme,
}) {
  return (
    <View style={styles.fieldWrap}>
      <View style={styles.fieldLabelRow}>
        <View style={styles.fieldLabelLeft}>
          <Text style={styles.fieldLabel}>{label}</Text>
          {onHelpPress ? (
            <InfoButton onPress={onHelpPress} styles={styles} theme={theme} />
          ) : null}
        </View>
        {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
      </View>
      <View style={styles.inputBox}>
        {allowSign && (
          <TouchableOpacity style={styles.signToggle} onPress={onToggleSign}>
            <Text style={styles.signToggleText}>±</Text>
          </TouchableOpacity>
        )}
        <TextInput
          style={styles.textInput}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={theme.textMuted}
        />
        <View
          style={[
            styles.unitBadge,
            badgeTone === 'loss' && { backgroundColor: theme.lossSoft },
            badgeTone === 'gain' && { backgroundColor: theme.gainSoft },
          ]}
        >
          <Text
            style={[
              styles.unitBadgeText,
              badgeTone === 'loss' && { color: theme.lossText },
              badgeTone === 'gain' && { color: theme.gainText },
            ]}
          >
            {unit}
          </Text>
        </View>
      </View>
    </View>
  );
}

function fmtTerm(num, decimals = 2) {
  const formatted = num.toFixed(decimals);
  return num < 0 ? `(${formatted})` : formatted;
}

const QUICK_FREQUENCY_PRESETS = [
  { label: '2.4 GHz', value: 2.4 },
  { label: '5.0 GHz', value: 5.0 },
];

export default function LinkBudgetScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => getStyles(theme, insets), [theme, insets]);

  const {
    params,
    materials,
    savedLinks,
    result,
    activePresetId,
    syncVersion,
    updateParam,
    updateMultipleParams,
    adjustObstacleCount,
    resetObstacles,
    addCustomMaterial,
    removeCustomMaterial,
    loadPreset,
    saveCurrentLink,
    loadSavedLink,
    deleteSavedLink,
  } = useLinkBudget();

  const [inputs, setInputs] = useState({
    txPowerDbm: String(params.txPowerDbm),
    txCableLossDb: String(params.txCableLossDb),
    ampGainDb: String(params.ampGainDb),
    txAntennaGainDbi: String(params.txAntennaGainDbi),
    frequencyGhz: String(params.frequencyGhz),
    distance: String(params.distance),
    rxAntennaGainDbi: String(params.rxAntennaGainDbi),
    rxCableLossDb: String(params.rxCableLossDb),
    rxSensitivityDbm: String(params.rxSensitivityDbm),
    temperatureC: String(params.temperatureC),
    bandwidthMhz: String(params.bandwidthMhz),
  });

  const [showStickyBar, setShowStickyBar] = useState(false);
  const [stepsExpanded, setStepsExpanded] = useState(false);
  const [noiseExpanded, setNoiseExpanded] = useState(false);
  const [activeHelpKey, setActiveHelpKey] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [saveName, setSaveName] = useState('');

  useEffect(() => {
    setInputs({
      txPowerDbm: String(params.txPowerDbm),
      txCableLossDb: String(params.txCableLossDb),
      ampGainDb: String(params.ampGainDb),
      txAntennaGainDbi: String(params.txAntennaGainDbi),
      frequencyGhz: String(params.frequencyGhz),
      distance: String(params.distance),
      rxAntennaGainDbi: String(params.rxAntennaGainDbi),
      rxCableLossDb: String(params.rxCableLossDb),
      rxSensitivityDbm: String(params.rxSensitivityDbm),
      temperatureC: String(params.temperatureC),
      bandwidthMhz: String(params.bandwidthMhz),
    });
  }, [syncVersion]);

  const handleScroll = useCallback((e) => {
    const y = e.nativeEvent.contentOffset.y;
    setShowStickyBar((prev) => {
      const next = y > 180;
      return prev === next ? prev : next;
    });
  }, []);

  const handleFieldChange = (key, text, { positiveOnly = false } = {}) => {
    setInputs((prev) => ({ ...prev, [key]: text }));
    const parsed = parseNumericInput(text, NaN);
    if (Number.isFinite(parsed)) {
      updateParam(key, positiveOnly ? Math.abs(parsed) : parsed);
    } else if (text.trim() === '') {
      updateParam(key, 0);
    }
  };

  const handleToggleSign = (key) => {
    const currentText = inputs[key] || '';
    const nextText = currentText.startsWith('-')
      ? currentText.slice(1)
      : currentText
      ? `-${currentText}`
      : '-';
    handleFieldChange(key, nextText);
  };

  const handleSelectFrequencyPreset = (freqVal) => {
    setInputs((prev) => ({ ...prev, frequencyGhz: String(freqVal) }));
    updateParam('frequencyGhz', freqVal);
  };

  const handleToggleDistanceUnit = (nextUnit) => {
    if (nextUnit === params.distanceUnit) return;
    const currentDist = Number(params.distance) || 0;
    const converted =
      nextUnit === 'km'
        ? Number((currentDist / 1000).toFixed(4))
        : Number((currentDist * 1000).toFixed(1));
    setInputs((prev) => ({ ...prev, distance: String(converted) }));
    updateMultipleParams({ distance: converted, distanceUnit: nextUnit });
  };

  const handleDistanceSlider = (val) => {
    const rounded = params.distanceUnit === 'km' ? Number(val.toFixed(2)) : Math.round(val);
    setInputs((prev) => ({ ...prev, distance: String(rounded) }));
    updateParam('distance', rounded);
  };

  const handleTxPowerSlider = (val) => {
    const rounded = Math.round(val);
    setInputs((prev) => ({ ...prev, txPowerDbm: String(rounded) }));
    updateParam('txPowerDbm', rounded);
  };

  const handleSensitivitySlider = (val) => {
    const rounded = Math.round(val);
    setInputs((prev) => ({ ...prev, rxSensitivityDbm: String(rounded) }));
    updateParam('rxSensitivityDbm', rounded);
  };

  const handleSelectBandwidth = (mhz) => {
    setInputs((prev) => ({ ...prev, bandwidthMhz: String(mhz) }));
    updateParam('bandwidthMhz', mhz);
  };

  const handleSaveLink = () => {
    const res = saveCurrentLink(saveName);
    if (!res.ok) {
      Alert.alert('No se pudo guardar', res.error);
      return;
    }
    setSaveName('');
    setSaveModalVisible(false);
    Alert.alert('Enlace guardado', `"${res.entry.name}" se guardó localmente en tu dispositivo.`);
  };

  const handleExportPdf = async () => {
    if (!result.valid) {
      Alert.alert(
        'Cálculo incompleto',
        'Ingresá distancia y frecuencia válidas antes de exportar el PDF.'
      );
      return;
    }
    try {
      setIsExporting(true);
      await exportLinkBudgetPdf({ result, params, materials });
    } catch (error) {
      Alert.alert('Error al exportar PDF', error?.message || 'No se pudo generar el reporte PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const sliderMaxDist = params.distanceUnit === 'km' ? 15 : 1500;
  const sliderMinDist = params.distanceUnit === 'km' ? 0.05 : 1;
  const sliderDistVal = Math.min(
    sliderMaxDist,
    Math.max(sliderMinDist, Number(params.distance) || sliderMinDist)
  );
  const activeHelp = activeHelpKey ? HELP_TOPICS[activeHelpKey] : null;
  const rIn = result.valid ? result.inputs : null;
  const snrDisplayColor =
    result.valid && result.thermalNoise.valid
      ? adaptSemanticColor(result.thermalNoise.snrColor, isDark)
      : theme.textPrimary;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* BARRA SUPERIOR FIJA (STICKY) AL HACER SCROLL > 180 */}
      {showStickyBar && result.valid && (
        <View style={styles.stickyBar}>
          <View
            style={[
              styles.stickyBadge,
              {
                backgroundColor: result.isViable ? theme.successSoft : theme.dangerSoft,
                borderColor: result.isViable ? theme.successBorder : theme.dangerBorder,
              },
            ]}
          >
            <Ionicons
              name={result.isViable ? 'checkmark-circle' : 'close-circle'}
              size={14}
              color={result.isViable ? theme.successText : theme.dangerText}
            />
            <Text
              style={[
                styles.stickyBadgeText,
                { color: result.isViable ? theme.successText : theme.dangerText },
              ]}
            >
              {result.isViable ? 'GO' : 'NO-GO'}
            </Text>
          </View>

          <View style={styles.stickyMetricsRow}>
            <View style={styles.stickyMetricCol}>
              <Text style={styles.stickyMetricLabel}>RSSI</Text>
              <Text
                style={styles.stickyMetricVal}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {`${result.rssiDbm.toFixed(1)} dBm`}
              </Text>
            </View>

            <View style={styles.stickyMetricCol}>
              <Text style={styles.stickyMetricLabel}>MARGEN</Text>
              <Text
                style={[
                  styles.stickyMetricVal,
                  { color: result.isViable ? theme.successText : theme.dangerText },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {`${result.marginDb >= 0 ? '+' : ''}${result.marginDb.toFixed(1)} dB`}
              </Text>
            </View>

            <View style={styles.stickyMetricCol}>
              <Text style={styles.stickyMetricLabel}>
                <MathSub base="L" sub="0" subSize={7.5} /> / PÉRD.
              </Text>
              <Text
                style={[styles.stickyMetricVal, { color: theme.lossText }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {`${result.fsplDb.toFixed(0)} / ${result.totalLossesDb.toFixed(1)} dB`}
              </Text>
            </View>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Cabecera Técnica con Botón Sol / Luna */}
        <View style={styles.topBar}>
          <View style={styles.brandCol}>
            <View style={styles.brandRow}>
              <View style={styles.brandIcon}>
                <Ionicons name="wifi" size={18} color="#FFFFFF" />
              </View>
              <Text style={styles.brandTitle}>WiFiMetrics</Text>
              <View style={styles.offlineTag}>
                <Text style={styles.offlineTagText}>OFFLINE</Text>
              </View>
            </View>
            <Text style={styles.brandSubtitle}>
              Calculadora de Enlace RF · Comunicación de Datos
            </Text>
          </View>

          <View style={styles.topActions}>
            <ThemeToggleButton />
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => setSaveModalVisible(true)}
              accessibilityLabel="Guardar enlace actual"
            >
              <Ionicons name="bookmark-outline" size={18} color={theme.accent} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => setHistoryModalVisible(true)}
              accessibilityLabel="Ver enlaces guardados"
            >
              <Ionicons name="folder-open-outline" size={18} color={theme.textPrimary} />
              {savedLinks.length > 0 && (
                <View style={styles.countDot}>
                  <Text style={styles.countDotText}>{savedLinks.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Botones de Ejemplos de Cátedra (sin truncar texto con ...) */}
        <View style={styles.presetSection}>
          <Text style={styles.presetLabel}>CARGAR EJEMPLO DE CÁTEDRA</Text>
          <View style={styles.presetRow}>
            {Object.values(ACADEMIC_PRESETS).map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <TouchableOpacity
                  key={preset.id}
                  style={[styles.presetBtn, isActive && styles.presetBtnActive]}
                  onPress={() => loadPreset(preset.id)}
                >
                  <Ionicons
                    name="school-outline"
                    size={15}
                    color={isActive ? '#FFFFFF' : theme.accent}
                  />
                  <Text style={[styles.presetBtnText, isActive && styles.presetBtnTextActive]}>
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Resultados en Vivo */}
        <ViabilityBadge result={result} />
        <ResultCards result={result} onPressPireHelp={() => setActiveHelpKey('pire')} />
        <SignalBar rssiDbm={result.valid ? result.rssiDbm : NaN} />
        <LinkDiagram result={result} />

        {/* ACORDEÓN DIDÁCTICO: VER CÁLCULO PASO A PASO */}
        <View style={styles.sectionCard}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setStepsExpanded((prev) => !prev)}
            activeOpacity={0.8}
          >
            <View style={styles.sectionHeader}>
              <Ionicons name="calculator-outline" size={18} color={theme.accent} />
              <View style={styles.accordionTextCol}>
                <Text style={styles.sectionTitle}>Ver cálculo paso a paso</Text>
                <Text style={styles.accordionSub}>Desarrollo numérico en tiempo real</Text>
              </View>
            </View>
            <Ionicons
              name={stepsExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>

          {stepsExpanded && (
            <View style={styles.stepsBody}>
              {!result.valid ? (
                <Text style={styles.accordionSub}>
                  Ingresá una frecuencia y distancia mayores a cero para ver el desarrollo numérico.
                </Text>
              ) : (
                <>
                  {/* 1. PIRE */}
                  <View style={styles.stepItem}>
                    <View style={styles.stepTitleRow}>
                      <View style={styles.stepTitleLeft}>
                        <Text style={styles.stepTitle}>1. PIRE</Text>
                        <InfoButton
                          onPress={() => setActiveHelpKey('pire')}
                          styles={styles}
                          theme={theme}
                        />
                      </View>
                    </View>
                    <Text style={styles.stepFormula}>
                      <MathSub base="P" sub="t" subSize={9} /> −{' '}
                      <MathSub base="L" sub="cable TX" subSize={8.5} /> +{' '}
                      <MathSub base="G" sub="amp" subSize={8.5} /> +{' '}
                      <MathSub base="G" sub="t" subSize={9} />
                    </Text>
                    <Text style={styles.stepSubstitution}>
                      {`${rIn.txPowerDbm.toFixed(2)} − ${rIn.txCableLossDb.toFixed(2)} + ${fmtTerm(rIn.ampGainDb)} + ${fmtTerm(rIn.txAntennaGainDbi)} = `}
                      <Text style={styles.stepResultHighlight}>
                        {`${result.eirpDbm.toFixed(2)} dBm`}
                      </Text>
                    </Text>
                  </View>

                  {/* 2. Espacio Libre (L0) */}
                  <View style={styles.stepItem}>
                    <View style={styles.stepTitleRow}>
                      <View style={styles.stepTitleLeft}>
                        <Text style={styles.stepTitle}>
                          2. Espacio Libre (<MathSub base="L" sub="0" subSize={9.5} />)
                        </Text>
                        <InfoButton
                          onPress={() => setActiveHelpKey('fspl')}
                          styles={styles}
                          theme={theme}
                        />
                      </View>
                    </View>
                    <Text style={styles.stepFormula}>
                      92.44 + 20 · <MathSub base="log" sub="10" subSize={8.5} />(f) + 20 ·{' '}
                      <MathSub base="log" sub="10" subSize={8.5} />(d)
                    </Text>
                    <Text style={styles.stepSubstitution}>
                      92.44 + 20 · <MathSub base="log" sub="10" subSize={8.5} />(
                      {`${rIn.frequencyGhz} GHz`}) + 20 ·{' '}
                      <MathSub base="log" sub="10" subSize={8.5} />(
                      {`${Number(rIn.distanceKm.toFixed(4))} km`}) ={' '}
                      <Text style={styles.stepResultHighlight}>
                        {`${result.fsplDb.toFixed(2)} dB`}
                      </Text>
                    </Text>
                  </View>

                  {/* 3. Potencia Recibida (RSSI) */}
                  <View style={styles.stepItem}>
                    <Text style={styles.stepTitle}>3. Potencia Recibida (RSSI)</Text>
                    <Text style={styles.stepFormula}>
                      <MathSub base="P" sub="t" subSize={9} /> −{' '}
                      <MathSub base="L" sub="cable TX" subSize={8.5} /> +{' '}
                      <MathSub base="G" sub="amp" subSize={8.5} /> +{' '}
                      <MathSub base="G" sub="t" subSize={9} /> −{' '}
                      <MathSub base="L" sub="0" subSize={9} /> −{' '}
                      <MathSub base="L" sub="obs" subSize={8.5} /> +{' '}
                      <MathSub base="G" sub="r" subSize={9} /> −{' '}
                      <MathSub base="L" sub="cable RX" subSize={8.5} />
                    </Text>
                    <Text style={styles.stepSubstitution}>
                      {`${rIn.txPowerDbm.toFixed(2)} − ${rIn.txCableLossDb.toFixed(2)} + ${fmtTerm(rIn.ampGainDb)} + ${fmtTerm(rIn.txAntennaGainDbi)} − ${result.fsplDb.toFixed(2)} − ${result.obstacles.totalLossDb.toFixed(2)} + ${fmtTerm(rIn.rxAntennaGainDbi)} − ${rIn.rxCableLossDb.toFixed(2)} = `}
                      <Text style={styles.stepResultHighlight}>
                        {`${result.rssiDbm.toFixed(2)} dBm`}
                      </Text>
                    </Text>
                  </View>

                  {/* 4. Margen de Recepción */}
                  <View style={styles.stepItem}>
                    <View style={styles.stepTitleRow}>
                      <View style={styles.stepTitleLeft}>
                        <Text style={styles.stepTitle}>4. Margen de Recepción</Text>
                        <InfoButton
                          onPress={() => setActiveHelpKey('srx')}
                          styles={styles}
                          theme={theme}
                        />
                      </View>
                    </View>
                    <Text style={styles.stepFormula}>
                      RSSI − <MathSub base="S" sub="RX" subSize={8.5} />
                    </Text>
                    <Text style={styles.stepSubstitution}>
                      {`${result.rssiDbm.toFixed(2)} − ${fmtTerm(rIn.rxSensitivityDbm)} = `}
                      <Text
                        style={[
                          styles.stepResultHighlight,
                          { color: result.isViable ? theme.successText : theme.dangerText },
                        ]}
                      >
                        {`${result.marginDb >= 0 ? '+' : ''}${result.marginDb.toFixed(2)} dB`}
                      </Text>
                    </Text>
                  </View>

                  {/* 5. Ruido Térmico (N) */}
                  <View style={styles.stepItem}>
                    <View style={styles.stepTitleRow}>
                      <View style={styles.stepTitleLeft}>
                        <Text style={styles.stepTitle}>5. Ruido Térmico (N)</Text>
                        <InfoButton
                          onPress={() => setActiveHelpKey('bandwidth')}
                          styles={styles}
                          theme={theme}
                        />
                      </View>
                    </View>
                    <Text style={styles.stepFormula}>k · T · B</Text>
                    <Text style={styles.stepSubstitution}>
                      {result.thermalNoise.valid ? (
                        <>
                          {`1.38×10⁻²³ · ${result.thermalNoise.temperatureK} K · ${rIn.bandwidthMhz} MHz = ${result.thermalNoise.noiseWatts.toExponential(2)} W  →  `}
                          <Text style={styles.stepResultHighlight}>
                            {`${result.thermalNoise.noiseDbm.toFixed(2)} dBm`}
                          </Text>
                        </>
                      ) : (
                        'Revisá los valores de temperatura y ancho de banda.'
                      )}
                    </Text>
                  </View>

                  {/* 6. Relación Señal/Ruido (SNR) */}
                  <View style={styles.stepItem}>
                    <Text style={styles.stepTitle}>6. Relación Señal/Ruido (SNR)</Text>
                    <Text style={styles.stepFormula}>RSSI − N(dBm)</Text>
                    <Text style={styles.stepSubstitution}>
                      {result.thermalNoise.valid ? (
                        <>
                          {`${result.rssiDbm.toFixed(2)} − ${fmtTerm(result.thermalNoise.noiseDbm)} = `}
                          <Text style={[styles.stepResultHighlight, { color: snrDisplayColor }]}>
                            {`${result.thermalNoise.snrDb.toFixed(2)} dB`}
                          </Text>
                        </>
                      ) : (
                        '—'
                      )}
                    </Text>
                  </View>
                </>
              )}
            </View>
          )}
        </View>

        {/* SECCIÓN 1: ETAPA TRANSMISORA (TX) */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="hardware-chip-outline" size={18} color={theme.accent} />
            <Text style={styles.sectionTitle}>Etapa Transmisora (TX)</Text>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <NumericField
                label={
                  <>
                    Potencia TX (<MathSub base="P" sub="t" />)
                  </>
                }
                unit="dBm"
                value={inputs.txPowerDbm}
                onChangeText={(t) => handleFieldChange('txPowerDbm', t)}
                allowSign
                onToggleSign={() => handleToggleSign('txPowerDbm')}
                styles={styles}
                theme={theme}
              />
            </View>
            <View style={styles.gridCol}>
              <NumericField
                label={
                  <>
                    Cable TX (<MathSub base="L" sub="cable TX" subSize={8.5} />)
                  </>
                }
                unit="−dB"
                badgeTone="loss"
                value={inputs.txCableLossDb}
                onChangeText={(t) => handleFieldChange('txCableLossDb', t, { positiveOnly: true })}
                styles={styles}
                theme={theme}
              />
            </View>
          </View>

          <View style={styles.sliderBlock}>
            <View style={styles.sliderHeader}>
              <Text style={styles.sliderLabel}>
                Ajuste rápido de <MathSub base="P" sub="t" subSize={8.5} />
              </Text>
              <Text style={styles.sliderVal}>{params.txPowerDbm} dBm</Text>
            </View>
            <Slider
              minimumValue={0}
              maximumValue={33}
              step={1}
              value={Math.min(33, Math.max(0, Number(params.txPowerDbm) || 0))}
              onValueChange={handleTxPowerSlider}
              minimumTrackTintColor={theme.accent}
              maximumTrackTintColor={theme.border}
              thumbTintColor={theme.accentSolid}
            />
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <NumericField
                label={
                  <>
                    Amplificador (<MathSub base="G" sub="amp" />)
                  </>
                }
                unit="+dB"
                badgeTone="gain"
                value={inputs.ampGainDb}
                onChangeText={(t) => handleFieldChange('ampGainDb', t)}
                allowSign
                onToggleSign={() => handleToggleSign('ampGainDb')}
                styles={styles}
                theme={theme}
              />
            </View>
            <View style={styles.gridCol}>
              <NumericField
                label={
                  <>
                    Antena TX (<MathSub base="G" sub="t" />)
                  </>
                }
                unit="dBi"
                badgeTone="gain"
                value={inputs.txAntennaGainDbi}
                onChangeText={(t) => handleFieldChange('txAntennaGainDbi', t)}
                styles={styles}
                theme={theme}
              />
            </View>
          </View>

          {result.valid && (
            <View style={styles.fsplBanner}>
              <View style={styles.titleWithInfo}>
                <Text style={styles.fsplBannerLabel}>PIRE Radiada</Text>
                <InfoButton
                  onPress={() => setActiveHelpKey('pire')}
                  styles={styles}
                  theme={theme}
                />
              </View>
              <Text style={styles.pireBannerValue}>
                {result.eirpDbm >= 0 ? '+' : ''}
                {result.eirpDbm.toFixed(2)} dBm
              </Text>
            </View>
          )}
        </View>

        {/* SECCIÓN 2: CANAL DE PROPAGACIÓN (L0) */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="radio-outline" size={18} color={theme.accent} />
            <View style={styles.titleWithInfo}>
              <Text style={styles.sectionTitle}>
                Propagación en Espacio Libre (<MathSub base="L" sub="0" subSize={11} />)
              </Text>
              <InfoButton
                onPress={() => setActiveHelpKey('fspl')}
                styles={styles}
                theme={theme}
              />
            </View>
          </View>

          <View style={styles.chipRow}>
            {QUICK_FREQUENCY_PRESETS.map((f) => {
              const typedFreq = parseNumericInput(inputs.frequencyGhz, NaN);
              const selected = Number.isFinite(typedFreq) && Math.abs(typedFreq - f.value) < 0.005;
              return (
                <TouchableOpacity
                  key={f.label}
                  style={[styles.freqChip, selected && styles.freqChipActive]}
                  onPress={() => handleSelectFrequencyPreset(f.value)}
                >
                  <Text style={[styles.freqChipText, selected && styles.freqChipTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <NumericField
                label="Frecuencia (f)"
                unit="GHz"
                value={inputs.frequencyGhz}
                onChangeText={(t) => handleFieldChange('frequencyGhz', t, { positiveOnly: true })}
                styles={styles}
                theme={theme}
              />
            </View>
            <View style={styles.gridCol}>
              <View style={styles.fieldWrap}>
                <View style={styles.fieldLabelRow}>
                  <Text style={styles.fieldLabel}>Distancia (d)</Text>
                  <View style={styles.unitToggle}>
                    {['m', 'km'].map((u) => (
                      <TouchableOpacity
                        key={u}
                        style={[
                          styles.unitToggleBtn,
                          params.distanceUnit === u && styles.unitToggleBtnActive,
                        ]}
                        onPress={() => handleToggleDistanceUnit(u)}
                      >
                        <Text
                          style={[
                            styles.unitToggleText,
                            params.distanceUnit === u && styles.unitToggleTextActive,
                          ]}
                        >
                          {u}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.textInput}
                    value={inputs.distance}
                    onChangeText={(t) => handleFieldChange('distance', t, { positiveOnly: true })}
                    keyboardType="decimal-pad"
                    placeholder="100"
                    placeholderTextColor={theme.textMuted}
                  />
                  <View style={styles.unitBadge}>
                    <Text style={styles.unitBadgeText}>{params.distanceUnit}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.sliderBlock}>
            <View style={styles.sliderHeader}>
              <Text style={styles.sliderLabel}>Barrido de distancia</Text>
              <Text style={styles.sliderVal}>
                {params.distance} {params.distanceUnit}
              </Text>
            </View>
            <Slider
              minimumValue={sliderMinDist}
              maximumValue={sliderMaxDist}
              step={params.distanceUnit === 'km' ? 0.05 : 1}
              value={sliderDistVal}
              onValueChange={handleDistanceSlider}
              minimumTrackTintColor={theme.accent}
              maximumTrackTintColor={theme.border}
              thumbTintColor={theme.accentSolid}
            />
          </View>

          {result.valid && (
            <View style={styles.fsplBanner}>
              <View style={styles.titleWithInfo}>
                <Text style={styles.fsplBannerLabel}>
                  Espacio Libre (<MathSub base="L" sub="0" /> · Friis)
                </Text>
                <InfoButton
                  onPress={() => setActiveHelpKey('fspl')}
                  styles={styles}
                  theme={theme}
                />
              </View>
              <Text style={styles.fsplBannerValue}>−{result.fsplDb.toFixed(2)} dB</Text>
            </View>
          )}
        </View>

        {/* SECCIÓN 3: OBSTÁCULOS */}
        <MaterialSelector
          materials={materials}
          obstacleCounts={params.obstacleCounts}
          totalLossDb={result.valid ? result.obstacles.totalLossDb : 0}
          onAdjustCount={adjustObstacleCount}
          onResetObstacles={resetObstacles}
          onAddCustomMaterial={addCustomMaterial}
          onRemoveCustomMaterial={removeCustomMaterial}
        />

        {/* SECCIÓN 4: ETAPA RECEPTORA (RX) */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="cellular-outline" size={18} color={theme.accent} />
            <Text style={styles.sectionTitle}>Etapa Receptora (RX)</Text>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <NumericField
                label={
                  <>
                    Antena RX (<MathSub base="G" sub="r" />)
                  </>
                }
                unit="dBi"
                badgeTone="gain"
                value={inputs.rxAntennaGainDbi}
                onChangeText={(t) => handleFieldChange('rxAntennaGainDbi', t)}
                styles={styles}
                theme={theme}
              />
            </View>
            <View style={styles.gridCol}>
              <NumericField
                label={
                  <>
                    Cable RX (<MathSub base="L" sub="cable RX" subSize={8.5} />)
                  </>
                }
                unit="−dB"
                badgeTone="loss"
                value={inputs.rxCableLossDb}
                onChangeText={(t) => handleFieldChange('rxCableLossDb', t, { positiveOnly: true })}
                styles={styles}
                theme={theme}
              />
            </View>
          </View>

          <NumericField
            label={
              <>
                Sensibilidad del Receptor (<MathSub base="S" sub="RX" />)
              </>
            }
            onHelpPress={() => setActiveHelpKey('srx')}
            hint="Default: −82 dBm"
            unit="dBm"
            value={inputs.rxSensitivityDbm}
            onChangeText={(t) => handleFieldChange('rxSensitivityDbm', t)}
            allowSign
            onToggleSign={() => handleToggleSign('rxSensitivityDbm')}
            styles={styles}
            theme={theme}
          />

          <View style={styles.sliderBlock}>
            <View style={styles.sliderHeader}>
              <Text style={styles.sliderLabel}>
                Umbral de sensibilidad <MathSub base="S" sub="RX" subSize={8.5} />
              </Text>
              <Text style={styles.sliderVal}>{params.rxSensitivityDbm} dBm</Text>
            </View>
            <Slider
              minimumValue={-100}
              maximumValue={-50}
              step={1}
              value={Math.min(-50, Math.max(-100, Number(params.rxSensitivityDbm) || -82))}
              onValueChange={handleSensitivitySlider}
              minimumTrackTintColor={theme.loss}
              maximumTrackTintColor={theme.border}
              thumbTintColor={theme.loss}
            />
          </View>
        </View>

        {/* SECCIÓN 5 (DESPLEGABLE): RUIDO TÉRMICO Y SNR */}
        <View style={styles.sectionCard}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setNoiseExpanded((prev) => !prev)}
            activeOpacity={0.8}
          >
            <View style={styles.sectionHeader}>
              <Ionicons name="pulse-outline" size={18} color={theme.warningText} />
              <View style={styles.accordionTextCol}>
                <Text style={styles.sectionTitle}>Ruido Térmico y SNR (Opcional)</Text>
                <Text style={styles.accordionSub}>
                  {result.valid && result.thermalNoise.valid
                    ? `N = ${result.thermalNoise.noiseDbm.toFixed(2)} dBm · SNR = ${result.thermalNoise.snrDb.toFixed(2)} dB`
                    : 'Tocá para configurar T (°C) y B (MHz)'}
                </Text>
              </View>
            </View>
            <Ionicons
              name={noiseExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>

          {noiseExpanded && (
            <View style={styles.noiseBody}>
              <View style={styles.gridRow}>
                <View style={styles.gridCol}>
                  <NumericField
                    label="Temperatura (T)"
                    hint={`${(Number(params.temperatureC) || 0) + 273} K`}
                    unit="°C"
                    value={inputs.temperatureC}
                    onChangeText={(t) => handleFieldChange('temperatureC', t)}
                    allowSign
                    onToggleSign={() => handleToggleSign('temperatureC')}
                    styles={styles}
                    theme={theme}
                  />
                </View>
                <View style={styles.gridCol}>
                  <NumericField
                    label="Ancho de Banda (B)"
                    onHelpPress={() => setActiveHelpKey('bandwidth')}
                    unit="MHz"
                    value={inputs.bandwidthMhz}
                    onChangeText={(t) => handleFieldChange('bandwidthMhz', t, { positiveOnly: true })}
                    styles={styles}
                    theme={theme}
                  />
                </View>
              </View>

              <View style={styles.chipRow}>
                {BANDWIDTH_PRESETS_MHZ.map((bw) => {
                  const active = Number(params.bandwidthMhz) === bw;
                  return (
                    <TouchableOpacity
                      key={bw}
                      style={[styles.freqChip, active && styles.freqChipActive]}
                      onPress={() => handleSelectBandwidth(bw)}
                    >
                      <Text style={[styles.freqChipText, active && styles.freqChipTextActive]}>
                        {bw} MHz
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {result.valid && result.thermalNoise.valid && (
                <View style={styles.noiseMetricsGrid}>
                  <View style={styles.noiseMetricBox}>
                    <Text style={styles.noiseMetricLabel}>RUIDO TÉRMICO (N)</Text>
                    <Text style={styles.noiseMetricVal}>
                      {result.thermalNoise.noiseDbm.toFixed(2)} dBm
                    </Text>
                    <Text style={styles.noiseMetricSub}>
                      {result.thermalNoise.noiseWatts.toExponential(2)} W
                    </Text>
                  </View>
                  <View style={styles.noiseMetricBox}>
                    <Text style={styles.noiseMetricLabel}>RELACIÓN SEÑAL/RUIDO</Text>
                    <Text style={[styles.noiseMetricVal, { color: snrDisplayColor }]}>
                      {result.thermalNoise.snrDb.toFixed(2)} dB
                    </Text>
                    <Text style={styles.noiseMetricSub}>{result.thermalNoise.snrQuality}</Text>
                  </View>
                </View>
              )}
            </View>
          )}
        </View>

        {/* BOTÓN EXPORTAR REPORTE PDF */}
        <TouchableOpacity
          style={[styles.exportBtn, (!result.valid || isExporting) && styles.exportBtnDisabled]}
          onPress={handleExportPdf}
          disabled={!result.valid || isExporting}
          activeOpacity={0.85}
        >
          {isExporting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Ionicons name="document-text-outline" size={20} color="#FFFFFF" />
          )}
          <Text style={styles.exportBtnText}>
            {isExporting ? 'Generando reporte PDF...' : 'Exportar Reporte Técnico (PDF)'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* MODAL / TOOLTIP DE AYUDA RÁPIDA (ANDROID, IOS Y WEB) */}
      <Modal
        visible={Boolean(activeHelp)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveHelpKey(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveHelpKey(null)}>
          <Pressable style={styles.helpModalCard} onPress={() => {}}>
            <View style={styles.helpHeaderRow}>
              <View style={styles.helpIconBadge}>
                <Ionicons name="information-circle" size={18} color={theme.accent} />
              </View>
              <Text style={styles.helpTitle}>{activeHelp ? activeHelp.renderTitle() : ''}</Text>
            </View>
            <Text style={styles.helpBodyText}>{activeHelp ? activeHelp.body : ''}</Text>
            <TouchableOpacity
              style={styles.helpCloseBtn}
              onPress={() => setActiveHelpKey(null)}
            >
              <Text style={styles.helpCloseBtnText}>Entendido</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* MODAL: GUARDAR ENLACE */}
      <Modal
        visible={saveModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSaveModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Guardar Cálculo de Enlace</Text>
            <Text style={styles.modalSub}>
              Se almacenará offline en tu dispositivo para consultarlo o recargarlo cuando quieras.
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ej: Enlace Campus UTN 5.8 GHz"
              placeholderTextColor={theme.textMuted}
              value={saveName}
              onChangeText={setSaveName}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setSaveModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleSaveLink}>
                <Text style={styles.modalConfirmText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: ENLACES GUARDADOS */}
      <Modal
        visible={historyModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHistoryModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxHeight: '75%' }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Enlaces Guardados ({savedLinks.length})</Text>
              <TouchableOpacity onPress={() => setHistoryModalVisible(false)}>
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            {savedLinks.length === 0 ? (
              <Text style={styles.emptyHistory}>
                Todavía no guardaste ningún enlace. Tocá el ícono de marcador para guardar la
                simulación actual.
              </Text>
            ) : (
              <ScrollView style={{ marginTop: 8 }} contentContainerStyle={{ gap: 8 }}>
                {savedLinks.map((item) => (
                  <View key={item.id} style={styles.savedRow}>
                    <TouchableOpacity
                      style={styles.savedInfo}
                      onPress={() => {
                        loadSavedLink(item);
                        setHistoryModalVisible(false);
                      }}
                    >
                      <Text style={styles.savedName}>{item.name}</Text>
                      <Text style={styles.savedMeta}>
                        {item.summary.frequencyGhz} GHz · {item.summary.distance}{' '}
                        {item.summary.distanceUnit} · RSSI {item.summary.rssiDbm} dBm (
                        {item.summary.isViable ? 'Estable' : 'Corte'})
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.savedDeleteBtn}
                      onPress={() => deleteSavedLink(item.id)}
                    >
                      <Ionicons name="trash-outline" size={17} color={theme.lossText} />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
