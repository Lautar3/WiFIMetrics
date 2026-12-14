import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RADIUS, SPACING } from '../theme';
import { useTheme } from '../context/ThemeContext';
import MathSub from '../components/MathSub';
import ThemeToggleButton from '../components/ThemeToggleButton';
import {
  parseNumericInput,
  mwToDbm,
  wattsToDbm,
  dbmToMw,
  dbmToWatts,
  formatElectricalPower,
  calculateRelativeDb,
  dbToPowerRatio,
} from '../utils/rfCalculations';

const QUICK_DBM_PRESETS = [
  { label: '30 dBm (1 W)', dbm: 30 },
  { label: '20 dBm (100 mW)', dbm: 20 },
  { label: '10 dBm (10 mW)', dbm: 10 },
  { label: '0 dBm (1 mW)', dbm: 0 },
  { label: '-65 dBm', dbm: -65 },
  { label: '-82 dBm', dbm: -82 },
];

const QUICK_DB_RULES = [
  { db: '+3 dB', effect: 'Potencia × 2', isGain: true },
  { db: '−3 dB', effect: 'Potencia ÷ 2', isGain: false },
  { db: '+10 dB', effect: 'Potencia × 10', isGain: true },
  { db: '−10 dB', effect: 'Potencia ÷ 10', isGain: false },
];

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
    pageHeaderRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    pageHeaderLeft: {
      flex: 1,
      gap: 4,
    },
    brandKicker: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.accent,
      letterSpacing: 0.5,
    },
    pageTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    pageSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 18,
    },
    card: {
      backgroundColor: theme.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: theme.border,
      padding: SPACING.md,
      gap: SPACING.md,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    cardTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
      flex: 1,
    },
    summaryStrip: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.converterBannerBg,
      borderColor: theme.converterBannerBorder,
      borderWidth: 1,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      gap: 10,
    },
    summaryLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.6,
      color: theme.converterBannerLabel,
    },
    summaryValue: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.converterBannerValue,
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
    summaryRight: {
      alignItems: 'flex-end',
      flexShrink: 1,
    },
    summaryDbm: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.accent,
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
    fieldGroup: {
      gap: 6,
    },
    fieldLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: 10,
      minHeight: 44,
      gap: 8,
    },
    inputRowFocused: {
      borderColor: theme.accent,
    },
    signBtn: {
      width: 30,
      height: 30,
      borderRadius: RADIUS.sm,
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    signBtnText: {
      color: theme.accent,
      fontSize: 15,
      fontWeight: '800',
    },
    input: {
      flex: 1,
      color: theme.textPrimary,
      fontSize: 15,
      fontWeight: '700',
      paddingVertical: 8,
      fontVariant: ['tabular-nums'],
    },
    unitTag: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      backgroundColor: theme.surfaceElevated,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: RADIUS.sm,
    },
    presetHeading: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    chipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.full,
      paddingHorizontal: 11,
      paddingVertical: 6,
    },
    chipText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    twoCols: {
      flexDirection: 'row',
      gap: SPACING.sm,
    },
    col: {
      flex: 1,
      gap: 6,
    },
    relativeResultBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      padding: SPACING.md,
      gap: 10,
    },
    relativeLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.6,
      color: theme.textSecondary,
    },
    relativeResultValue: {
      fontSize: 22,
      fontWeight: '800',
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
    ratioText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
    errorText: {
      fontSize: 12,
      color: theme.lossText,
    },
    divider: {
      height: 1,
      backgroundColor: theme.borderSubtle,
    },
    inverseRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    inverseInputBox: {
      flex: 1,
    },
    inverseOutputBox: {
      flex: 1,
      backgroundColor: theme.bg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: RADIUS.md,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    inverseOutputLabel: {
      fontSize: 10,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    inverseOutputValue: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.accent,
      marginTop: 2,
      fontVariant: ['tabular-nums'],
    },
    rulesList: {
      gap: 8,
    },
    rulePillRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.bg,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.borderSubtle,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    ruleDbBadge: {
      minWidth: 66,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: RADIUS.full,
      alignItems: 'center',
    },
    ruleDbText: {
      fontSize: 13,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    ruleArrow: {
      fontSize: 13,
      color: theme.textMuted,
      fontWeight: '700',
    },
    ruleEffectText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textPrimary,
      fontVariant: ['tabular-nums'],
    },
  });
}

function formatClean(num, decimals = 4) {
  if (!Number.isFinite(num)) return '';
  if (Math.abs(num) > 0 && (Math.abs(num) < 1e-4 || Math.abs(num) >= 1e7)) {
    return num.toExponential(4);
  }
  return Number(num.toFixed(decimals)).toString();
}

export default function ConverterScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => getStyles(theme, insets), [theme, insets]);

  const [dbmText, setDbmText] = useState('20');
  const [mwText, setMwText] = useState('100');
  const [wText, setWText] = useState('0.1');
  const [activeField, setActiveField] = useState('dbm');

  const [poText, setPoText] = useState('100');
  const [piText, setPiText] = useState('10');
  const [relDbInput, setRelDbInput] = useState('10');

  const handleDbmChange = (text) => {
    setActiveField('dbm');
    setDbmText(text);
    const val = parseNumericInput(text, NaN);
    if (Number.isFinite(val)) {
      const mw = dbmToMw(val);
      const w = dbmToWatts(val);
      setMwText(formatClean(mw, 6));
      setWText(formatClean(w, 6));
    } else {
      setMwText('');
      setWText('');
    }
  };

  const toggleDbmSign = () => {
    const trimmed = dbmText.trim();
    if (trimmed.startsWith('-')) {
      handleDbmChange(trimmed.slice(1));
    } else if (trimmed.length > 0) {
      handleDbmChange(`-${trimmed}`);
    } else {
      handleDbmChange('-');
    }
  };

  const handleMwChange = (text) => {
    setActiveField('mw');
    setMwText(text);
    const val = parseNumericInput(text, NaN);
    if (Number.isFinite(val) && val > 0) {
      const dbm = mwToDbm(val);
      setDbmText(formatClean(dbm, 4));
      setWText(formatClean(val / 1000, 6));
    } else {
      setDbmText('');
      setWText('');
    }
  };

  const handleWChange = (text) => {
    setActiveField('w');
    setWText(text);
    const val = parseNumericInput(text, NaN);
    if (Number.isFinite(val) && val > 0) {
      const dbm = wattsToDbm(val);
      setDbmText(formatClean(dbm, 4));
      setMwText(formatClean(val * 1000, 6));
    } else {
      setDbmText('');
      setMwText('');
    }
  };

  const applyPresetDbm = (dbm) => {
    handleDbmChange(String(dbm));
  };

  const currentMw = useMemo(() => {
    const dbmVal = parseNumericInput(dbmText, NaN);
    if (Number.isFinite(dbmVal)) return dbmToMw(dbmVal);
    return null;
  }, [dbmText]);

  const autoScaledPower = useMemo(() => formatElectricalPower(currentMw), [currentMw]);

  const relativeFromRatio = useMemo(() => {
    const po = parseNumericInput(poText, NaN);
    const pi = parseNumericInput(piText, NaN);
    return calculateRelativeDb(po, pi);
  }, [poText, piText]);

  const ratioFromDb = useMemo(() => {
    const db = parseNumericInput(relDbInput, NaN);
    if (!Number.isFinite(db)) return null;
    return {
      db,
      ratio: dbToPowerRatio(db),
    };
  }, [relDbInput]);

  const toggleRelDbSign = () => {
    const trimmed = relDbInput.trim();
    if (trimmed.startsWith('-')) {
      setRelDbInput(trimmed.slice(1));
    } else if (trimmed.length > 0) {
      setRelDbInput(`-${trimmed}`);
    } else {
      setRelDbInput('-');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.pageHeaderRow}>
          <View style={styles.pageHeaderLeft}>
            <Text style={styles.brandKicker}>WiFiMetrics</Text>
            <Text style={styles.pageTitle}>Conversor RF Bidireccional</Text>
            <Text style={styles.pageSubtitle}>
              Conversión instantánea entre escalas lineales (W, mW) y logarítmicas (dBm, dB).
            </Text>
          </View>
          <ThemeToggleButton />
        </View>

        {/* Tarjeta 1: Potencia Absoluta dBm <-> mW <-> W */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="swap-horizontal-outline" size={18} color={theme.accent} />
            <Text style={styles.cardTitle}>Potencia Absoluta (dBm ↔ mW ↔ W)</Text>
          </View>

          <View style={styles.summaryStrip}>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryLabel}>EQUIVALENTE AUTO-ESCALADO</Text>
              <Text style={styles.summaryValue}>{autoScaledPower.formatted}</Text>
            </View>
            <View style={styles.summaryRight}>
              <Text style={styles.summaryLabel}>NIVEL ABSOLUTO</Text>
              <Text style={styles.summaryDbm}>
                {dbmText.trim() !== '' && Number.isFinite(parseNumericInput(dbmText, NaN))
                  ? `${parseNumericInput(dbmText, 0).toFixed(2)} dBm`
                  : '—'}
              </Text>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Potencia en dBm (ref. 1 mW)</Text>
            <View style={[styles.inputRow, activeField === 'dbm' && styles.inputRowFocused]}>
              <TouchableOpacity style={styles.signBtn} onPress={toggleDbmSign}>
                <Text style={styles.signBtnText}>±</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={dbmText}
                onChangeText={handleDbmChange}
                keyboardType="decimal-pad"
                placeholder="Ej: 20 o -65"
                placeholderTextColor={theme.textMuted}
              />
              <Text style={styles.unitTag}>dBm</Text>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Potencia en miliwatts (mW)</Text>
            <View style={[styles.inputRow, activeField === 'mw' && styles.inputRowFocused]}>
              <TextInput
                style={styles.input}
                value={mwText}
                onChangeText={handleMwChange}
                keyboardType="decimal-pad"
                placeholder="Ej: 100"
                placeholderTextColor={theme.textMuted}
              />
              <Text style={styles.unitTag}>mW</Text>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Potencia en Watts (W)</Text>
            <View style={[styles.inputRow, activeField === 'w' && styles.inputRowFocused]}>
              <TextInput
                style={styles.input}
                value={wText}
                onChangeText={handleWChange}
                keyboardType="decimal-pad"
                placeholder="Ej: 0.1"
                placeholderTextColor={theme.textMuted}
              />
              <Text style={styles.unitTag}>W</Text>
            </View>
          </View>

          <Text style={styles.presetHeading}>Valores típicos WiFi</Text>
          <View style={styles.chipsWrap}>
            {QUICK_DBM_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.dbm}
                style={styles.chip}
                onPress={() => applyPresetDbm(preset.dbm)}
              >
                <Text style={styles.chipText}>{preset.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tarjeta 2: Decibel Relativo */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="analytics-outline" size={18} color={theme.successText} />
            <Text style={styles.cardTitle}>
              Decibel Relativo (dB = 10 · <MathSub base="log" sub="10" subSize={10} />(
              <MathSub base="P" sub="o" subSize={10} /> / <MathSub base="P" sub="i" subSize={10} />
              ))
            </Text>
          </View>

          <View style={styles.twoCols}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>
                Potencia Salida (<MathSub base="P" sub="o" />)
              </Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={poText}
                  onChangeText={setPoText}
                  keyboardType="decimal-pad"
                  placeholder="100"
                  placeholderTextColor={theme.textMuted}
                />
                <Text style={styles.unitTag}>mW</Text>
              </View>
            </View>

            <View style={styles.col}>
              <Text style={styles.fieldLabel}>
                Potencia Entrada (<MathSub base="P" sub="i" />)
              </Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={piText}
                  onChangeText={setPiText}
                  keyboardType="decimal-pad"
                  placeholder="10"
                  placeholderTextColor={theme.textMuted}
                />
                <Text style={styles.unitTag}>mW</Text>
              </View>
            </View>
          </View>

          {relativeFromRatio.valid ? (
            <View style={styles.relativeResultBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.relativeLabel}>GANANCIA / ATENUACIÓN</Text>
                <Text
                  style={[
                    styles.relativeResultValue,
                    {
                      color:
                        relativeFromRatio.db > 0
                          ? theme.gainText
                          : relativeFromRatio.db < 0
                          ? theme.lossText
                          : theme.accent,
                    },
                  ]}
                >
                  {relativeFromRatio.db >= 0 ? '+' : ''}
                  {relativeFromRatio.db.toFixed(2)} dB
                </Text>
              </View>
              <View style={styles.summaryRight}>
                <Text style={styles.relativeLabel}>
                  RELACIÓN <MathSub base="P" sub="o" subSize={8} /> /{' '}
                  <MathSub base="P" sub="i" subSize={8} />
                </Text>
                <Text style={styles.ratioText}>×{formatClean(relativeFromRatio.ratio, 4)}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.errorText}>{relativeFromRatio.error}</Text>
          )}

          <View style={styles.divider} />
          <Text style={styles.fieldLabel}>
            Inverso: convertir dB a factor lineal (<MathSub base="P" sub="o" /> /{' '}
            <MathSub base="P" sub="i" />)
          </Text>
          <View style={styles.inverseRow}>
            <View style={[styles.inputRow, styles.inverseInputBox]}>
              <TouchableOpacity style={styles.signBtn} onPress={toggleRelDbSign}>
                <Text style={styles.signBtnText}>±</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={relDbInput}
                onChangeText={setRelDbInput}
                keyboardType="decimal-pad"
                placeholder="3"
                placeholderTextColor={theme.textMuted}
              />
              <Text style={styles.unitTag}>dB</Text>
            </View>
            <Ionicons name="arrow-forward" size={18} color={theme.textMuted} />
            <View style={styles.inverseOutputBox}>
              <Text style={styles.inverseOutputLabel}>
                Factor <MathSub base="P" sub="o" subSize={8} /> /{' '}
                <MathSub base="P" sub="i" subSize={8} />
              </Text>
              <Text style={styles.inverseOutputValue}>
                {ratioFromDb ? `×${formatClean(ratioFromDb.ratio, 4)}` : '—'}
              </Text>
            </View>
          </View>
        </View>

        {/* Tarjeta 3: Regla práctica del 3 y del 10 */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="bulb-outline" size={18} color={theme.warningText} />
            <Text style={styles.cardTitle}>Regla práctica del 3 y del 10</Text>
          </View>
          <View style={styles.rulesList}>
            {QUICK_DB_RULES.map((rule) => (
              <View key={rule.db} style={styles.rulePillRow}>
                <View
                  style={[
                    styles.ruleDbBadge,
                    { backgroundColor: rule.isGain ? theme.gainSoft : theme.lossSoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.ruleDbText,
                      { color: rule.isGain ? theme.gainText : theme.lossText },
                    ]}
                  >
                    {rule.db}
                  </Text>
                </View>
                <Text style={styles.ruleArrow}>→</Text>
                <Text style={styles.ruleEffectText}>{rule.effect}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
